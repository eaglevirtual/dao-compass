import type { Action } from "../types";

export type GroupedActions = { [signature: string]: Action[] };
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

export interface GroupedActionArgs {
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

      if (functionCall?.arguments) {
        const funcCallArgs = functionCall?.arguments;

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
