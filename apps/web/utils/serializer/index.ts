type ArgType = string | bigint;

// Serialization Function
export function serializeArg(arg: ArgType): string {
  if (Array.isArray(arg)) {
    return JSON.stringify(arg.map(serializeArg));
  }
  return typeof arg === "bigint" ? arg.toString() : JSON.stringify(arg);
}

export function deserializeArg(serializedArg: string): ArgType {
  const isInteger = /^-?\d+$/;
  return isInteger.test(serializedArg)
    ? BigInt(serializedArg)
    : JSON.parse(serializedArg);
}
