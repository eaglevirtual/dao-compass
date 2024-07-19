import { queryOptions, useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useState } from "react";
import Header from "src/components/header.jsx";
// TODO: Until https://github.com/PlasmoHQ/plasmo/issues/774 is resolved - https://unpkg.com/react-markdown@8.0.7/react-markdown.min.js
import ReactMarkdown from "../react-markdown.min.js";

import { Badge } from "src/components/primitives/badge.jsx";
import { Skeleton } from "src/components/primitives/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "src/components/primitives/tabs-list.jsx";
import { BASE_URL } from "src/lib/queryClient";
import type { IProposal, IProposalAnalysis } from "./proposals.jsx";

const ProposalHeader = ({ daoId }: { daoId: string }) => {
  const breadcrumbItems = [
    { label: "Home", link: "/app" },
    { label: "Nouns DAO", link: `/app/daos/${daoId}/proposals` },
    { label: "#100" },
  ];
  return <Header breadcrumbItems={breadcrumbItems} />;
};

const CollapsibleDescription = ({ description }: { description: string }) => {
  if (!description) {
    return null;
  }
  const [showAll, setShowAll] = useState(false);
  const toggleShowAll = () => setShowAll(!showAll);

  const descriptionMd = showAll
    ? description
    : `${description?.slice(0, 300)}...`;

  return (
    <div className="w-full max-w-4xl pt-4 bg-white dark:bg-black text-sm">
      {
        <ReactMarkdown
          className="prose text-base"
          components={{
            img: ({ node, ...props }) => (
              // biome-ignore lint/a11y/useAltText: <explanation>
              <img
                {...props}
                style={{ marginTop: "1rem", marginBottom: "1rem" }}
              />
            ),
          }}
        >
          {descriptionMd}
        </ReactMarkdown>
      }
      <div className="flex justify-center mt-2">
        <button
          type="button"
          onClick={toggleShowAll}
          className="text-blue dark:text-white py-2 px-6 transition"
        >
          <div className="flex">
            <span className="text-gray-500">
              {showAll ? "Show Less" : "Show All"}
            </span>
            {showAll ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </div>
        </button>
      </div>
    </div>
  );
};

const OverviewTabContent = () => {
  return (
    <ul className="list-disc pl-4 pt-2 text-sm">
      <li className="mb-2">
        Lorem Ipsum is simply dummy text of the printing and typesetting
        industry.
      </li>
      <li className="mb-2">
        Lorem Ipsum is simply dummy text of the printing and typesetting
        industry.
      </li>
      <li className="mb-2">
        Lorem Ipsum is simply dummy text of the printing and typesetting
        industry.
      </li>
      <li className="mb-2">
        Lorem Ipsum is simply dummy text of the printing and typesetting
        industry.
      </li>
    </ul>
  );
};

export const CircleNumber = ({ number }) => {
  return (
    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-black border-2 border-[#8B5E34] text-white text-sm">
      {number}
    </div>
  );
};

const OverallRisk = () => {
  return (
    <div className="mb-3">
      <div className="flex items-center space-x-4 rounded-md p-4 dark:bg-gray-700 bg-gray-300 dark:text-gray-200 text-gray-900">
        <div className="flex justify-between w-full">
          <div className="flex items-center">
            <p className="text-sm leading-none font-semibold">Overall Risk</p>
            <ArrowRight size={18} />
          </div>
          <div>
            <CircleNumber number={6} />
          </div>
        </div>
      </div>
    </div>
  );
};

const AddressScreening = () => {
  return (
    <div className="mb-3">
      <div className="flex flex-col items-center rounded-md p-4 dark:bg-gray-700 bg-gray-300 dark:text-gray-200 text-gray-900">
        <div className="flex justify-between w-full mb-2">
          <div className="flex items-center">
            <p className="text-sm leading-none font-semibold">
              Address Screening
            </p>
            <ArrowRight size={18} />
          </div>
        </div>

        <div className="flex flex-col w-full mb-2">
          <div className="w-full flex">
            <p className="text-sm font-medium align-left mr-2">Scam Alert</p>
            <TriangleAlert size={18} color="red" />
          </div>
          <div className="w-full flex">
            <p className="text-sm font-medium align-left mr-2">
              Proposer Address 0x......12
            </p>
          </div>
        </div>

        <div className="flex flex-col w-full mb-2">
          <div className="w-full flex">
            <p className="text-sm font-medium align-left mr-2">
              Sanction Check
            </p>
            <TriangleAlert size={18} color="red" />
          </div>
          <div className="w-full flex">
            <p className="text-sm font-medium align-left mr-2">
              Address 0x......12 from proposal actions
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const AnomalousParameters = () => {
  return (
    <div className="mb-3">
      <div className="flex flex-col items-center rounded-md p-4 dark:bg-gray-700 bg-gray-300 dark:text-gray-200 text-gray-900">
        <div className="flex justify-between w-full mb-2">
          <div className="flex items-center">
            <p className="text-sm leading-none font-semibold">
              Anomalous Parameters
            </p>
            <ArrowRight size={18} />
          </div>
        </div>

        <div className="flex flex-col w-full mb-2">
          <p className="text-sm font-medium align-left mr-2">
            Function: transfer(to, amount)
          </p>
          <p className="text-sm font-medium align-left mr-2">Value: 10,000</p>
        </div>
      </div>
    </div>
  );
};

const AnalysisTabContent = ({
  analysis,
  isLoading,
}: { analysis: IProposalAnalysis; isLoading: boolean }) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    );
  }
  console.log({ analysis });
  return (
    <>
      <OverallRisk />
      <AddressScreening />
      <AnomalousParameters />
    </>
  );
};

const fetchProposal = async (id: string) => {
  const proposal = await fetch(`${BASE_URL}/api/proposals/${id}`).then((res) =>
    res.json(),
  );
  console.log({ proposal });
  return proposal;
};

const fetchProposalAnalysis = async (id: string) => {
  const analysis = await fetch(`${BASE_URL}/api/analysis/${id}`).then((res) =>
    res.json(),
  );
  console.log({ analysis });
  return {
    scams: analysis?.scams,
    warnings: analysis?.warnings,
    outliers: analysis?.outliers,
  };
};

const proposalQueryOptions = (id: string) =>
  queryOptions<IProposal>({
    queryKey: ["proposals", id],
    queryFn: () => fetchProposal(id),
    refetchOnMount: true,
    staleTime: 1000 * 60,
  });

const proposalAnalysisOptions = (id: string) =>
  queryOptions<IProposalAnalysis>({
    queryKey: ["proposals", id, "analysis"],
    queryFn: () => fetchProposalAnalysis(id),
    refetchOnMount: false, // Ensure it doesn't refetch automatically on mount
    staleTime: 1000 * 60,
  });

const ActionsTabContent = ({ actions }) => {
  return (
    <div className="space-y-4">
      {actions.map((action, index) => (
        <div key={action.id} className="border p-4 rounded-md">
          <h4 className="text-lg font-semibold">Function {index + 1}:</h4>
          <p>
            <strong>Signature:</strong> {action.functionCall?.functionSignature}
          </p>
          <p>
            <strong>Calldata:</strong>
          </p>
          <ul className="pl-4">
            {action.functionCall?.arguments.map((arg) => (
              <li key={arg.id}>
                <strong>{arg.index}:</strong> {arg.value}
              </li>
            ))}
          </ul>
          <p>
            <strong>Target:</strong> {action.target}
          </p>
          <p>
            <strong>Value:</strong> {action.value}
          </p>
        </div>
      ))}
    </div>
  );
};

const DAOPage = () => {
  const { id } = useParams({ from: "/app/proposals/$id" });
  const [isAnalysisTabClicked, setIsAnalysisTabClicked] = useState(false);
  const {
    data: proposal,
    refetch,
    isFetched,
  } = useQuery(proposalQueryOptions(id));
  const {
    data: analysis,
    refetch: refetchAnalysis,
    isFetching: isAnalysisFetching,
    isFetched: isAnalysisFetched,
  } = useQuery({ ...proposalAnalysisOptions(id), enabled: false });

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    if (isAnalysisTabClicked) {
      refetchAnalysis();
    }
  }, [isAnalysisTabClicked, id]);

  console.log({ id, proposal });
  const isActive = isFetched ? new Date(proposal.endsAt) > new Date() : false;

  return (
    <div className="font-montserrat  px-4 py-2 flex flex-col dark:bg-black bg-white">
      <ProposalHeader daoId={proposal?.daoId} />
      <div className="flex flex-col my-4">
        <h3 className="text-black dark:text-white text-xl font-semibold">
          Make Nouns visible from space
        </h3>
        {isFetched ? (
          isActive ? (
            <Badge className="my-2">In Progress</Badge>
          ) : (
            <Badge className="my-2">Ended</Badge>
          )
        ) : null}
      </div>

      <Tabs defaultValue="overview" className="w-[400px]">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger
            value="analysis"
            onClick={() => setIsAnalysisTabClicked(true)}
          >
            Analysis
          </TabsTrigger>
          <TabsTrigger value="actions">Actions</TabsTrigger>
          <TabsTrigger value="description">Description</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <OverviewTabContent />
        </TabsContent>
        <TabsContent value="analysis">
          <AnalysisTabContent
            analysis={analysis}
            isLoading={isAnalysisFetching}
          />
        </TabsContent>
        <TabsContent value="actions">
          <ActionsTabContent actions={proposal?.actions || []} />
        </TabsContent>
        <TabsContent value="description">
          <CollapsibleDescription description={proposal?.description} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DAOPage;
