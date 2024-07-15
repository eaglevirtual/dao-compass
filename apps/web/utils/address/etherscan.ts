import { ethers } from "ethers";
import type { Address } from ".";

const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY;
if (!ETHERSCAN_API_KEY) {
  throw new Error("ETHERSCAN_API_KEY is required.");
}

export interface BaseTransaction {
  blockNumber: string;
  timeStamp: string;
  hash: string;
  from: string;
  to: string;
  value: string;
  contractAddress: string;
  input: string;
  gas: string;
  gasUsed: string;
  transactionIndex?: string;
  isError: string;
  confirmations: string;
}

export interface Transaction extends BaseTransaction {
  nonce: string;
  blockHash: string;
  gasPrice: string;
  txreceipt_status: string;
  cumulativeGasUsed: string;
  methodId: string;
  functionName: string;
}

export interface InternalTransaction extends BaseTransaction {
  type: string;
  traceId: string;
  errCode: string;
}

export interface TokenTransaction extends BaseTransaction {
  nonce: string;
  blockHash: string;
  gasPrice: string;
  cumulativeGasUsed: string;
  tokenName: string;
  tokenSymbol: string;
  tokenDecimal: string;
}

// TODO: Consider using abitypes https://github.com/wevm/abitype/tree/9a0995d297271aca902c29b07ca4a01d3b0a9ba1
export function constructABI(functionName: string) {
  const [name, params] = functionName.split("(");
  if (!(name && params)) {
    return undefined;
  }
  const paramTypes = params.replace(")", "").split(", ");

  const functionAbi = {
    name,
    type: "function",
    inputs: paramTypes.map((param) => {
      const [type, name] = param.split(" ");
      return { type, name };
    }),
    outputs: [],
    stateMutability: "nonpayable",
  };

  return [functionAbi];
}

export async function fetchTransactions(address: Address) {
  const apiUrl = `http://api.etherscan.io/api?module=account&action=txlist&address=${address}&apikey=${ETHERSCAN_API_KEY}`;
  const response = await fetch(apiUrl);
  const data = await response.json();
  const transactions = data?.result as Transaction[];
  return transactions;
}

export async function fetchInternalTransactions(address: Address) {
  const apiUrl = `http://api.etherscan.io/api?module=account&action=txlistinternal&address=${address}&apikey=${ETHERSCAN_API_KEY}`;
  const response = await fetch(apiUrl);
  const data = await response.json();
  const transactions = data?.result as InternalTransaction[];

  return transactions;
}

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export const fetchCallDataAddresses = (input: string, abi: any[]) => {
  if (!(input && abi)) {
    return;
  }
  console.log({ abi });
  let contractInterface: ethers.Interface;
  let decodedInput: ethers.TransactionDescription | null;
  try {
    contractInterface = new ethers.Interface(abi);
    decodedInput = contractInterface.parseTransaction({ data: input });
    const addressesInArgs: string[] = decodedInput
      ? decodedInput.args.filter(
          (arg) => typeof arg === "string" && ethers.isAddress(arg),
        )
      : [];

    return addressesInArgs;
  } catch (error) {
    console.error("Error:", error);
  }

  return [];
};

export async function fetchTokenTransferTransactions(address: Address) {
  const apiUrl = `http://api.etherscan.io/api?module=account&action=tokentx&address=${address}&apikey=${ETHERSCAN_API_KEY}`;
  const response = await fetch(apiUrl);
  const data = await response.json();
  const transactions = data?.result;
  return transactions as TokenTransaction[];
}
