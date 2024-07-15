import { http, type Hash, createPublicClient } from "viem";
import { mainnet } from "viem/chains";

type CallTrace = {
  type: string;
  from: string;
  to: string;
  value: string;
  gas: string;
  gasUsed: string;
  input: string;
  output: string;
  method?: string;
  calls?: CallTrace[];
};

export type TraceTransactionSchema = {
  Parameters: [
    hash: Hash,
    options:
      | {
          disableStorage?: boolean;
          disableStack?: boolean;
          enableMemory?: boolean;
          enableReturnData?: boolean;
          tracer?: string;
        }
      | {
          timeout?: string;
          tracerConfig?: {
            onlyTopCall?: boolean;
            withLog?: boolean;
          };
        }
      | undefined,
  ];
  ReturnType: CallTrace;
};

export const getJsonRpcClient = () => {
  const client = createPublicClient({
    chain: mainnet,
    // enable json-rpc batching to reduce the number of http requests
    transport: http(undefined, { batch: true }),
  });

  return client;
};
