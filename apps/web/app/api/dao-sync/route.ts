import { parseRequestBody } from "@/app/common/requests";
import prisma, { DAOPlatform } from "@/utils/prisma/client";
import { ProviderName, getProvider, providers } from "@/utils/providers";
import { NextResponse } from "next/server";
import { z } from "zod";

const providerNames = Object.keys(providers) as ProviderName[];

const postBodySchema = z.object({
  provider: z
    .string()
    .refine((val) => providerNames.includes(val), "Invalid provider"),
});

/**
 * Sync DAOs from a provider (eg. tally) to the database
 */
async function fetchProviderDAOs(providerName: ProviderName) {
  const provider = getProvider(providerName);
  if (!provider) {
    return { error: "Invalid provider", status: 400 };
  }
  const daos = await provider.fetchAllDAOs();
  return { daos, providerName };
}

async function upsertDAOs(daos: any[], providerName: DAOPlatform) {
  const transactions = daos.map((dao) =>
    prisma.dAO.upsert({
      where: {
        platform_externalId: {
          platform: providerName,
          externalId: dao.externalId,
        },
      },
      update: {
        slug: dao.slug,
        name: dao.name,
        proposalsCount: dao.proposalsCount,
        logo: dao.logo,
        metadata: dao.metadata,
      },
      create: {
        externalId: dao.externalId,
        slug: dao.slug,
        name: dao.name,
        proposalsCount: dao.proposalsCount,
        logo: dao.logo,
        platform: providerName,
        metadata: dao.metadata,
      },
    })
  );

  await prisma.$transaction(transactions);
}

export async function POST(req: Request) {
  const parsedReq = await parseRequestBody(req, postBodySchema);

  if (parsedReq.error) {
    return NextResponse.json(
      { error: parsedReq.error },
      { status: parsedReq.status }
    );
  }

  const { provider } = parsedReq.data!;
  const fetchedDAOs = await fetchProviderDAOs(provider as ProviderName);

  if ("error" in fetchedDAOs) {
    return NextResponse.json(
      { error: fetchedDAOs.error },
      { status: fetchedDAOs.status }
    );
  }

  const { daos } = fetchedDAOs;
  await upsertDAOs(daos, provider as DAOPlatform);

  return NextResponse.json({ success: true });
}
