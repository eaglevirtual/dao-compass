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
import type { Action, Proposal } from "../types";
import {
  checkAddressesForScams,
  checkAddressesForWarnings,
} from "./addressScreener";
import {
  groupActionsBySignature,
  processFunctionActionsSignatures,
  transformProposalGroupedActions,
} from "./parametricAnalyzer";
// import {
//   extractActionArgsBySignature,
//   extractAddressesFromActions,
//   groupActionsBySignature,
//   processFunctionActionsSignatures,
// } from "./parametricAnalyzer";

const shouldPerformExtensiveAnalysis =
  process.env.EXTENSIVE_ANALYSIS === "true";

type Outlier = {
  functionSignature: string;
  argumentIndex: number;
  arguments: string[];
};

export async function analyzeRisk(proposal: Proposal) {
  const scamProfiles: ScamProfile[] = [];
  const warnings: Warning[] = [];
  const outliers: Outlier[] = [];

  const proposerAddresses = [proposal.proposerAddress];

  if (shouldPerformExtensiveAnalysis) {
    const addressesOnProposerAddress = await fetchAddressesFromTransactions(
      proposal.proposerAddress as Address,
    );
    proposerAddresses.push(...addressesOnProposerAddress);
  }

  const detectedScamProfilesOnProposer = await checkAddressesForScams(
    proposerAddresses,
    ScamType.Proposer,
  );

  if (detectedScamProfilesOnProposer) {
    scamProfiles.push(...detectedScamProfilesOnProposer);
  }

  const executableTargets: string[] = proposal.actions.map(
    (action: Action) => action.target,
  );

  if (shouldPerformExtensiveAnalysis) {
    for (const target of executableTargets) {
      const addressesOnTarget = await fetchAddressesFromTransactions(
        target as Address,
      );
      const detectedScamOnTarget = await checkAddressesForScams(
        addressesOnTarget,
        ScamType.Target,
      );

      if (detectedScamOnTarget) {
        scamProfiles.push(...detectedScamOnTarget);
      }
    }
  }

  const addressesOnActionsCalldata = extractAddressesFromActions(
    proposal.actions,
  );

  for (const address of addressesOnActionsCalldata) {
    const detectedScamOnAddress = await checkAddressesForScams(
      [address as Address],
      ScamType.Calldata,
    );
    const detectedWarningsOnAddress = await checkAddressesForWarnings([
      address as Address,
    ]);

    if (detectedScamOnAddress) {
      scamProfiles.push(...detectedScamOnAddress);
    }
    if (detectedWarningsOnAddress?.length > 0) {
      warnings.push(...detectedWarningsOnAddress);
      console.warn(`Warnings detected on address in calldata: ${address}`);
    }

    if (shouldPerformExtensiveAnalysis) {
      const additionalAddresses = await fetchAddressesFromTransactions(
        address as Address,
      );

      const detectedScamsOnAdditionalAddresses = await checkAddressesForScams(
        additionalAddresses,
        ScamType.Calldata,
      );
      const detectedWarningsOnAdditionalAddresses =
        await checkAddressesForWarnings(additionalAddresses);

      if (detectedScamsOnAdditionalAddresses) {
        scamProfiles.push(...detectedScamsOnAdditionalAddresses);
      }
      if (detectedWarningsOnAdditionalAddresses?.length > 0) {
        warnings.push(...detectedWarningsOnAdditionalAddresses);
        for (const additionalAddress of additionalAddresses) {
          console.warn(
            `Warnings detected on additional address: ${additionalAddress}`,
          );
        }
      }
    }
  }

  const proposalGroupedActions = await groupActionsBySignature(
    proposal.actions,
  );

  const proposalGroupedActionArgs = transformProposalGroupedActions(
    proposalGroupedActions,
  );
  console.log({ proposalGroupedActionArgs });
  // Prints:
  // 'sendOrRegisterDebt(address,uint256)': { '0': [
  //   {
  //     proposalId: "clyl2y7jx0005v9yeuuqt95v4",
  //     arg: '"0x7c80435964Bde8071e1D3Df76Da870C2F03b44F2"',
  //   },
  //   { proposalId: 'clysl2y7jx0005v9yeuuqt95v4', arg: '"0x7c8043sasas5964B71e1D3Df76Da870C2F03b44F2"' },
  // ],
  // '1': [Array]

  const results = await processFunctionActionsSignatures(
    proposalGroupedActionArgs,
  ); // { '0': { outlierDetection: true, unseenFunctionSignature: false, insufficientValues: false, percentilesMap: { '1': { lower: 25160400000n, upper: 281800000000n } } }, '1': { outlierDetection: false, unseenFunctionSignature: true, insufficientValues: true } }

  const outlierArgIndices = Object.entries(results).flatMap(
    ([signature, result]) =>
      result.outlierArgIndexes.map((argIndex) => ({
        signature,
        argIndex: Number(argIndex),
      })),
  );

  if (outlierArgIndices?.length > 0) {
    console.warn(
      `Outliers detected in the following argument indices: ${outlierArgIndices}`,
    );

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
            console.warn(
              `Outlier detected in function signature ${signature} at argument index ${argIndex}`,
            );
          }
        }
      }
    }
  } else {
    console.log("No outliers detected in function arguments.");
  }

  // Store the results in the database
  const analysisResults = [
    ...scamProfiles.map((profile) => ({
      proposalId: proposal.id,
      resultType: ResultType.SCAM,
      address: profile.address,
      details: JSON.stringify(profile),
    })),
    ...warnings.map((warning) => ({
      proposalId: proposal.id,
      resultType: ResultType.WARNING,
      address: warning.address,
      details: JSON.stringify(warning),
    })),
    ...outliers.map((outlier) => ({
      proposalId: proposal.id,
      resultType: ResultType.OUTLIER,
      functionSignature: outlier.functionSignature,
      argumentIndex: outlier.argumentIndex,
      arguments: outlier.arguments,
      details: JSON.stringify({}),
    })),
  ];

  await prisma.analysisResult.createMany({
    data: analysisResults,
  });

  return { scams: scamProfiles, warnings, outliers };
}
