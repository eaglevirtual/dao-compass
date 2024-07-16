import { ethers } from "ethers";
import {
  containsCreate2,
  containsDelegatecall,
  containsSelfdestruct,
} from "./opcodes";

type Address = `0x${string}`;

function toChecksumAddress(address: string, rpc: string): string {
  const provider = new ethers.JsonRpcProvider(rpc);
  try {
    return ethers.getAddress(address);
  } catch (error) {
    console.error("Invalid Ethereum address:", error);
    return "";
  }
}

async function findDeploymentBlockForContract(
  provider: ethers.JsonRpcProvider,
  contractAddress: string,
  latestBlock?: number | "latest",
): Promise<number> {
  // Initialize the bounds for binary search
  let left = 0;
  let right = (await provider.getBlock(latestBlock || "latest"))?.number;

  if (!right) {
    throw new Error("Failed to get the latest block");
  }
  // Perform a binary search to find the deployment block
  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    const codeAtMid = await provider.getCode(contractAddress, mid);

    if (codeAtMid === "0x") {
      left = mid + 1;
    } else {
      right = mid;
    }
  }

  return left; // The deployment block number
}

interface TraceAction {
  gas: string;
  init: string;
  from: string;
  value: string;
}

interface TraceResult {
  code: string;
  gasUsed: string;
  address: string;
}

interface Trace {
  action: TraceAction;
  result: TraceResult;
  blockHash: string;
  transactionHash: string;
  traceAddress: number[];
  transactionPosition: number;
  type: string;
  subtraces: number;
  blockNumber: number;
}

async function getContractCreationTransactionTrace(
  rpcUrl: string,
  contractAddress: string,
  deploymentBlock: number,
): Promise<Trace | null> {
  const retries = 2;

  const hexBlockNumber = `0x${deploymentBlock.toString(16)}`;
  // console.log({ hexBlockNumber });
  for (let i = 0; i < retries; i++) {
    // console.log({
    //   rpcUrl,
    //   contractAddress,
    //   deploymentBlock,
    //   deploymentBlockString: deploymentBlock.toString(16),
    // });
    try {
      const response = await fetch(rpcUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          method: "trace_block",
          params: [hexBlockNumber],
          id: 1,
        }),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok.");
      }

      const jsonResponse = await response.json();
      const traces: Trace[] = jsonResponse.result;
      // console.log({ traces });
      const blockCreateTraces = traces.filter((a) => a.type === "create");
      // console.log({ blockCreateTraces });
      const createTrace = blockCreateTraces.find(
        (trace) =>
          trace.result.address.toLowerCase() === contractAddress.toLowerCase(),
      );
      // console.log({ createTrace });

      if (createTrace) {
        return createTrace;
      }
    } catch (error) {
      console.error("Request failed:", error);
      if (i < retries - 1) {
        console.log("Retrying request...");
        await new Promise((resolve) => setTimeout(resolve, 5000));
      } else {
        throw new Error(
          "Alchemy request for transaction trace failed after 3 attempts. Please try again.",
        );
      }
    }
  }

  return null;
}

async function extractTrace(provider: ethers.Provider, trace: Trace) {
  const deployerAddress = ethers.getAddress(trace.action.from);
  const initCode = trace.action.init;
  const runtimeCode = trace.result.code;

  const deployerRuntimeCode = await provider.getCode(deployerAddress);
  // biome-ignore lint/style/useNamingConvention: <explanation>
  const deployerIsEOA = deployerRuntimeCode === "0x";

  console.log("Deployer Address:", deployerAddress);
  console.log("Init Code:", initCode);
  console.log("Runtime Code:", runtimeCode);
  console.log("Deployer is EOA:", deployerIsEOA);

  return {
    deployerAddress,
    initCode,
    runtimeCode,
    deployerRuntimeCode,
    deployerIsEOA,
  };
}

/**
 * Check if the code hash of a contract changed between its deployment block and the latest block
 * @param provider - ethers provider
 * @param contractAddress  - contract address want to check
 * @param deploymentBlock - deployment block, this contract created
 * @returns
 */
async function codeHashChanged(
  provider: ethers.Provider,
  contractAddress: string,
  deploymentBlock: number,
): Promise<boolean> {
  // Get the contract code at the deployment block
  const deploymentBlockCode = await provider.getCode(
    contractAddress,
    deploymentBlock,
  );
  const deploymentBlockCodeHash = ethers.keccak256(deploymentBlockCode);

  // Get the current contract code at the latest block
  const currentBlockCode = await provider.getCode(contractAddress, "latest");
  const currentBlockCodeHash = ethers.keccak256(currentBlockCode);

  // Compare the hashes to determine if the code has changed
  return currentBlockCodeHash !== deploymentBlockCodeHash;
}

function containsMetamorphicInitCode(initCode: string): boolean {
  /**
   * Check if a contract was deployed with metamorphic init code described here
   * https://github.com/0age/metamorphic/blob/master/contracts/MetamorphicContractFactory.sol
   *
   * https://gist.github.com/0age/9a4541cce380a1b2c7e477af06ba6376
   *
   * Args:
   *   initCode (string): contract init code from contract creation/deployment transaction
   *
   * Returns:
   *   boolean: was this contract deployed with metamorphic init code
   */
  return initCode
    .toLowerCase()
    .includes("5860208158601c335a63aaf10f428752fa158151803b80938091923cf3");
}

export const detectMetamorphism = async (address: Address) => {
  if (!ethers.isAddress(address)) {
    console.error("Invalid Ethereum address");
    return;
  }

  const rpc = `https://mainnet.chainnodes.org/${process.env.CHAINNODES_API_KEY}`;
  const provider = new ethers.JsonRpcProvider(rpc);

  const contractAddress = toChecksumAddress(address, rpc);
  console.log({ contractAddress });
  const deploymentBlock = await findDeploymentBlockForContract(
    provider,
    contractAddress,
  );
  console.log({ deploymentBlock });
  const trace = await getContractCreationTransactionTrace(
    rpc,
    contractAddress,
    deploymentBlock,
  );
  if (!trace) {
    console.error("Failed to get contract creation trace");
    return;
  }

  const {
    deployerAddress,
    initCode,
    runtimeCode,
    deployerRuntimeCode,
    deployerIsEOA,
  } = await extractTrace(provider, trace);

  const isCodeHashChanged = await codeHashChanged(
    provider,
    contractAddress,
    deploymentBlock,
  );

  console.log("Code Hash Changed:", isCodeHashChanged);

  const hasMetamorphicCode = containsMetamorphicInitCode(initCode);
  console.log("Contains Metamorphic Init Code:", hasMetamorphicCode);

  const isContainsSelfdestruct = containsSelfdestruct(runtimeCode);
  console.log("Contains Selfdestruct:", isContainsSelfdestruct);

  const isContainsDelegateCall = containsDelegatecall(runtimeCode);
  console.log("Contains Delegatecall:", isContainsDelegateCall);

  const isDeployerByContract = !deployerIsEOA;
  console.log("Deployer is a Contract:", isDeployerByContract);

  const isContainsCreate2 = containsCreate2(deployerRuntimeCode);
  console.log("Deployer Contains Create2:", isContainsCreate2);

  return {
    isCodeHashChanged,
    hasMetamorphicCode,
    isContainsSelfdestruct,
    isContainsDelegateCall,
    isDeployerByContract,
    isContainsCreate2,
  };
};
