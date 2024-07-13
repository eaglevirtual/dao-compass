import { delay } from "../../datetime";
import {
  daosQuery,
  proposalsQuery,
  // , proposalQuery, proposalsQuery
} from "./graphql/queries";
import type { DAO, Organizations, TallyProposal } from "./types";

const GRAPHQL_ENDPOINT = "https://api.tally.xyz/query";

const TALLY_API_KEY = process.env.TALLY_API_KEY as string;
if (!TALLY_API_KEY) {
  throw new Error("TALLY_API_KEY is required.");
}

export async function fetchDAOsPaginated(cursor?: string, limit = 20) {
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
        "api-key": TALLY_API_KEY,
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
  let allDaOs: DAO[] = [];
  let cursor: string | undefined = undefined;
  const limit = 20;

  while (true) {
    const daoOrganizations = await fetchDAOsPaginated(cursor, limit);
    const daos = daoOrganizations?.organizations?.nodes || [];
    if (daos.length === 0) {
      break;
    }

    allDaOs = allDaOs.concat(daos);
    cursor = daoOrganizations?.organizations.pageInfo.lastCursor;

    await delay(1000); // Delay the next request by 1 second
  }

  const daos = allDaOs.map((dao) => ({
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

interface Page {
  limit: number;
  afterCursor?: string;
}

export async function fetchGovernanceProposals(
  daoId: string,
  afterCursor: string | null,
  limit = 20,
) {
  const page: Page = { limit };
  if (afterCursor) {
    page.afterCursor = afterCursor;
  }

  const variables = {
    input: {
      filters: { organizationId: daoId },
      sort: { sortBy: "id", isDescending: true },
      page,
    },
  };

  try {
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "api-key": TALLY_API_KEY,
        "accept-language": "en-US,en;q=0.9",
      },
      body: JSON.stringify({
        query: proposalsQuery,
        variables,
      }),
    });

    const jsonResponse = await response.json();
    return jsonResponse?.data?.proposals || [];
  } catch (error) {
    console.error("Error fetching proposals:", error);
  }
}

export async function fetchAllTallyProposals(communityId: string) {
  let allProposals: TallyProposal[] = [];
  let afterCursor: string | null = null;
  const limit = 20;

  let count = 0;
  while (true) {
    if (count >= 8) {
      break;
    }

    const response = await fetchGovernanceProposals(
      communityId,
      afterCursor,
      limit,
    );
    const proposals: TallyProposal[] = response.nodes;
    const pageInfo = response.pageInfo;

    if (proposals?.length === 0) {
      break;
    }

    allProposals = allProposals.concat(proposals);
    afterCursor = pageInfo.lastCursor;

    await delay(1000); // Delay the next request by 1 second

    count++;
  }

  return allProposals;
}
