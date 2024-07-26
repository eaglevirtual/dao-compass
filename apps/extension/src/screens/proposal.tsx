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

import { Badge } from "src/components/primitives/badge";
import { Label } from "src/components/primitives/label";
import { Skeleton } from "src/components/primitives/skeleton";
import { Switch } from "src/components/primitives/switch.jsx";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "src/components/primitives/tabs-list.jsx";
import { supabase } from "src/core/supabase.js";
import { BASE_URL } from "src/lib/queryClient";
import type { IProposal, IProposalAnalysis } from "./proposals.jsx";

const ProposalHeader = ({
  proposalId,
  daoId,
}: { proposalId: string; daoId: string }) => {
  const truncateId = (id: string) => {
    if (id?.length > 4) {
      return `${id?.slice(0, 2)}..${id?.slice(-2)}`;
    }
    return id;
  };

  const breadcrumbItems = [
    { label: "Home", link: "/app" },
    { label: "Nouns DAO", link: `/app/daos/${daoId}/proposals` },
    { label: proposalId ? `#${truncateId(proposalId)}` : null },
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

const securityOverviewLabelsMap = {
  cyberCrime: "Cyber Crime",
  moneyLaundering: "Money Laundering",
  financialCrime: "Financial Crime",
  darkwebTransactions: "Dark Web Transactions",
  phishingActivities: "Phishing Activities",
  fakeKyc: "Fake KYC",
  blacklist: "Blacklist Doubt",
  stealingAttack: "Stealing Attack",
  blackmailActivities: "Blackmail Activities",
  sanctioned: "Sanctioned",
  maliciousMiningActivities: "Malicious Mining Activities",
  honeypot: "Honeypot Related Address",
};

const metamorphicLabelsMap = {
  isCodeHashChanged: "Code Hash Changed",
  hasMetamorphicCode: "Metamorphic Code",
  isContainsSelfdestruct: "Contains Selfdestruct",
  isContainsDelegateCall: "Contains Delegate Call",
  isDeployerByContract: "Deployer By Contract",
  isContainsCreate2: "Contains CREATE2",
};

const detailsLabelsMap = {
  isContract: "Contract Address",
  isVerified: "Verified",
  isProxy: "Proxy",
  isNftContract: "NFT Contract",
  nftRiskAnalysis: {
    creator: "Creator Scam Profile",
    maliciousNftContract: "Malicious NFT Contract",
    nftOpenSource: "NFT Open Source",
    nftProxy: "NFT Proxy",
    nftVerified: "NFT Verified",
    selfDestruct: "Self Destruct",
  },
};

const AnalysisTabContent = ({
  analysis,
  isLoading,
}: { analysis: IProposalAnalysis; isLoading: boolean }) => {
  const [extendedAnalysis, setExtendedAnalysis] = useState(false);
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-full bg-slate-400" />
        <Skeleton className="h-12 w-full bg-slate-400" />
        <Skeleton className="h-8 w-full bg-slate-400" />
      </div>
    );
  }

  if (!analysis) {
    return <p className="text-gray-500">No analysis data available.</p>;
  }

  const filterRiskDetails = (details, filterType = false) => {
    if (!details) {
      return {};
    }
    return Object.entries(details).reduce((acc, [key, value]) => {
      if (
        value &&
        value !== false &&
        value !== "N/A" &&
        key !== "address" &&
        key !== "isContract" &&
        key !== "addressSecurityOverview" &&
        key !== "metamorphicAnalysis"
      ) {
        if (filterType) {
          if (key !== "type") {
            acc[key] = value;
          }
        } else {
          acc[key] = value;
        }
      }
      return acc;
    }, {});
  };

  const renderNestedDetails = (details, labelMap) => (
    <ul className="list-disc pl-4 text-sm">
      {Object.entries(details).map(([key, value]) => {
        const label = labelMap[key] || key.replace(/([A-Z])/g, " $1");
        return (
          <li key={key}>
            <strong>{label}:</strong>{" "}
            {typeof value === "object" && value !== null
              ? renderNestedDetails(value, labelMap[key] || {})
              : value.toString()}
          </li>
        );
      })}
    </ul>
  );

  const renderDetails = (details) => {
    const filteredDetails = filterRiskDetails(details);
    if (!filteredDetails || Object.keys(filteredDetails)?.length === 0) {
      return null;
    }
    return (
      <div className="mt-2">
        <strong>Details Overview:</strong>
        {renderNestedDetails(filteredDetails, detailsLabelsMap)}
      </div>
    );
  };

  const renderSecurityOverview = (overview) => {
    const filteredOverview = filterRiskDetails(overview);
    if (!filteredOverview || Object.keys(filteredOverview)?.length === 0) {
      return null;
    }
    return (
      <div className="mt-2">
        <strong>Address Security Overview:</strong>
        <ul className="list-disc pl-4 text-sm">
          {Object.entries(filteredOverview).map(([key, value]) => (
            <li key={key}>
              <strong>{securityOverviewLabelsMap[key]}:</strong>{" "}
              {value.toString()}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  const renderMetamorphicAnalysis = (analysis) => {
    const filteredAnalysis = filterRiskDetails(analysis);
    if (!filteredAnalysis || Object.keys(filteredAnalysis).length === 0)
      return null;
    return (
      <div className="mt-2">
        <strong>Metamorphic Analysis:</strong>
        <ul className="list-disc pl-4 text-sm">
          {Object.entries(filteredAnalysis).map(([key, value]) => (
            <li key={key}>
              <strong>{metamorphicLabelsMap[key]}:</strong> {value.toString()}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  const renderSection = (title, data, icon) => (
    <div className="mb-4 p-4 border rounded-md">
      {data?.length > 0 ? (
        <>
          <div className="flex items-center mb-2">
            {icon}
            <h4 className="text-lg font-semibold ml-2">{title}</h4>
          </div>
          <ul className="space-y-2">
            {data.map((item) => {
              const itemDetails = item.details
                ? JSON.parse(item.details as string)
                : null;

              const hasSignificantDetails =
                item.resultType === "CRITICAL"
                  ? itemDetails &&
                    (itemDetails.type === "Proposer" ||
                      itemDetails.type === "Calldata") &&
                    ((itemDetails.addressSecurityOverview &&
                      Object.values(itemDetails.addressSecurityOverview).some(
                        (value) => value === true,
                      )) ||
                      (itemDetails.metamorphicAnalysis &&
                        Object.values(itemDetails.metamorphicAnalysis).some(
                          (value) => value === true,
                        )))
                  : item.resultType === "WARNING"
                    ? itemDetails &&
                      (itemDetails.metamorphicAnalysis ||
                        itemDetails.addressSecurityOverview)
                    : // biome-ignore lint/complexity/noUselessTernary: <explanation>
                      item.resultType === "INSUFFICIENT_HISTORY"
                      ? true
                      : true;

              if (!extendedAnalysis && !hasSignificantDetails) {
                return null;
              }

              return (
                <li key={item?.id} className="p-2 border-b">
                  {item.address && (
                    <p>
                      <strong>Address:</strong> {item.address}
                    </p>
                  )}
                  {item.functionSignature && (
                    <p>
                      <strong>Function Signature:</strong>{" "}
                      {item.functionSignature}
                    </p>
                  )}
                  {item.resultType !== "INSUFFICIENT_HISTORY" &&
                    item.argumentIndex !== null && (
                      <p>
                        <strong>Argument Index:</strong> {item.argumentIndex}
                      </p>
                    )}
                  {item.arguments && item.arguments.length > 0 && (
                    <p>
                      <strong>Arguments:</strong> {item.arguments.join(", ")}
                    </p>
                  )}

                  {itemDetails && (
                    <div>
                      {itemDetails.addressSecurityOverview &&
                        renderSecurityOverview(
                          itemDetails.addressSecurityOverview,
                        )}
                      {itemDetails.metamorphicAnalysis &&
                        renderMetamorphicAnalysis(
                          itemDetails.metamorphicAnalysis,
                        )}
                      {renderDetails(itemDetails)}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="text-gray-500">
          No significant {title.toLowerCase()} found.
        </p>
      )}
    </div>
  );

  return (
    <>
      <div className="flex items-center space-x-2 mb-2">
        <Switch
          id="detailed-mode"
          checked={extendedAnalysis}
          onCheckedChange={(checked) => setExtendedAnalysis(checked)}
        />
        <Label htmlFor="detailed-mode">Detailed Mode</Label>
      </div>
      {renderSection(
        "Critical",
        analysis.criticals,
        <TriangleAlert size={18} color="red" />,
      )}
      {renderSection(
        "Warning",
        analysis.warnings,
        <ChevronDown size={18} color="yellow" />,
      )}
      {renderSection(
        "Outliers",
        analysis.outliers,
        <ChevronUp size={18} color="blue" />,
      )}
      {renderSection(
        "Addresses with Insufficient Transaction History",
        analysis.insufficientTxHistoryAddresses,
        <ChevronUp size={18} color="gray" />,
      )}
    </>
  );
};

// also for scams dont show the address Security Overview if there are no issues, same as metamorphic Analysis:

const fetchProposal = async (id: string, accessToken) => {
  if (!accessToken) {
    return null;
  }
  const proposal = await fetch(`${BASE_URL}/api/proposals/${id}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  }).then((res) => res.json());

  return proposal;
};

const fetchProposalAnalysis = async (id: string, accessToken) => {
  const analysis = await fetch(`${BASE_URL}/api/analysis/${id}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  }).then((res) => res.json());

  return {
    criticals: analysis?.criticals,
    warnings: analysis?.warnings,
    outliers: analysis?.outliers,
    insufficientTxHistoryAddresses: analysis?.insufficientTxHistoryAddresses,
  };
};

const proposalQueryOptions = (id: string, accessToken) =>
  queryOptions<IProposal>({
    queryKey: ["proposals", id],
    queryFn: () => fetchProposal(id, accessToken),
    refetchOnMount: true,
    staleTime: 1000 * 60,
    enabled: !!accessToken,
  });

const proposalAnalysisOptions = (id: string, accessToken) =>
  queryOptions<IProposalAnalysis>({
    queryKey: ["proposals", id, "analysis"],
    queryFn: () => fetchProposalAnalysis(id, accessToken),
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

const ProposalPage = () => {
  const { id } = useParams({ from: "/app/proposals/$id" });
  const [accessToken, setAccessToken] = useState<string>();
  const [isAnalysisTabClicked, setIsAnalysisTabClicked] = useState(false);
  const {
    data: proposal,
    refetch,
    isFetched,
  } = useQuery(proposalQueryOptions(id, accessToken));
  const {
    data: analysis,
    refetch: refetchAnalysis,
    isFetching: isAnalysisFetching,
    isFetched: isAnalysisFetched,
  } = useQuery({ ...proposalAnalysisOptions(id, accessToken), enabled: false });

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    if (isAnalysisTabClicked) {
      refetchAnalysis();
    }
  }, [isAnalysisTabClicked, id]);

  useEffect(() => {
    async function init() {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.error(error);
        return;
      }

      if (data) {
        setAccessToken(data.session?.access_token);
      }
    }

    init();
  }, []);

  if (!proposal) {
    return null;
  }

  const isActive = isFetched ? new Date(proposal?.endsAt) > new Date() : false;

  return (
    <div className="font-montserrat  px-4 py-2 flex flex-col dark:bg-black bg-white">
      <ProposalHeader daoId={proposal?.daoId} proposalId={proposal?.id} />
      <div className="flex flex-col my-4">
        <h3 className="text-black dark:text-white text-xl font-semibold">
          <ReactMarkdown className="prose">{proposal?.title}</ReactMarkdown>
        </h3>
        {isFetched ? (
          isActive ? (
            <Badge className="my-2">In Progress</Badge>
          ) : (
            <Badge className="my-2">Ended</Badge>
          )
        ) : null}
      </div>

      <Tabs defaultValue="description" className="w-[400px]">
        <TabsList>
          <TabsTrigger value="description">Description</TabsTrigger>
          <TabsTrigger
            value="analysis"
            onClick={() => setIsAnalysisTabClicked(true)}
          >
            Analysis
          </TabsTrigger>
          <TabsTrigger value="actions">Actions</TabsTrigger>
        </TabsList>
        <TabsContent value="description">
          <CollapsibleDescription description={proposal?.description} />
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
      </Tabs>
    </div>
  );
};

export default ProposalPage;
