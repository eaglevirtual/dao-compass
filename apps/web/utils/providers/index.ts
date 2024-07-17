import type { DAOProvider } from "./common/daoProvider";
import { TallyProvider } from "./tally/provider";

export const providers: Record<string, DAOProvider> = {
  TALLY: new TallyProvider(),
  // TODO: Add other providers here - Example: Governer, Snapshot (low priority as it's offchain), etc.
};

export type ProviderName = keyof typeof providers;

export function getProvider(
  providerName: ProviderName,
): DAOProvider | undefined {
  return providers[providerName];
}
