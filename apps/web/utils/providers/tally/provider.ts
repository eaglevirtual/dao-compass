import { fetchAllTallyDAOs } from ".";
import { DAO, DAOProvider } from "../common/daoProvider";

export class TallyProvider implements DAOProvider {
  async fetchAllDAOs(): Promise<DAO[]> {
    const tallyDAOs = await fetchAllTallyDAOs();
    const daos: DAO[] = tallyDAOs.map((tallyDAO) => ({
      externalId: tallyDAO.id,
      slug: tallyDAO.slug,
      name: tallyDAO.name,
      proposalsCount: tallyDAO.proposalsCount,
      logo: tallyDAO.icon,
      platform: "TALLY",
      metadata: {
        chainIds: tallyDAO.chainIds,
        governorIds: tallyDAO.governorIds,
      },
    }));
    return daos;
  }
}
