import { fetchAllTallyDAOs, fetchAllTallyProposals } from ".";
import type { DAO, DAOProvider } from "../common/daoProvider";

// TODO: Use inngest later - https://www.youtube.com/watch?v=KFoVdv08FoQ&pp=ygURaW5uZ2VzdCBzZWxmIGhvc3Q%3D
export class TallyProvider implements DAOProvider {
  async fetchAllDAOs(): Promise<DAO[]> {
    const tallyDaOs = await fetchAllTallyDAOs();
    const daos: DAO[] = tallyDaOs.map((tallyDao) => ({
      externalId: tallyDao.id,
      slug: tallyDao.slug,
      name: tallyDao.name,
      proposalsCount: tallyDao.proposalsCount,
      logo: tallyDao.icon,
      platform: "TALLY",
      metadata: {
        chainIds: tallyDao.chainIds,
        governorIds: tallyDao.governorIds,
      },
    }));
    return daos;
  }
  async fetchAllProposals(daoId: string, afterCursor?: string, limit?: number) {
    return await fetchAllTallyProposals(daoId, afterCursor, limit);
  }
}
