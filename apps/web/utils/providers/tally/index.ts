import { delay } from "../../datetime";
import { daosQuery
  // , proposalQuery, proposalsQuery 
} from "./graphql/queries";
import { DAO, Organizations, Proposal } from "./types";

const GRAPHQL_ENDPOINT = "https://api.tally.xyz/query";

const TALLY_API_KEY = process.env.TALLY_API_KEY;
if (!TALLY_API_KEY) {
  throw new Error("TALLY_API_KEY is required.");
}

export async function fetchDAOsPaginated(cursor?: string, limit: number = 20) {
  const variables = {
    input: {
      sort: {
        isDescending: true,
        sortBy: "explore",
      },
      filters: {
        hasLogo: true,
      },
      page: {
        limit,
        afterCursor: cursor,
      },
    },
  };

  try {
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "api-key": TALLY_API_KEY!,
      },
      body: JSON.stringify({
        query: daosQuery,
        variables,
      }),
    });

    const jsonResponse = await response.json();
    return jsonResponse?.data as Organizations;
  } catch (error) {
    console.error("Error fetching data:", error);
  }
}

export async function fetchAllTallyDAOs() {
  let allDAOs: DAO[] = [];
  let cursor: string | undefined = undefined;
  const limit = 20;

  while (true) {
    const daoOrganizations = await fetchDAOsPaginated(cursor, limit);
    const daos = daoOrganizations?.organizations?.nodes || [];
    if (daos.length === 0) {
      break;
    }

    allDAOs = allDAOs.concat(daos);
    cursor = daoOrganizations?.organizations.pageInfo.lastCursor;

    await delay(1000); // Delay the next request by 1 second
  }

  const daos = allDAOs.map((dao) => ({
    id: dao.id,
    slug: dao.slug,
    name: dao.name,
    chainIds: dao.chainIds,
    proposalsCount: dao.proposalsCount,
    governorIds: dao.governorIds,
    icon: dao.metadata.icon,
  }));

  return daos;
}

// export async function fetchGovernanceProposals(
//   communityId: string,
//   afterCursor: string | null,
//   limit: number
// ) {
//   const page = { limit };
//   if (afterCursor) {
//     (page as any).afterCursor = afterCursor;
//   }

//   const variables = {
//     input: {
//       filters: { organizationId: communityId },
//       sort: { sortBy: "id", isDescending: true },
//       page,
//     },
//   };

//   try {
//     const response = await fetch(GRAPHQL_ENDPOINT, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Accept: "*/*",
//         "api-key": TALLY_API_KEY!,
//         "accept-language": "en-US,en;q=0.9",
//       },
//       body: JSON.stringify({
//         query: proposalsQuery,
//         variables,
//       }),
//     });

//     const jsonResponse = await response.json();
//     return jsonResponse?.data?.proposals || [];
//   } catch (error) {
//     console.error("Error fetching data:", error);
//   }
// }

// export async function fetchAllProposals(communityId: string) {
//   let allProposals: Proposal[] = [];
//   let afterCursor: string | null = null;
//   const limit = 2;

//   // while (true) {
//     console.log("fetching proposals");
//     const response: any = await fetchGovernanceProposals(
//       communityId,
//       afterCursor,
//       limit
//     );
//     const proposals: Proposal[] = response.nodes;
//     const pageInfo = response.pageInfo;

//     // if (proposals.length === 0) {
//     //   break;
//     // }

//     allProposals = allProposals.concat(proposals);
//     afterCursor = pageInfo.lastCursor;

//     // await delay(1000); // Delay the next request by 1 second
//   // }

//   return allProposals;
// }

export async function fetchGovernanceProposal(id: string) {
  // if (!id) {
  //   return undefined;
  // }

  // const variables = {
  //   proposalId: id,
  //   governanceId: "eip155:1:0x6f3E6272A167e8AcCb32072d08E0957F9c79223d",
  // };

  // try {
  //   const response = await fetch(GRAPHQL_ENDPOINT, {
  //     method: "POST",
  //     headers: {
  //       "Content-Type": "application/json",
  //       Accept: "application/json",
  //       "api-key": TALLY_API_KEY!,
  //     },
  //     body: JSON.stringify({
  //       query: proposalQuery,
  //       variables,
  //     }),
  //   });

  //   if (!response.ok) {
  //     console.error("Error fetching proposal:", response.statusText);
  //     return undefined;
  //   }

  //   const jsonResponse = await response.json();
  //   return jsonResponse?.data?.proposal as Proposal;
  // } catch (error) {
  //   console.error("Error fetching data:", error);
  // }
}
