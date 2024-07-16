export const daosQuery = `
query ExploreOrgs($input: OrganizationsInput!) {
  organizations(input: $input) {
    nodes {
      ... on Organization {
        id
        slug
        name
        chainIds
        proposalsCount
        hasActiveProposals
        governorIds
        metadata {
          icon
        }
      }
    }
    pageInfo {
      firstCursor
      lastCursor
    }
  }
}
`;

export const proposalsQuery = `
query GovernanceProposals($input: ProposalsInput!) {
  proposals(input: $input) {
    nodes {
      ... on Proposal {
        id
        onchainId
        status
        originalId
        createdAt
        voteStats {
          votesCount
          percent
          type
          votersCount
        }
        metadata {
          description
        }
        block {
          timestamp
        }
        start {
          ... on Block {
            timestamp
          }
          ... on BlocklessTimestamp {
            timestamp
          }
        }
        proposer {
          address
        }
        governor {
          id
          quorum
          name
          timelockId
          token {
            decimals
          }
        }
        executableCalls{
          calldata
          signature
          target
          value
        }
      }
    }
    pageInfo {
      firstCursor
      lastCursor
    }
  }
}
`;

// export const proposalQuery = `
// query ProposalDetails($governanceId: AccountID!, $proposalId: ID!) {
//   proposal(proposalId: $proposalId, governanceId: $governanceId) {
//     id
//     description
//     block {
//       timestamp
//     }
//     voteStats {
//       votes
//       weight
//       support
//       percent
//     }
//     proposer {
//       name
//       address
//       picture
//     }
//     createdTransaction {
//       block {
//         id
//         timestamp
//       }
//     }
//     statusChanges {
//       type
//       txHash
//       block {
//         id
//         timestamp
//       }
//     }
//     executable {
//       values
//       targets
//       callDatas
//       signatures
//     }
//   }
// }
// `;
