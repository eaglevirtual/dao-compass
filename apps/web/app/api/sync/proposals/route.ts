import { parseRequestBody } from "@/app/common/requests";
import { decodeFunctionData } from "@/app/common/risk-analyzer";
import prisma, { type DAO, type Prisma } from "@/utils/prisma/client";
import { type ProviderName, getProvider, providers } from "@/utils/providers";
import {
  type ExecutableCall,
  type TallyProposal,
  TrxType,
} from "@/utils/providers/tally/types";
import { serializeArg } from "@/utils/serializer";
import { NextResponse } from "next/server";
import { z } from "zod";

export const maxDuration = 300;

const providerNames = Object.keys(providers) as ProviderName[];

const postBodySchema = z.object({
  daoId: z.string(),
  provider: z
    .string()
    .refine((val) => providerNames.includes(val), "Invalid provider"),
});

/**
 * Sync DAO proposals from a DAO
 */
async function fetchProviderDaoProposals(
  providerName: ProviderName,
  daoId: string,
): Promise<{ proposals?: TallyProposal[]; error?: string; status?: number }> {
  const provider = getProvider(providerName);
  if (!provider) {
    return { error: "Invalid provider", status: 400 };
  }
  try {
    const proposals = await provider.fetchAllProposals(daoId);
    return { proposals };
  } catch (error) {
    return { error: "Failed to fetch proposals from provider", status: 500 };
  }
}

function createActionsFromCalls(
  calls: ExecutableCall[] | null | undefined,
  proposalId: string,
): Prisma.ActionCreateWithoutProposalInput[] {
  if (!calls || calls.length === 0) {
    return [];
  }

  return calls.map((call, index): Prisma.ActionCreateWithoutProposalInput => {
    const isNative = call.calldata === "0x";
    const decodedData = isNative
      ? null
      : decodeFunctionData(call.signature, call.calldata);

    const baseAction: Prisma.ActionCreateWithoutProposalInput = {
      index,
      target: call.target,
      value: call.value,
      trxType: isNative ? TrxType.NATIVE : TrxType.CONTRACT,
    };

    if (isNative) {
      return {
        ...baseAction,
        nativeTransaction: {
          create: {
            trxType: TrxType.NATIVE,
            target: call.target,
            value: call.value,
            proposalId,
          },
        },
      };
    }

    // decodedData?.args?.map((arg, argIndex) => {
    //   try {
    //     const serializedArg = serializeArg(arg);
    //   } catch (error) {
    //     console.log("Error serializing arg");
    //     console.log({ decodedData });
    //     console.log({ argss: decodedData?.args });
    //     console.log("Arg");
    //     console.log({ argIndex });
    //     console.log({ arg });
    //     console.log(error);
    //     console.log("---");
    //   }
    // });

    return {
      ...baseAction,
      functionCall: {
        create: {
          functionSignature: decodedData?.functionSignature || "",
          functionName: decodedData?.functionName || "",
          calldata: call.calldata,
          arguments: {
            create:
              decodedData?.args?.map((arg, argIndex) => ({
                index: argIndex,
                value: serializeArg(arg),
              })) || [],
          },
        },
      },
    };
  });
}

async function upsertProposals(daoInDb: DAO, proposals: TallyProposal[]) {
  if (!daoInDb) {
    return;
  }

  // const transactions1 = proposals.map((proposal) => ({
  //   externalId: proposal.id,
  //   update: {},
  //   create: {
  //     externalId: proposal.id,
  //     daoId: daoInDb.id,
  //     actions: {
  //       create: createActionsFromCalls(proposal.executableCalls, proposal.id),
  //     },
  //   },
  // }));

  // console.log({
  //   transactions1: transactions1[0],
  //   trxActions: transactions1[0]?.create?.actions?.create,
  //   funcCall: transactions1[0]?.create?.actions?.create?.[0]?.functionCall,
  //   args: transactions1[0]?.create?.actions?.create?.[0]?.functionCall?.create
  //     ?.arguments?.create,
  // });

  // proposals?.map((proposal) => {
  //   if (proposal?.id !== "2347987273632449924") {
  //     try {
  //       const createActionsPayload: Prisma.ActionCreateWithoutProposalInput[] =
  //         createActionsFromCalls(proposal.executableCalls, proposal.id);
  //     } catch (error) {
  //       console.log("Error upserting proposal");
  //       // console.log(proposal);
  //       console.log(error);
  //       console.log("---");
  //     }
  //   }
  // });

  const transactions = proposals.map((proposal) => {
    const createActionsPayload: Prisma.ActionCreateWithoutProposalInput[] =
      createActionsFromCalls(proposal.executableCalls, proposal.id);
    return prisma.proposal.upsert({
      where: {
        externalId: proposal.id,
      },
      update: {
        // daoId,
        // We'll need to update vote stats -only for active proposals (havent added this field on db yet) - otherwise no updates
      },
      create: {
        externalId: proposal.id,
        daoId: daoInDb.id,
        actions: {
          create: createActionsPayload,
        },
      },
    });
  });

  await prisma.$transaction(transactions);
}

export async function POST(req: Request) {
  const { data, error } = await parseRequestBody(req, postBodySchema);

  if (error || !data) {
    return NextResponse.json({ error }, { status: 400 });
  }

  const { daoId, provider } = data;

  const daoInDb = await prisma.dAO.findUnique({
    where: {
      id: daoId,
    },
  });

  if (!daoInDb) {
    return NextResponse.json({ error: "Invalid DAO" }, { status: 400 });
  }

  const {
    proposals,
    error: fetchedProposalsError,
    status: fetchedProposalsStatus,
  } = await fetchProviderDaoProposals(provider, daoInDb.externalId);
  console.log({ fetchedProposalsError, fetchedProposalsStatus });
  if (fetchedProposalsError) {
    return NextResponse.json(
      { error: fetchedProposalsError },
      { status: fetchedProposalsStatus },
    );
  }

  if (proposals) {
    await upsertProposals(daoInDb, proposals);
  }

  return NextResponse.json(
    { message: "DAOs synced successfully" },
    { status: 200 },
  );
}
