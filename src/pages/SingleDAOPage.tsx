import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Moon,
  Sun,
  TriangleAlert
} from "lucide-react"
import React, { useState } from "react"
import { Link, useParams } from "@tanstack/react-router";
import { Badge } from "~components/primitives/Badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "~components/primitives/Breadcrumb"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "~components/primitives/TabsList"
import { ProfileDropdown } from "~components/ProfileDropdown"
import { SettingsDropdown } from "~components/SettingsDropdown"
import { useTheme } from "~context/ThemeContext"

const Header = () => {
  const { isDarkMode, toggleDarkMode } = useTheme()

  return (
    <header className="flex items-center justify-between">
      {/* <div className="flex">
        <h1 className="text-black dark:text-white text-lg font-bold uppercase">
          Nouns DAO&nbsp;{">"}&nbsp;
        </h1>
        <h1 className="text-black dark:text-white text-lg font-bold uppercase">
          #100
        </h1>
      </div> */}

      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/components">Nouns DAO</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>#100</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center">
        <button className="ml-auto p-2" onClick={toggleDarkMode}>
          {isDarkMode ? <Sun color="white" /> : <Moon color="black" />}
        </button>
        <button className="ml-auto p-2">
          <SettingsDropdown />
        </button>
        <ProfileDropdown />
      </div>
    </header>
  )
}

const mockData = `
  Jokester began sneaking into the castle in the middle of the night and leaving jokes all over the place: under the king's pillow, in his soup, even in the royal toilet. The king was furious, but he couldn't seem to stop Jokester. And then, one day, the people of the kingdom discovered that the jokes left by Jokester were so funny that they couldn't help but laugh. And once they started laughing, they couldn't stop.
`

const CollapsibleDescription = () => {
  const [showAll, setShowAll] = useState(false)
  const toggleShowAll = () => setShowAll(!showAll)

  const displayedData = showAll ? mockData : `${mockData.slice(0, 300)}...`

  return (
    <div className="w-full max-w-4xl pt-4 bg-white dark:bg-black text-sm">
      {displayedData}
      <div className="flex justify-center mt-2">
        <button
          onClick={toggleShowAll}
          className="text-blue dark:text-white py-2 px-6 transition">
          <div className="flex">
            <span className="text-gray-500">
              {showAll ? "Show Less" : "Show All"}
            </span>
            {showAll ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </div>
        </button>
      </div>
    </div>
  )
}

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
  )
}

export const CircleNumber = ({ number }) => {
  return (
    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-black border-2 border-[#8B5E34] text-white text-sm">
      {number}
    </div>
  )
}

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
  )
}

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
  )
}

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
  )
}

const AnalysisTabContent = () => {
  return (
    <>
      <OverallRisk />
      <AddressScreening />
      <AnomalousParameters />
    </>
  )
}

const DAOPage = () => {
  const { id } = useParams({ from: "/app/proposals/$id" })
  console.log({id})
  return (
    <div className="font-montserrat  px-4 py-2 flex flex-col dark:bg-black bg-white">
      <Header />
      {/* <hr className="border-gray-300 my-4" /> */}
      <div className="flex flex-col my-4">
        <h3 className="text-black dark:text-white text-xl font-semibold">
          Make Nouns visible from space
        </h3>
        <Badge className="my-2">In Progress</Badge>
      </div>

      <Tabs defaultValue="overview" className="w-[400px]">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
          <TabsTrigger value="actions">Actions</TabsTrigger>
          <TabsTrigger value="description">Description</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <OverviewTabContent />
        </TabsContent>
        <TabsContent value="analysis">
          <AnalysisTabContent />
        </TabsContent>
        <TabsContent value="actions">Actions content here</TabsContent>
        <TabsContent value="description">
          <CollapsibleDescription />
        </TabsContent>
      </Tabs>
      <Link to="/about" className="text-sm text-blue-600 hover:underline">
        Check out who's building this
      </Link>
    </div>
  )
}

export default DAOPage
