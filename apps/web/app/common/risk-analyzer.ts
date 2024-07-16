import { ethers } from "ethers";

export enum ScamType {
  Proposer = "Proposer",
  Token_Creator = "Token_Creator",
  Target = "Target",
  Calldata = "Calldata",
}

// Utility to decode function data from calldata and signature
export function decodeFunctionData(signature: string, data: string) {
  if (!signature || !data) {
    return null;
  }

  // Check if the signature is correctly formatted with parentheses
  const lastParenthesisIndex = signature.lastIndexOf(")");
  if (lastParenthesisIndex === -1 || !signature.endsWith(")")) {
    console.error("Invalid function signature: Missing closing parenthesis");
    return null;
  }

  const functionName = signature.slice(0, signature.indexOf("("));
  const params = signature.slice(
    signature.indexOf("(") + 1,
    lastParenthesisIndex,
  );

  // Construct the full function signature for the ethers interface
  const fullSignature = `${functionName}(${params})`; // eg: createStream(address,uint256,address,uint256,uint256,uint8,address)

  const iface = new ethers.Interface([`function ${fullSignature}`]);

  const funcSelector = iface.getFunction(functionName)?.selector;

  if (!funcSelector) {
    console.error("Invalid function signature: Selector not found");
    return null;
  }
  const cleanData = data.startsWith("0x") ? data.substring(2) : data; // Remove '0x' if present

  const dataWithSelector = funcSelector + cleanData;

  try {
    const decoded = Object.values(
      iface.decodeFunctionData(functionName, dataWithSelector),
    );

    return {
      functionName,
      functionSignature: fullSignature,
      args: decoded,
    };
  } catch (error) {
    console.error("Error decoding function data:", error);
    // TODO properly log errornous scenarios
    // throw error;
    return null;
  }
}
