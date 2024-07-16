import prisma from "@/utils/prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeRisk } from "./analyzers/riskAnalyzer";

const paramsSchema = z.object({
  proposalId: z.string(),
});

/**
 * Get all proposals for a DAO
 */
export async function GET(
  request: Request,
  { params }: { params: { proposalId: string } },
) {
  const { proposalId } = paramsSchema.parse(params);
  const proposal = await prisma.proposal.findUnique({
    where: {
      id: proposalId,
    },
    include: {
      actions: {
        include: {
          nativeTransaction: true,
          functionCall: {
            include: {
              arguments: true,
            },
          },
        },
      },
    },
  });

  if (!proposal?.proposerAddress) {
    return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
  }

  const report = await analyzeRisk(proposal);
  return NextResponse.json({
    scams: report?.scams,
    warnings: report?.warnings,
    outliers: report?.outliers,
  });
}
