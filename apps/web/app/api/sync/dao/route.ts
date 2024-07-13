import { parseRequestBody } from "@/app/common/requests";
import prisma, { type DAOPlatform } from "@/utils/prisma/client";
import { type ProviderName, getProvider, providers } from "@/utils/providers";
import type { DAO } from "@/utils/providers/common/daoProvider";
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
async function fetchProviderDaOs(
  providerName: ProviderName,
): Promise<{ daos?: DAO[]; error?: string; status?: number }> {
  const provider = getProvider(providerName);
  if (!provider) {
    return { error: "Invalid provider", status: 400 };
  }

  try {
    const daos = await provider.fetchAllDAOs();
    return { daos };
  } catch (error) {
    return { error: "Failed to fetch DAOs from provider", status: 500 };
  }
}

async function upsertDaOs(daos: DAO[], providerName: DAOPlatform) {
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
    }),
  );

  await prisma.$transaction(transactions);
}

export async function POST(req: Request) {
  const { data, error } = await parseRequestBody(req, postBodySchema);

  if (error || !data) {
    return NextResponse.json({ error }, { status: 400 });
  }

  const { provider } = data;

  const {
    daos,
    error: fetchedDaOsError,
    status: fetchedDaOsStatus,
  } = await fetchProviderDaOs(provider as ProviderName);

  if (fetchedDaOsError) {
    return NextResponse.json(
      { error: fetchedDaOsError },
      { status: fetchedDaOsStatus },
    );
  }

  if (daos) {
    await upsertDaOs(daos, provider as DAOPlatform);
  }

  return NextResponse.json(
    { message: "DAOs synced successfully" },
    { status: 200 },
  );
}
