import prisma, { ProposalStatus } from "@/utils/prisma/client";
import type { Action } from "../types";
// import FunctionArgumentsModel, { type ArgumentEntry } from "../../db";

interface OutlierDetectionResult {
  outliers: (number | bigint)[];
  lower: bigint;
  upper: bigint;
  //   median: bigint;
  //   q1: bigint;
  //   q3: bigint;
  //   iqr: bigint;
  //   outlierThreshold: bigint;
}

// interface Action {
//   proposalId: string;
//   target: string;
//   value: string;
//   functionSignature?: string;
//   functionName?: string;
//   trxType: "native" | "contract";
//   args?: any[];
// }

type ActionGroup = {
  [signature: string]: Action[];
};

// type ArgsByIndex = Record<string, ArgumentEntry[]>;

// export async function groupActionsBySignature(
//   actions: Action[],
// ): Promise<ActionGroup> {
//   const grouped: { [key: string]: Action[] } = {}; // Explicitly define the type

//   const processAction = async (action: Action) => {
//     console.log({ as: action.functionSignature });
//     if (action.functionSignature) {
//       if (!grouped[action.functionSignature]) {
//         grouped[action.functionSignature] = [];
//       }

//       grouped[action.functionSignature].push(action);
//     }
//   };

//   // Process all actions in parallel with limited concurrency
//   await pMap(actions, processAction, { concurrency: 5 });

//   return grouped;
// }

// const extractAddressesFromActions = (actions: Action[]) => {
//   const addresses = new Set<string>();

//   for (const action of actions) {
//     if (action.trxType === "contract") {
//       const args = action.args;
//       for (const arg of args) {
//         if (ethers.isAddress(arg)) {
//           addresses.add(arg);
//         }
//       }
//     }
//   }

//   return Array.from(addresses);
// };

type GroupedActions = { [signature: string]: Action[] };
// TODO: move action aggregation to a different file
export function groupActionsBySignature(actions: Action[]): GroupedActions {
  return actions.reduce((acc: GroupedActions, action: Action) => {
    const signature = action.functionCall?.functionSignature;
    if (signature) {
      if (!acc[signature]) {
        acc[signature] = [];
      }
      acc[signature].push(action);
    }
    return acc;
  }, {});
}

interface ArgEntry {
  proposalId: string;
  arg: string | number;
}

interface GroupedActionArgs {
  [key: string]: {
    [index: number]: ArgEntry[];
  };
}

export function transformProposalGroupedActions(
  proposalGroupedActions: GroupedActions,
): GroupedActionArgs {
  const groupedActionArgs: GroupedActionArgs = {};

  for (const [funcSig, actions] of Object.entries(proposalGroupedActions)) {
    groupedActionArgs[funcSig] = {};

    for (const action of actions) {
      const { proposalId, functionCall } = action;
      console.log({ proposalId, functionCall });

      if (functionCall?.arguments) {
        const funcCallArgs = functionCall?.arguments;
        console.log({ funcCallArgs });
        // [
        //    {
        //      id: 'clyl2y7jx0008v9ye82uvaf0m',
        //      functionCallId: 'clyl2y7jx0007v9yeedne79eo',
        //      index: 0,
        //      value: '"0x7c80435964Bde8071e1D3Df76Da870C2F03b44F2"',
        //      createdAt: 2024-07-14T04:53:10.461Z,
        //      updatedAt: 2024-07-14T04:53:10.461Z
        //    },
        //    {
        //      id: 'clyl2y7jx0009v9yeix1jdqzz',
        //      functionCallId: 'clyl2y7jx0007v9yeedne79eo',
        //      index: 1,
        //      value: '30000000000',
        //      createdAt: 2024-07-14T04:53:10.461Z,
        //      updatedAt: 2024-07-14T04:53:10.461Z
        //    }
        //  ]

        // extract values and index
        for (let index = 0; index < funcCallArgs.length; index++) {
          const arg = funcCallArgs?.[index]?.value;
          if (!groupedActionArgs[funcSig][index]) {
            groupedActionArgs[funcSig][index] = [];
          }
          groupedActionArgs[funcSig][index].push({
            proposalId,
            arg,
          });
        }
      }
    }
  }

  return groupedActionArgs;
}

export function detectOutliers(
  data: Array<number | bigint>,
): OutlierDetectionResult | undefined {
  // Check if original data includes BigInt, and map all values to numbers for processing
  const usesBigInt = data.some((val) => typeof val === "bigint");
  const numericData = data.map((value) => Number(value));

  if (numericData.length < 10) {
    console.log("Not enough numeric values found in the group.");
    return undefined;
  }

  // Define a helper function to calculate a quantile
  function quantile(arr: number[], q: number): number {
    const sorted = arr.slice().sort((a, b) => a - b);
    const pos = (sorted.length - 1) * q;
    const base = Math.floor(pos);
    const rest = pos - base;

    if (sorted[base + 1] !== undefined) {
      return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
    }
    return sorted[base];
  }

  // Calculate lower and upper percentiles
  const lower = quantile(numericData, 0.1); // 10th percentile
  const upper = quantile(numericData, 0.9); // 90th percentile

  // Identify outliers
  const outliers = numericData.filter(
    (value) => value < lower || value > upper,
  );

  // Return results with type adjustments if needed
  return {
    outliers: outliers.map((value) =>
      usesBigInt ? BigInt(Math.round(value)) : value,
    ),
    lower: BigInt(Math.floor(lower)),
    upper: BigInt(Math.ceil(upper)),
  };
}

async function getArgumentsByFunctionSignature(functionSignature: string) {
  try {
    // Fetch all executed function calls with the given function signature
    const functionCalls = await prisma.functionCall.findMany({
      where: {
        functionSignature: functionSignature,
        action: {
          proposal: {
            status: ProposalStatus.EXECUTED,
          },
        },
      },
      include: {
        arguments: true,
      },
    });

    if (!functionCalls.length) {
      console.log(
        `No documents found for function signature: ${functionSignature}`,
      );
      return null;
    }

    console.log(
      `Entries retrieved for function signature: ${functionSignature}`,
    );

    // Flatten arguments and group by index
    const argumentsByIndex = functionCalls
      .flatMap((fc) => fc.arguments)
      .reduce(
        (acc, arg) => {
          if (!acc[arg.index]) {
            acc[arg.index] = [];
          }
          acc[arg.index].push(arg.value);
          return acc;
        },
        {} as Record<number, string[]>,
      );
    // argumentsByIndex: {
    //        '0': [
    //          '"0x7c80435964Bde8071e1D3Df76Da870C2F03b44F2"',
    //          '"0xA938CBcc83b47FEa19Bd977F402734154DDd25E5"',
    //          '"0x01bE562a0e1f1EaCBD48997A30ba8253336039D9"',
    //          '"0x655a0A4B78dD5Dd90CBd9D4A5Db3aB3Ff5311619"',
    //          '"0x37481414A2878aFFc03032f137087C50cAc896A4"',
    //          '"0xA8C14159c435e973Fef0693358Ecdd6e4FfE89d1"',
    //          '"0x6836254cCE06E7CeE533362305856b831d685D73"',
    //          '"0xa903C06BF35286f6d1cDAD25396748353979a44C"',
    //          '"0x15BCcB4300542Eb2081aE8A71d874015f23f2781"',
    //          '"0xA329bD5670F8B480DaD0f54B1654511159CE05A7"',
    //          '"0x7063da985f7e38E8C040b931504DB0859f424bC4"',
    //          '"0x199bB765bb684d44E2E2bcD877965C565422DED7"',
    //          '"0x4E4C8f19937CA46cA5a66ff648bB2AfC6644c1Ea"',
    //          '"0xa1B73D8cB149ab30EC43f83F577646AC8FE7e617"',
    //          '"0x38eB04aedA1D591d9d911A8B3ffb765cB9903659"'
    //        ],
    //        '1': [
    //          '30000000000',  '12600000000',
    //          '382000000000', '262070000000',
    //          '161500000000', '99853000000',
    //          '68000000000',  '30714000000',
    //          '272500000000', '36000000000',
    //          '111111000000', '21934000000',
    //          '87736000000',  '200000000000',
    //          '288000000000'
    //        ]
    //      }
    //    }
    return argumentsByIndex;
  } catch (error) {
    console.error(
      `Error retrieving entries for function signature ${functionSignature}:`,
      error,
    );
    return null; // Return null or throw an error as per your error handling strategy
  }
}

async function calculateOutlierBoundaries(functionSignature: string) {
  /**
   * PercentilesMap the lower and upper boundaries for each argument index
   * It only includes arguments with numerical values
   * e.g. { '1': { lower: 25160400000n, upper: 281800000000n } }
   */
  const percentilesMap: Record<string, { lower: bigint; upper: bigint }> = {};

  try {
    const functionArguments =
      await getArgumentsByFunctionSignature(functionSignature);
    console.log({ functionArguments });

    if (!functionArguments || Object.keys(functionArguments).length === 0) {
      // Unseen function signature
      console.log(
        `No arguments found for the unseen function signature: ${functionSignature}`,
      );
      return {
        outlierDetection: false,
        unseenFunctionSignature: true,
        insufficientValues: true,
      };
    }

    console.log({ functionArguments });

    // Iterate through the indices and their respective arguments
    for (const [index, args] of Object.entries(functionArguments)) {
      // Filter and map numerical arguments
      const numericalArgs = args
        .map((arg) => Number(arg))
        .filter((arg) => !Number.isNaN(arg));
      console.log(
        `Processing index ${index} with numerical args size ${numericalArgs?.length}:`,
        numericalArgs,
      );

      console.log({ numericalArgs });

      if (numericalArgs.length < 10) {
        console.log(
          `Not enough numerical values found for function signature ${functionSignature} at index ${index}`,
        );
        continue;
      }

      const outlierDetectionResult = detectOutliers(numericalArgs);
      if (!outlierDetectionResult) continue;

      percentilesMap[index] = {
        lower: outlierDetectionResult.lower,
        upper: outlierDetectionResult.upper,
      };
      console.log(
        `Outlier detection result for index ${index}:`,
        outlierDetectionResult,
      );
    }
  } catch (error) {
    console.error(
      `Error processing arguments for function signature ${functionSignature}:`,
      error,
    );
  }

  return {
    outlierDetection: true,
    unseenFunctionSignature: false,
    insufficientValues: false,
    percentilesMap,
  };
}

interface Results {
  [key: string]: {
    outlierDetection: boolean;
    unseenFunctionSignature: boolean;
    insufficientValues: boolean;
    outlierArgIndexes: string[];
  };
}

export async function processFunctionActionsSignatures(
  proposalGroupedActionArgs: GroupedActionArgs,
) {
  const results: Results = {};

  // const outlierArgIndexes: string[] = [];

  for (const functionSignature in proposalGroupedActionArgs) {
    // functionSignature: 'sendOrRegisterDebt(address,uint256)'
    const {
      outlierDetection,
      unseenFunctionSignature,
      insufficientValues,
      percentilesMap,
    } = await calculateOutlierBoundaries(functionSignature); // sth like { '1': { q1: 72210000000n, q3: 153435000000n } }

    results[functionSignature] = {
      outlierDetection,
      unseenFunctionSignature,
      insufficientValues,
      outlierArgIndexes: [],
    };

    if (!outlierDetection || unseenFunctionSignature || insufficientValues) {
      continue; // Skip this function signature
    }
    console.log(`Outlier report for ${functionSignature}:`, percentilesMap);
    // Outlier report for sendOrRegisterDebt(address,uint256): { '1': { lower: 25160400000n, upper: 281800000000n } }

    console.log({ percentilesMap }); // percentilesMap: { '1': { lower: 25160400000n, upper: 281800000000n } }

    // Check for outliers and record the parameter index causing them
    for (const argIndex in percentilesMap) {
      const lower = percentilesMap[argIndex].lower;
      const upper = percentilesMap[argIndex].upper;

      console.log({ lower, upper }); // lower: 25160400000n, upper: 281800000000n

      const proposalArgValues =
        proposalGroupedActionArgs[functionSignature][Number.parseInt(argIndex)];
      console.log({ proposalArgValues }); // proposalArgValues: [ { proposalId: 'clyl2y7jx0005v9yeuuqt95v4', arg: '30000000000' } ]
      if (proposalArgValues) {
        for (const { arg: argValue } of proposalArgValues) {
          const numericalValue = Number(argValue);
          if (numericalValue < lower || numericalValue > upper) {
            results[functionSignature].outlierArgIndexes.push(argIndex);
            // outlierArgIndexes.push(argIndex);
            break; // Record the index once if any value is an outlier
          }
        }
      }

      const args =
        proposalGroupedActionArgs[functionSignature][Number.parseInt(argIndex)];
      console.log(`Processed index ${argIndex} with args:`, args);
    }
  }

  return results;
}
