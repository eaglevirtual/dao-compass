import { Clock, Moon, Star, Sun } from "lucide-react"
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

type BadgeProps = {
  text: string
  icon?: React.ReactNode
  bgColor: string
  textColor: string
  children?: React.ReactNode
}

const CardTag = ({ text, icon, bgColor, textColor, children }: BadgeProps) => {
  return (
    <div
      className={`${textColor} text-sm font-semibold ${bgColor} rounded-full px-2 py-1 mb-2 w-min whitespace-nowrap`}>
      <div className="flex items-center">
        {icon && icon}
        {icon && <span className="ml-2">{text}</span>}
        {!icon && <span>{text}</span>}
        {children}
      </div>
    </div>
  )
}

const Proposal = () => {
  const { isDarkMode } = useTheme()
  const isFavorite = false
  return (
    <div className="mb-3 cursor-pointer">
      <div className="flex items-center space-x-4 rounded-md p-4 dark:bg-gray-700 bg-gray-300 dark:text-gray-200 text-gray-900">
        <div className="flex justify-between w-full">
          <div className="flex flex-col">
            <div className="flex justify-between">
              <CardTag
                text="#100"
                bgColor="bg-purple-500"
                textColor="text-white"
              />
              <div className="flex gap-2">
                <CardTag
                  text="Ending Soon"
                  icon={<Clock size={16} />}
                  bgColor="bg-redWarning/20"
                  textColor="text-redWarning"
                />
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
              {mockData}
            </h3>
            <p className="text-sm leading-none font-medium line-clamp-3 leading-relaxed">
              description of proposal. description of proposal description of
              proposal description of proposal description of proposal
              description of proposal...
            </p>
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

      <h4 className="text-black dark:text-white text-lg font-semibold mb-2">
        Favorites
      </h4>
      <Proposal />
    </div>
  )
}

export default AppRootPage
