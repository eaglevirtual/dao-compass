// Define opcodes as constants
const STOP = 0x00;
const JUMPDEST = 0x5b;
const PUSH1 = 0x60;
const PUSH32 = 0x7f;
const RETURN = 0xf3;
const REVERT = 0xfd;
const INVALID = 0xfe;
const SELFDESTRUCT = 0xff;
const CREATE2 = 0xf5;
const DELEGATECALL = 0xf4;

// Define opcode groups
const HALTING = [STOP, RETURN, REVERT, INVALID, SELFDESTRUCT];

// Check if the opcode is a halting opcode
const isHalting = (opcode: number): boolean => HALTING.includes(opcode);

// Check if the opcode is a push opcode
const isPush = (opcode: number): boolean => opcode >= PUSH1 && opcode <= PUSH32;

// Check if the runtime code contains a specific opcode
function containsOpcode(runtimeCode: string, opcode: number): boolean {
  const runtimeCodeBytes = Buffer.from(runtimeCode.slice(2), "hex");

  let halted = false;
  let i = 0;

  while (i < runtimeCodeBytes.length) {
    const oc = runtimeCodeBytes[i];

    if (oc === opcode && !halted) {
      return true;
    }

    if (oc === JUMPDEST) {
      halted = false;
    } else if (isHalting(oc)) {
      halted = true;
    } else if (isPush(oc)) {
      i += oc - PUSH1 + 2;
      continue;
    }

    i++;
  }

  return false;
}

// Check if the runtime code contains the SELFDESTRUCT opcode
export function containsSelfdestruct(runtimeCode: string): boolean {
  return containsOpcode(runtimeCode, SELFDESTRUCT);
}

// Check if the runtime code contains the CREATE2 opcode
export function containsCreate2(runtimeCode: string): boolean {
  return containsOpcode(runtimeCode, CREATE2);
}

// Check if the runtime code contains the DELEGATECALL opcode
export function containsDelegatecall(runtimeCode: string): boolean {
  return containsOpcode(runtimeCode, DELEGATECALL);
}
