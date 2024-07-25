import { decodeFunctionData } from "@/app/common/risk-analyzer";
import { authenticate } from "@/utils/auth";
// import { getFilePath, uploadFile } from "@/utils/backblaze";
import prisma, {
  type ProposalStatus,
  type DAO,
  type Prisma,
  DAOPlatform,
} from "@/utils/prisma/client";
import { type ProviderName, getProvider, providers } from "@/utils/providers";
import {
  type ExecutableCall,
  type TallyProposal,
  TrxType,
} from "@/utils/providers/tally/types";
import qstash from "@/utils/qstash";
// import redis from "@/utils/redis/client";
import { serializeArg } from "@/utils/serializer";
import { NextResponse } from "next/server";
import { z } from "zod";

const BASE_URL = process.env.BASE_URL as string;
if (!BASE_URL) {
  throw new Error("BASE_URL is required.");
}

const providerNames = Object.keys(providers) as ProviderName[];

const postBodySchema = z.object({
  daoId: z.string(),
  provider: z
    .string()
    .refine((val) => providerNames.includes(val), "Invalid provider"),
  cursor: z.string().optional(),
});

const BATCH_SIZE = 20;

async function fetchProviderDaoProposals(
  providerName: ProviderName,
  daoId: string,
  cursor?: string,
): Promise<{
  proposals?: TallyProposal[];
  error?: string;
  status?: number;
  nextCursor?: string;
}> {
  const provider = getProvider(providerName);
  if (!provider) {
    return { error: "Invalid provider", status: 400 };
  }
  try {
    const { proposals, cursor: nextCursor } = await provider.fetchAllProposals(
      daoId,
      cursor,
      BATCH_SIZE,
    );

    return { proposals, nextCursor };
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

function extractProposalMetadata(proposal: TallyProposal) {
  const metadataDescription = proposal.metadata.description;
  const [title, ...descriptionParts] = metadataDescription.split("\n\n");

  const description = descriptionParts.join("\n\n");

  return { title, description };
}

// TODO: upload and return url to description
// async function uploadDescriptionToB2(description: string): Promise<string> {
//   const bucket = process.env.B2_BUCKET_NAME as string;
//   const key = `descriptions/${uuidv4()}.txt`;
//   const mime = "text/plain";

//   await uploadFile(bucket, key, description, mime);

//   return getFilePath(key, bucket);
// }

async function upsertProposals(daoInDb: DAO, proposals: TallyProposal[]) {
  if (!daoInDb) {
    return;
  }

  const transactions = proposals.map((proposal) => {
    // extract title and description from proposal
    const { title, description } = extractProposalMetadata(proposal);
    // Upload the description to B2 and get the URL
    // const descriptionUrl = await uploadDescriptionToB2(description);

    // upsert proposal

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
        title,
        description,
        status: proposal.status?.toUpperCase() as ProposalStatus,
        proposerAddress: proposal?.proposer?.address,
        endsAt: new Date(proposal?.start?.timestamp),
        actions: {
          create: createActionsPayload,
        },
      },
    });
  });

  await prisma.$transaction(transactions);
}

async function processProposalsBatch(
  provider: ProviderName,
  daoId: string,
  cursor?: string,
) {
  const daoInDb = await prisma.dAO.findUnique({
    where: {
      id: daoId,
    },
  });

  if (!daoInDb) {
    return { error: "Invalid DAO", status: 400 };
  }
  console.log({ daoInDb });

  const { proposals, error, status, nextCursor } =
    await fetchProviderDaoProposals(provider, daoInDb.externalId, cursor);
  if (error || !proposals) {
    return { error, status };
  }

  await upsertProposals(daoInDb, proposals);

  if (proposals.length === BATCH_SIZE && nextCursor) {
    await qstash.publishJSON({
      url: `${BASE_URL}/api/sync/proposals`,
      body: { daoId, provider, cursor: nextCursor },
      // delay: 2, // Delay the next request by 2 seconds to avoid rate limiting, in case
    });
  }

  return { message: "Proposals synced successfully" };
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const { id } = params;
  if (!id) {
    return NextResponse.json({ error: "Invalid DAO ID" }, { status: 400 });
  }

  const daoInDB = await prisma.dAO.findFirst({
    where: {
      id,
    },
  });

  if (!daoInDB || daoInDB.platform !== DAOPlatform.TALLY) {
    return NextResponse.json({ error: "Invalid DAO ID" }, { status: 400 });
  }

  const authResult = await authenticate();

  if (authResult.error) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status },
    );
  }

  const updatedDao = await prisma.dAO.update({
    where: {
      id: daoInDB.id,
    },
    data: {
      enabled: true,
    },
  });

  if (!updatedDao) {
    return NextResponse.json({ error: "Invalid DAO ID" }, { status: 400 });
  }

  return NextResponse.json({ daoId: updatedDao?.id }, { status: 200 });
}
