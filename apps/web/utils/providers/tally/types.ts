/**
 * DAOs retrieval
 */
interface Metadata {
  icon: string;
}

export interface DAO {
  id: string;
  slug: string;
  name: string;
  chainIds: string[];
  proposalsCount: number;
  governorIds: string[];
  metadata: Metadata;
}

interface PageInfo {
  firstCursor: string;
  lastCursor: string;
}

interface Nodes {
  nodes: DAO[];
  pageInfo: PageInfo;
}

export interface Organizations {
  organizations: Nodes;
}

interface DAOData {
  data: Organizations;
}

/**
 * Proposal retrieval
 */
type VoteStat = {
  votes: string;
  weight: string;
  support: SupportType;
  percent: number;
};

type Governance = {
  id: string;
  quorum: string;
  name: string;
  timelockId: string;
  organization: {
    metadata: {
      icon: string;
    };
  };
  tokens: Token[];
};

type Token = {
  decimals: number;
};

type Proposer = {
  name: string;
  address: `0x${string}`;
  picture: string | null;
};

type Block = {
  id: string;
  timestamp: string;
};

type StatusChange = {
  type: StatusChangeType;
  txHash: string | null;
  block: Block;
};

type ExecutableCall = {
  value: string;
  target: string;
  calldata: string;
  signature: string;
};

enum SupportType {
  FOR = "FOR",
  AGAINST = "AGAINST",
  ABSTAIN = "ABSTAIN",
}

enum StatusChangeType {
  PENDING = "PENDING",
  ACTIVE = "ACTIVE",
  CANCELED = "CANCELED",
  SUCCEEDED = "SUCCEEDED",
  QUEUED = "QUEUED",
  EXECUTED = "EXECUTED",
}

export type Proposal = {
  id: string;
  description: string;
  block: {
    timestamp: string;
  };
  voteStats: VoteStat[];
  governance: Governance;
  proposer: Proposer;
  createdTransaction: {
    block: Block;
  };
  statusChanges: StatusChange[];
  executableCalls: ExecutableCall[];
};

interface ProcessedProposal {
  descriptionLength: number;
  timeToCreation: number;
  voteStats: Array<{
    votes: number;
    weight: number;
    support: string;
    percent: number;
  }>;
  quorum: number;
  proposerName: string;
  proposerAddress: string;
  statusChangeCount: number;
  executableDetailsCount: number;
}
