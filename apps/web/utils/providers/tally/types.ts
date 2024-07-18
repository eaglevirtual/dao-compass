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

interface DaoData {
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

export type Address = `0x${string}`;

type Proposer = {
  name: string;
  address: Address;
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

export type ExecutableCall = {
  value: string;
  target: string;
  calldata: string;
  signature: string;
};

export enum TrxType {
  NATIVE = "NATIVE",
  CONTRACT = "CONTRACT",
}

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

enum TallyProposalStatus {
  ACTIVE = "active",
  PENDING = "pending",
  CLOSED = "closed",
  DEFEATED = "defeated",
  EXECUTED = "executed",
  CANCELED = "canceled",
}

export interface GetAddressSecurityOverviewResponse {
  code: number;
  result: {
    cybercrime: "0" | "1";
    money_laundering: "0" | "1";
    financial_crime: "0" | "1";
    darkweb_transactions: "0" | "1";
    phishing_activities: "0" | "1";
    fake_kyc: "0" | "1";
    blacklist_doubt: "0" | "1";
    stealing_attack: "0" | "1";
    blackmail_activities: "0" | "1";
    sanctioned: "0" | "1";
    malicious_mining_activities: "0" | "1";
    honeypot_related_address: "0" | "1";
  };
}

export interface GetNftSecurityResponse {
  code: number;
  message: string;
  result: {
    average_price_24h: number;
    create_block_number: number;
    creator_address: string;
    discord_url: string;
    github_url: string;
    highest_price: number;
    lowest_price_24h: number;
    malicious_nft_contract: number;
    medium_url: string;
    metadata_frozen: number;
    nft_description: string;
    nft_erc: string;
    nft_items: number;
    nft_name: string;
    nft_open_source: number;
    nft_owner_number: number;
    nft_proxy: number;
    nft_symbol: string;
    nft_verified: number;
    oversupply_minting: number;
    privileged_burn: {
      owner_address: string;
      owner_type: string;
      value: number;
    };
    privileged_minting: {
      owner_address: string;
      owner_type: string;
      value: number;
    };
    red_check_mark: number;
    restricted_approval: number;
    sales_24h: number;
    same_nfts: {
      create_block_number: number;
      nft_address: string;
      nft_name: string;
      nft_owner_number: number;
      nft_symbol: string;
    }[];
    self_destruct: {
      owner_address: string;
      owner_type: string;
      value: number;
    };
    telegram_url: string;
    token_id: string;
    token_owner: string;
    total_volume: number;
    traded_volume_24h: number;
    transfer_without_approval: {
      owner_address: string;
      owner_type: string;
      value: number;
    };
    trust_list: number;
    twitter_url: string;
    website_url: string;
  };
}

export interface Warning {
  address: Address;
  isContract: boolean;
  isVerified: boolean;
  isProxy: boolean;
  isNftContract: boolean;
  nftRiskAnalysis?: {
    creator: ScamProfile | undefined;
    maliciousNftContract: boolean;
    nftOpenSource: boolean;
    nftProxy: boolean;
    nftVerified: boolean;
    selfDestruct: boolean;
  };
}

export enum ScamType {
  Proposer = "Proposer",
  Token_Creator = "Token_Creator",
  Target = "Target",
  Calldata = "Calldata",
}

type AddressSecurityOverview = {
  cyberCrime: boolean;
  moneyLaundering: boolean;
  financialCrime: boolean;
  darkwebTransactions: boolean;
  phishingActivities: boolean;
  fakeKyc: boolean;
  blacklist: boolean;
  stealingAttack: boolean;
  blackmailActivities: boolean;
  sanctioned: boolean;
  maliciousMiningActivities: boolean;
  honeypot: boolean;
};

type MetamorphicAnalysis = {
  isCodeHashChanged: boolean;
  hasMetamorphicCode: boolean;
  isContainsSelfdestruct: boolean;
  isContainsDelegateCall: boolean;
  isDeployerByContract: boolean;
  isContainsCreate2: boolean;
};

export interface ScamProfile {
  address: Address;
  isSanctioned: boolean;
  isScam: boolean;
  isUnderHopProtocolBlocklist: boolean;
  addressSecurityOverview: AddressSecurityOverview;
  type: keyof typeof ScamType;
  metamorphicAnalysis?: MetamorphicAnalysis;
}

// Tally proposal :
// {
//   "id": "2365425163018699976",
//   "onchainId": "576",
//   "status": "active",
//   "originalId": null,
//   "createdAt": "2024-07-05T15:57:33.168154Z",
//   "voteStats": [
//     {
//       "votesCount": "22",
//       "percent": 34.92063492063492,
//       "type": "for",
//       "votersCount": 13
//     },
//     {
//       "votesCount": "3",
//       "percent": 4.761904761904762,
//       "type": "against",
//       "votersCount": 2
//     },
//     {
//       "votesCount": "38",
//       "percent": 60.317460317460316,
//       "type": "abstain",
//       "votersCount": 5
//     }
//   ],
//   "metadata": {
//     "description": "# Hawaii Suite x"
//   },
//   "block": {
//     "timestamp": "2024-07-05T15:55:47Z"
//   },
//   "governor": {
//     "id": "eip155:1:0x6f3E6272A167e8AcCb32072d08E0957F9c79223d",
//     "quorum": "117",
//     "name": "Nouns Dao",
//     "timelockId": "eip155:1:0x0BC3807Ec262cB779b38D65b38158acC3bfedE10",
//     "token": {
//       "decimals": 0
//     }
//   },
//   "executableCalls": [
//     {
//       "calldata": "0x000000000000000000000000a938cbcc83b47fea19bd977f402734154ddd25e500000000000000000000000000000000000000000000000000000002ef04be00",
//       "signature": "sendOrRegisterDebt(address,uint256)",
//       "target": "0xd97Bcd9f47cEe35c0a9ec1dc40C1269afc9E8E1D",
//       "value": "0"
//     }
//   ]
// },

export type TallyProposal = {
  id: string;
  onchainId: string;
  status: TallyProposalStatus;
  originalId: string | null;
  createdAt: string;
  voteStats: VoteStat[];
  metadata: {
    description: string;
  };
  start: {
    timestamp: string;
  };
  block: {
    timestamp: string;
  };
  proposer: {
    address: string;
  };
  governor: {
    id: string;
    quorum: string;
    name: string;
    timelockId: string;
    token: {
      decimals: number;
    };
  };
  executableCalls: ExecutableCall[];
};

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
