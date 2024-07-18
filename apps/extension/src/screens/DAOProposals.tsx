import { queryOptions, useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Clock, Star } from "lucide-react";
import type React from "react";
import { useMemo } from "react";
// TODO: Until https://github.com/PlasmoHQ/plasmo/issues/774 is resolved - https://unpkg.com/react-markdown@8.0.7/react-markdown.min.js
import ReactMarkdown from "../react-markdown.min.js";

import Header from "src/components/Header";
import { useTheme } from "src/context/ThemeContext";
import { BASE_URL } from "src/lib/queryClient";

const DaoProposalsHeader = () => {
  const breadcrumbItems = [
    { label: "Home", link: "/app" },
    { label: "Nouns DAO" },
  ];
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

const Proposal = ({ proposal }: { proposal: IProposal }) => {
  const { isDarkMode } = useTheme();
  const navigate = useNavigate();

  const isFavorite = false;

  const handleNavigation = () => {
    navigate({
      to: "/app/proposals/$id",
      params: { id: proposal?.id },
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault(); // Prevent the default action to avoid scrolling
      handleNavigation();
    }
  };

  const isActive = new Date(proposal.endsAt) > new Date();

  const compactDescription = useMemo(() => {
    const description = proposal?.description;
    if (!description) {
      return "";
    }

    // Extract image URL if it exists
    const imageMatch = description.match(/!\[.*\]\((.*)\)/);
    const imageUrl = imageMatch ? imageMatch[1] : null;

    const splits = description.split("\n\n");
    let compactText = splits.slice(0, 1)?.join("\n");

    // if the first paragraph is less than 10 characters, use the second paragraph
    if (compactText.length < 10 && splits.length > 1) {
      compactText = splits.slice(1, 2)?.join("\n");
    }

    // Remove the image markdown from the compactText if it exists - else it might duplicate the image
    if (imageUrl) {
      compactText = compactText.replace(/!\[.*\]\(.*\)/, "").trim();
      return `![Image](${imageUrl})\n\n${compactText}`;
    }

    return compactText;
  }, [proposal?.description]);

  return (
    <div
      className="mb-3 cursor-pointer"
      onClick={handleNavigation}
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center space-x-4 rounded-md p-4 dark:bg-gray-700 bg-gray-300 dark:text-gray-200 text-gray-900">
        <div className="flex justify-between w-full">
          <div className="flex flex-col break-all">
            <div className="flex justify-between">
              <CardTag
                text="#100"
                bgColor="bg-purple-500"
                textColor="text-white"
              />
              <div className="flex gap-2 bg-r">
                {isActive ? (
                  <CardTag
                    text="Ending Soon"
                    icon={<Clock size={16} />}
                    bgColor="bg-greenTag/60"
                    textColor="text-green"
                  />
                ) : (
                  <CardTag
                    text="Ended"
                    icon={<Clock size={16} />}
                    bgColor="bg-red-500"
                    textColor="text-green"
                  />
                )}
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
                  className="mt-1"
                />
              </div>
            </div>

            <h3 className="text-base leading-none font-semibold mb-4 line-clamp-2 leading-relaxed">
              <ReactMarkdown className="prose">{proposal?.title}</ReactMarkdown>
            </h3>
            <p className="text-sm leading-none font-medium line-clamp-3 leading-relaxed">
              <ReactMarkdown
                className="prose text-base"
                components={{
                  img: ({ node, ...props }) => (
                    // biome-ignore lint/a11y/useAltText: <explanation>
                    <img {...props} style={{ marginBottom: "1rem" }} />
                  ),
                }}
              >
                {compactDescription}
              </ReactMarkdown>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const fetchProposals = async (daoId: string) => {
  const proposals = await fetch(`${BASE_URL}/api/daos/${daoId}/proposals`).then(
    (res) => res.json(),
  );
  return proposals;
};

export interface IProposal {
  id: string;
  daoId: string;
  externalId: string;
  title: string;
  description: string;
  endsAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface IProposalAnalysis {
  scams: string[];
  warnings: string[];
  outliers: string[];
}

const proposalsQueryOptions = (daoId: string) =>
  queryOptions<IProposal[]>({
    queryKey: ["proposals", daoId],
    queryFn: () => fetchProposals(daoId),
    refetchOnMount: true,
    staleTime: 1000 * 60,
  });

const AppRootPage = () => {
  const { daoId } = useParams({ from: "/app/daos/$daoId/proposals" });
  const { data: proposals, refetch } = useQuery(proposalsQueryOptions(daoId));

  return (
    <div className="font-montserrat  px-4 py-2 flex flex-col dark:bg-black bg-white">
      <DaoProposalsHeader />
      {/* <hr className="border-gray-300 my-4" /> */}
      <div className="flex flex-col my-4">
        <h3 className="text-black dark:text-white text-xl font-semibold">
          Select a proposal to explore
        </h3>
      </div>

      <h4 className="text-black dark:text-white text-lg font-semibold mb-2">
        Favorites
      </h4>
      {proposals?.length
        ? proposals.map((proposal) => (
            <Proposal proposal={proposal} key={proposal.id} />
          ))
        : null}
    </div>
  );
};

export default AppRootPage;
