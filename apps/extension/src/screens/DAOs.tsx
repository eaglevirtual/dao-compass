import { queryOptions, useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Clock, Star } from "lucide-react";
import type React from "react";
import Header from "src/components/Header";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "src/components/primitives/Avatar";
import { useTheme } from "src/context/ThemeContext";
import { BASE_URL } from "src/lib/queryClient";

import type { IProposal } from "./DAOProposals";
import { CircleNumber } from "./SingleDAO";

interface Idao {
  id: string;
  externalId: string;
  slug: string;
  name: string;
  proposalsCount: number;
  hasActiveProposals: boolean;
  logo: string;
  platform: string;
  metadata: {
    chainIds: string[];
    governorIds: string[];
  };
  proposals: IProposal[];
}

const fetchDaOs = async () => {
  const daos = await fetch(`${BASE_URL}/api/daos`).then((res) => res.json());
  return daos;
};

export const daosQueryOptions = queryOptions<Idao[]>({
  queryKey: ["daos"],
  queryFn: () => fetchDaOs(),
  refetchOnMount: true,
  staleTime: 1000 * 60,
});

const DaosHeader = () => {
  const breadcrumbItems = [{ label: "Home" }];
  return <Header breadcrumbItems={breadcrumbItems} />;
};

type BadgeProps = {
  text: string;
  icon?: React.ReactNode;
  bgColor: string;
  textColor: string;
  children?: React.ReactNode;
};

const CardTag = ({ text, icon, bgColor, textColor, children }: BadgeProps) => {
  return (
    <div
      className={`${textColor} text-sm font-semibold ${bgColor} rounded-full px-2 py-1 mb-2 w-min whitespace-nowrap`}
    >
      <div className="flex items-center">
        {icon && icon}
        {icon && <span className="ml-2">{text}</span>}
        {!icon && <span>{text}</span>}
        {children}
      </div>
    </div>
  );
};

/**
 * Generate Initials for a dao using the name
 * @param {String} text Name of a DAO
 * @returns {String} Initials in Uppercase
 */
function generateInitials(text: string): string {
  let newText = text;
  if (newText.length === 2) {
    return newText.toUpperCase();
  }

  const splitText = newText.split(" ");
  if (splitText.length > 1) {
    newText = splitText[0][0] + splitText[1][0];
  } else {
    newText = splitText[0].substring(0, 2);
  }

  return newText.toUpperCase();
}

const Proposal = ({ dao }: { dao: Idao }) => {
  const { isDarkMode } = useTheme();
  const navigate = useNavigate();
  const isFavorite = false;

  const handleNavigation = () => {
    navigate({
      to: "/app/daos/$daoId/proposals",
      params: { daoId: dao.id },
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault(); // Prevent the default action to avoid scrolling
      handleNavigation();
    }
  };

  return (
    <div
      role="button"
      className="mb-3 cursor-pointer"
      onClick={handleNavigation}
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center space-x-4 rounded-md p-4 dark:bg-gray-700 bg-gray-300 dark:text-gray-200 text-gray-900">
        <div className="flex w-full gap-4">
          <Avatar>
            <AvatarImage src={dao.logo} alt={`${dao.name} logo`} />
            <AvatarFallback>{generateInitials(dao.name)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col flex-1 gap-2">
            <div className="flex justify-between min-h-8">
              <h3 className="text-base leading-none font-semibold line-clamp-2">
                {dao.name}
              </h3>
              {!dao.hasActiveProposals && (
                <CardTag
                  text="Proposals Open"
                  icon={<Clock size={16} />}
                  bgColor="bg-greenTag/60"
                  textColor="text-green"
                />
              )}
            </div>
            <div className="flex justify-between align-center">
              <p className="text-sm leading-none font-medium line-clamp-3 text-gray-700 dark:text-gray-400">
                {dao.proposalsCount} proposals
              </p>
              <div className="flex gap-2">
                <Star
                  size={20}
                  fill={
                    isFavorite
                      ? isDarkMode
                        ? "#FFD600"
                        : "#e6c100"
                      : "transparent"
                  }
                  color={
                    isFavorite
                      ? isDarkMode
                        ? "#FFD600"
                        : "#e6c100"
                      : isDarkMode
                        ? "white"
                        : "black"
                  }
                />
                <CircleNumber number={6} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DAOsPage = () => {
  const { data: daos, refetch } = useQuery(daosQueryOptions);
  console.log({ daos });

  return (
    <div className="font-montserrat  px-4 py-2 flex flex-col dark:bg-black bg-white">
      <DaosHeader />
      <div className="flex flex-col my-4">
        <h3 className="text-black dark:text-white text-xl font-semibold">
          Select a DAO to explore
        </h3>
      </div>
      {/* TODO: Add starred DAOs */}
      {/* <h4 className="text-black dark:text-white text-lg font-semibold mb-2">
        Starred
      </h4> */}
      {daos?.length
        ? daos.map((dao) => <Proposal dao={dao} key={dao.id} />)
        : null}
    </div>
  );
};

export default DAOsPage;
