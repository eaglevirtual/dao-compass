import { authenticate } from "@/utils/auth";
import prisma from "@/utils/prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeRisk } from "./analyzers/riskAnalyzer";

const paramsSchema = z.object({
  proposalId: z.string(),
});

const getProposal = async (proposalId: string) => {
  const proposal = await prisma.proposal.findUnique({
    where: { id: proposalId },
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

  return proposal;
};

export async function GET(
  request: Request,
  { params }: { params: { proposalId: string } },
) {
  const { proposalId } = paramsSchema.parse(params);

  const authResult = await authenticate();

  if (authResult.error) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status },
    );
  }

  const proposal = await getProposal(proposalId);

  if (!proposal?.proposerAddress) {
    return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
  }

  const storedResults = await prisma.analysisResult.findMany({
    where: { proposalId },
  });

  if (storedResults.length > 0) {
    const criticals = storedResults.filter(
      (result) => result.resultType === "CRITICAL",
    );
    const warnings = storedResults.filter(
      (result) => result.resultType === "WARNING",
    );
    const outliers = storedResults.filter(
      (result) => result.resultType === "OUTLIER",
    );
    const insufficientTxHistoryAddresses = storedResults.filter(
      (result) => result.resultType === "INSUFFICIENT_HISTORY",
    );

    return NextResponse.json({
      criticals,
      warnings,
      outliers,
      insufficientTxHistoryAddresses,
    });
  }

  const report = await analyzeRisk(proposal);
  return NextResponse.json(report);
}
