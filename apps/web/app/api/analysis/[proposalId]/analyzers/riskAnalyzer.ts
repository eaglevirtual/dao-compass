import {
  extractAddressesFromActions,
  fetchAddressesFromTransactions,
} from "@/utils/address";
import prisma, { ResultType } from "@/utils/prisma/client";
import {
  type Address,
  type ScamProfile,
  ScamType,
  type Warning,
} from "@/utils/providers/tally/types";
import {
  groupActionsBySignature,
  transformProposalGroupedActions,
} from "../action-aggregator";
import type { Proposal } from "../types";
import {
  checkAddressesForScams,
  checkAddressesForWarnings,
} from "./addressScreener";
import { processFunctionActionsSignatures } from "./parametricAnalyzer";
const shouldPerformExtensiveAnalysis =
  process.env.EXTENSIVE_ANALYSIS === "true";

type Outlier = {
  functionSignature: string;
  argumentIndex: number;
  arguments: string[];
};

export async function analyzeRisk(proposal: Proposal) {
  const criticals: ScamProfile[] = [];
  const warnings: Warning[] = [];
  const outliers: Outlier[] = [];

  const proposerAddresses = [proposal.proposerAddress];

  if (shouldPerformExtensiveAnalysis) {
    const addressesOnProposerAddress = await fetchAddressesFromTransactions(
      proposal.proposerAddress as Address,
    );
    proposerAddresses.push(...addressesOnProposerAddress);
  }

  const detectedCriticalsOnProposer = await checkAddressesForScams(
    proposerAddresses,
    ScamType.Proposer,
  );
  if (detectedCriticalsOnProposer) {
    criticals.push(...detectedCriticalsOnProposer);
  }

  const executableTargets: string[] = proposal.actions.map(
    (action) => action.target,
  );
  if (shouldPerformExtensiveAnalysis) {
    for (const target of executableTargets) {
      const addressesOnTarget = await fetchAddressesFromTransactions(
        target as Address,
      );
      const detectedCriticalOnTarget = await checkAddressesForScams(
        addressesOnTarget,
        ScamType.Target,
      );
      if (detectedCriticalOnTarget) {
        criticals.push(...detectedCriticalOnTarget);
      }
    }
  }

  const addressesOnActionsCalldata = extractAddressesFromActions(
    proposal.actions,
  );
  for (const address of addressesOnActionsCalldata) {
    const detectedCriticalOnAddress = await checkAddressesForScams(
      [address as Address],
      ScamType.Calldata,
    );
    const detectedWarningsOnAddress = await checkAddressesForWarnings([
      address as Address,
    ]);

    if (detectedCriticalOnAddress) {
      criticals.push(...detectedCriticalOnAddress);
    }
    if (detectedWarningsOnAddress?.length > 0) {
      warnings.push(...detectedWarningsOnAddress);
    }

    if (shouldPerformExtensiveAnalysis) {
      const additionalAddresses = await fetchAddressesFromTransactions(
        address as Address,
      );
      const detectedCriticalsOnAdditionalAddresses =
        await checkAddressesForScams(additionalAddresses, ScamType.Calldata);
      const detectedWarningsOnAdditionalAddresses =
        await checkAddressesForWarnings(additionalAddresses);

      if (detectedCriticalsOnAdditionalAddresses) {
        criticals.push(...detectedCriticalsOnAdditionalAddresses);
      }
      if (detectedWarningsOnAdditionalAddresses?.length > 0) {
        warnings.push(...detectedWarningsOnAdditionalAddresses);
      }
    }
  }

  const proposalGroupedActions = await groupActionsBySignature(
    proposal.actions,
  );
  const proposalGroupedActionArgs = transformProposalGroupedActions(
    proposalGroupedActions,
  );
  const results = await processFunctionActionsSignatures(
    proposalGroupedActionArgs,
  );

  const outlierArgIndices = Object.entries(results).flatMap(
    ([signature, result]) =>
      result.outlierArgIndexes.map((argIndex) => ({
        signature,
        argIndex: Number(argIndex),
      })),
  );

  if (outlierArgIndices?.length > 0) {
    for (const { signature, argIndex } of outlierArgIndices) {
      const actions = proposalGroupedActions[signature];
      for (const action of actions) {
        if (action.functionCall?.functionSignature === signature) {
          const outlierArgs = action.functionCall.arguments
            .filter((arg) => arg.index === argIndex)
            .map((arg) => arg.value);
          if (outlierArgs.length > 0) {
            outliers.push({
              functionSignature: signature,
              argumentIndex: argIndex,
              arguments: outlierArgs,
            });
          }
        }
      }
    }
  }

  const analysisResults = [
    ...criticals.map((profile) => ({
      proposalId: proposal.id,
      resultType: ResultType.CRITICAL,
      address: profile.address,
      details: JSON.stringify(profile),
      createdAt: new Date(),
      updatedAt: new Date(),
    })),
    ...warnings.map((warning) => ({
      proposalId: proposal.id,
      resultType: ResultType.WARNING,
      address: warning.address,
      details: JSON.stringify(warning),
      createdAt: new Date(),
      updatedAt: new Date(),
    })),
    ...outliers.map((outlier) => ({
      proposalId: proposal.id,
      resultType: ResultType.OUTLIER,
      functionSignature: outlier.functionSignature,
      argumentIndex: outlier.argumentIndex,
      arguments: outlier.arguments,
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
  };
}
