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

// export const proposalsQueryAll = `
// query GovernanceProposals($sort: ProposalSort, $chainId: ChainID!, $pagination: Pagination, $governanceIds: [AccountID!], $proposerIds: [AccountID!], $voters: [Address!], $votersPagination: Pagination, $includeVotes: Boolean!) {
//   proposals(
//     sort: $sort
//     chainId: $chainId
//     pagination: $pagination
//     governanceIds: $governanceIds
//     proposerIds: $proposerIds
//   ) {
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
//     votes(voters: $voters, pagination: $votersPagination) @include(if: $includeVotes) {
//       support
//       voter {
//         picture
//         address
//         identities {
//           twitter
//         }
//       }
//       weight
//     }
//     governance {
//       id
//       quorum
//       name
//       timelockId
//       organization {
//         metadata {
//           icon
//         }
//       }
//       tokens {
//         decimals
//       }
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

// export const proposalsQuery = `
// query GovernanceProposals($input: ProposalsInput!) {
//   proposals(input: $input) {
//     nodes {
//       ... on Proposal {
//         id
//         onchainId
//         status
//         originalId
//         createdAt
//         voteStats {
//           votesCount
//           percent
//           type
//           votersCount
//         }
//         metadata {
//           description
//         }
//         block {
//           timestamp
//         }
//         governor {
//           id
//           quorum
//           name
//           timelockId
//           token {
//             decimals
//           }
//         }
//         executableCalls{
//           calldata
//           signature
//           target
//           value
//         }
//       }
//     }
//     pageInfo {
//       firstCursor
//       lastCursor
//     }
//   }
// }
// `;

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
