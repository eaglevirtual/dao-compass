import {
  Moon,
  Sun,
} from "lucide-react"
import React from "react"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "~components/primitives/Breadcrumb"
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
            <BreadcrumbPage>Nouns DAO</BreadcrumbPage>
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

const CircleNumber = ({ number }) => {
  return (
    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-black border-2 border-[#8B5E34] text-white text-sm">
      {number}
    </div>
  )
}

const Proposal = () => {
  return (
    <div className="mb-3 cursor-pointer">
      <div className="flex items-center space-x-4 rounded-md p-4 dark:bg-gray-700 bg-gray-300 dark:text-gray-200 text-gray-900">
        <div className="flex justify-between w-full">
          <div className="flex flex-col">
            <h3 className="text-white text-base font-semibold bg-purple-500 rounded-full px-2 py-1 mb-2 w-min">
              #100
            </h3>
            <h3 className="text-base leading-none font-semibold mb-4 line-clamp-2">
              {mockData}
            </h3>
            <p className="text-sm leading-none font-medium line-clamp-3">
              description of proposal. description of proposal description of
              proposal description of proposal description of proposal
              description of proposal...
            </p>
          </div>
          <div className="">
            <CircleNumber number={6} />
          </div>
        </div>
      </div>
    </div>
  )
}

const AppRootPage = () => {
  return (
    <div className="font-montserrat  px-4 py-2 flex flex-col dark:bg-black bg-white">
      <Header />
      {/* <hr className="border-gray-300 my-4" /> */}
      <div className="flex flex-col my-4">
        <h3 className="text-black dark:text-white text-xl font-semibold">
          Select a proposal to explore
        </h3>
      </div>

      <Proposal />
    </div>
  )
}

export default AppRootPage
