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

export async function POST(req: Request) {
  const reqBody = await req.json();
  let providerName;

  try {
    ({ provider: providerName } = postBodySchema.parse(reqBody));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    } else {
      throw error;
    }
  }

  const provider = getProvider(providerName);

  if (!provider) {
    return NextResponse.json({ error: "Invalid provider" }, { status: 400 });
  }

  const daos = await provider.fetchAllDAOs();

  // Batch upsert using a transaction
  await prisma.$transaction(
    daos.map((dao) =>
      prisma.dAO.upsert({
        where: {
          platform_externalId: {
            platform: providerName as DAOPlatform,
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
          platform: providerName as DAOPlatform,
          metadata: dao.metadata,
        },
      })
    )
  );

  return NextResponse.json({ success: true });
}
