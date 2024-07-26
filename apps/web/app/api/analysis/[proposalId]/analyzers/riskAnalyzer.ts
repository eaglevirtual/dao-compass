import {
  extractAddressesFromActions,
  fetchAddressesFromTransactions,
} from "@/utils/address";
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
import { saveAnalysisResults } from "../reporting";
import type { Proposal } from "../types";
import {
  checkAddressesForScams,
  checkAddressesForWarnings,
  checkTransactionHistory,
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
  const insufficientTxHistoryAddresses: Address[] = [];

  const proposerAddresses = [proposal.proposerAddress];

  // Check proposer address
  const proposerHasEnoughHistory = await checkTransactionHistory(
    proposal.proposerAddress as Address,
  );
  if (proposerHasEnoughHistory) {
    insufficientTxHistoryAddresses.push(proposal.proposerAddress as Address);
  }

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
  // Noundry: Add Sand Castle Head

  const executableTargets: string[] = proposal.actions.map(
    (action) => action.target,
  );

  for (const target of executableTargets) {
    const hasEnoughHistory = await checkTransactionHistory(target as Address);
    if (!hasEnoughHistory) {
      insufficientTxHistoryAddresses.push(target as Address);
    }
  }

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
    const hasEnoughHistory = await checkTransactionHistory(address as Address);
    if (!hasEnoughHistory) {
      insufficientTxHistoryAddresses.push(address as Address);
      continue;
    }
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

  return await saveAnalysisResults(
    proposal.id,
    criticals,
    warnings,
    outliers,
    insufficientTxHistoryAddresses,
  );
}
