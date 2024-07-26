// reporting.ts

import prisma, { ResultType } from "@/utils/prisma/client";
import type {
  Address,
  ScamProfile,
  Warning,
} from "@/utils/providers/tally/types";

type Outlier = {
  functionSignature: string;
  argumentIndex: number;
  arguments: string[];
};

export async function saveAnalysisResults(
  proposalId: string,
  criticals: ScamProfile[],
  warnings: Warning[],
  outliers: Outlier[],
  insufficientTxHistoryAddresses: Address[],
) {
  const analysisResults = [
    ...criticals.map((profile) => ({
      proposalId,
      resultType: ResultType.CRITICAL,
      address: profile.address,
      details: JSON.stringify(profile),
      createdAt: new Date(),
      updatedAt: new Date(),
    })),
    ...warnings.map((warning) => ({
      proposalId,
      resultType: ResultType.WARNING,
      address: warning.address,
      details: JSON.stringify(warning),
      createdAt: new Date(),
      updatedAt: new Date(),
    })),
    ...outliers.map((outlier) => ({
      proposalId,
      resultType: ResultType.OUTLIER,
      functionSignature: outlier.functionSignature,
      argumentIndex: outlier.argumentIndex,
      arguments: outlier.arguments,
      details: JSON.stringify({}),
      createdAt: new Date(),
      updatedAt: new Date(),
    })),
    ...insufficientTxHistoryAddresses.map((address) => ({
      proposalId,
      resultType: ResultType.INSUFFICIENT_HISTORY,
      address,
      details: JSON.stringify({}),
      createdAt: new Date(),
      updatedAt: new Date(),
    })),
  ];

  await prisma.analysisResult.createMany({ data: analysisResults });

  return {
    criticals: analysisResults.filter(
      (result) => result.resultType === ResultType.CRITICAL,
    ),
    warnings: analysisResults.filter(
      (result) => result.resultType === ResultType.WARNING,
    ),
    outliers: analysisResults.filter(
      (result) => result.resultType === ResultType.OUTLIER,
    ),
    insufficientTxHistoryAddresses: analysisResults.filter(
      (result) => result.resultType === ResultType.INSUFFICIENT_HISTORY,
    ),
  };
}
