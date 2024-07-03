import { Moon, Sun } from "lucide-react"

import { SettingsDropdown } from "~components/SettingsDropdown"
import { ThemeProvider, useTheme } from "~context/ThemeContext"

import "~style.css"

import { ProfileDropdown } from "~components/ProfileDropdown"

const Header = () => {
  const { isDarkMode, toggleDarkMode } = useTheme()

  return (
    <div className="flex items-center justify-between">
      <h1 className="text-black dark:text-white text-lg font-bold uppercase">
        Nouns DAO
      </h1>
      <div className="flex items-center">
        <button className="ml-auto p-2" onClick={toggleDarkMode}>
          {isDarkMode ? <Sun color="white" /> : <Moon color="black" />}
        </button>
        <button className="ml-auto p-2">
          <SettingsDropdown />
        </button>
        <ProfileDropdown />
      </div>
    </div>
  )
}

const IndexPopup = () => {
  return (
    <ThemeProvider>
      <div className="font-montserrat w-[27rem] h-[60rem] px-4 py-2 flex flex-col dark:bg-black bg-white">
        <div className="flex flex-col">
          <Header />
        </div>
        {/* <hr className="border-gray-300 my-4" /> */}
        {/* <div
          className="text-center py-4 flex items-center justify-center cursor-pointer"
          onClick={() => {
            chrome.tabs?.create({ active: true, url: 'https://daocompass.com' })
          }}>
          Go to Knowledge Base
          <button className="ml-2">
            <CircleArrowOutUpRight />
          </button>
        </div> */}
      </div>
    </ThemeProvider>
  )
}

export default IndexPopup
