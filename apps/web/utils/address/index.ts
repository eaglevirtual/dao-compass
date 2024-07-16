import type { Action } from "@/app/api/analysis/[proposalId]/types";
import type { FunctionArgument } from "@dc/prisma";
import { ethers } from "ethers";
import { TrxType } from "../providers/tally/types";
import {
  type Transaction,
  constructABI,
  fetchCallDataAddresses,
  fetchInternalTransactions,
  fetchTokenTransferTransactions,
  fetchTransactions,
} from "./etherscan";

export type Address = `0x${string}`;

function addTransactionAddresses(
  transactions: Transaction[],
  addresses: Set<Address>,
) {
  for (const tx of transactions) {
    addresses.add(tx.from as Address);
    addresses.add(tx.to as Address);

    if (
      (tx.functionName && tx.functionName !== "" && !tx.input) ||
      tx.input !== ""
    ) {
      const abi = constructABI(tx.functionName);
      if (!abi) {
        continue;
      }

      const input = tx.input;
      console.log("fetching call data addresses");
      const calldataAddresses = fetchCallDataAddresses(input, abi);
      console.log("fetched call data addresses");
      console.log({ calldataAddresses });
      if (calldataAddresses?.length) {
        for (const calldataAddress of calldataAddresses) {
          console.log({ calldataAddress });
          addresses.add(calldataAddress as Address);
        }
      }
    }
  }
}

async function fetchAndAddInternalTransactions(
  address: Address,
  addresses: Set<Address>,
) {
  const internalTransactions = await fetchInternalTransactions(address);
  for (const tx of internalTransactions) {
    console.log({ tx });
    addresses.add(tx.from as Address);
    addresses.add(tx.to as Address);
  }
}

async function fetchAndAddTokenTransfers(
  address: Address,
  addresses: Set<Address>,
) {
  const tokenTransfers = await fetchTokenTransferTransactions(address);
  for (const tx of tokenTransfers) {
    addresses.add(tx.from as Address);
    addresses.add(tx.to as Address);
  }
}

export async function fetchAddressesFromTransactions(address: Address) {
  let addresses = new Set<Address>();

  const transactions = await fetchTransactions(address);
  await addTransactionAddresses(transactions, addresses);
  await fetchAndAddInternalTransactions(address, addresses);
  await fetchAndAddTokenTransfers(address, addresses);

  addresses = new Set(
    Array.from(addresses).filter(
      (address) => address && !/^0x0*$/.test(address),
    ),
  );

  addresses.delete(address);

  return Array.from(addresses);
}

export const extractAddressesFromActions = (actions: Action[]) => {
  const addresses = new Set<string>();

  for (const action of actions) {
    if (action.trxType === TrxType.CONTRACT) {
      const functionArguments: FunctionArgument[] | undefined =
        action?.functionCall?.arguments;
      if (functionArguments) {
        for (const arg of functionArguments) {
          let argValueInDb = arg.value;
          // Remove the double quotes if they exist
          if (argValueInDb.startsWith('"') && argValueInDb.endsWith('"')) {
            argValueInDb = argValueInDb.slice(1, -1);
          }

          // Check if the value is a JSON array
          try {
            const parsedValue = JSON.parse(argValueInDb);
            if (Array.isArray(parsedValue)) {
              for (const value of parsedValue) {
                if (ethers.isAddress(value)) {
                  addresses.add(value);
                }
              }
            } else if (ethers.isAddress(argValueInDb)) {
              addresses.add(argValueInDb);
            }
          } catch (e) {
            if (ethers.isAddress(argValueInDb)) {
              addresses.add(argValueInDb);
            }
          }
        }
      }
    }
  }

  return Array.from(addresses);
};
