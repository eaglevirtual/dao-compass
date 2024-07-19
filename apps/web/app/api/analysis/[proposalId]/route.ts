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

  // Check if analysis results are already stored
  const storedResults = await prisma.analysisResult.findMany({
    where: { proposalId },
  });

  if (storedResults.length > 0) {
    const scams = storedResults
      .filter((result) => result.resultType === "SCAM")
      .map((result) => ({
        ...result,
        details: result.details ? JSON.parse(result.details as string) : null,
      }));
    const warnings = storedResults
      .filter((result) => result.resultType === "WARNING")
      .map((result) => ({
        ...result,
        details: result.details ? JSON.parse(result.details as string) : null,
      }));
    const outliers = storedResults
      .filter((result) => result.resultType === "OUTLIER")
      .map((result) => ({
        ...result,
        details: result.details ? JSON.parse(result.details as string) : null,
      }));

    return NextResponse.json({
      scams,
      warnings,
      outliers,
    });
  }

  const report = await analyzeRisk(proposal);
  return NextResponse.json({
    scams: report?.scams,
    warnings: report?.warnings,
    outliers: report?.outliers,
  });
}
