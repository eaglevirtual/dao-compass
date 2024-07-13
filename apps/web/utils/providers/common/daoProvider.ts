import type { TallyProposal } from "../tally/types";

export interface DAO {
  externalId: string;
  slug: string;
  name: string;
  proposalsCount: number;
  logo: string;
  platform: "TALLY" | "CUSTOM";
  metadata: Record<string, any>;
}

export interface DAOProvider {
  fetchAllDAOs(): Promise<DAO[]>;
  fetchAllProposals(daoId: string): Promise<TallyProposal[]>;
}
