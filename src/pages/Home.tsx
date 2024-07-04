import { Link } from "@tanstack/react-router"
import { ChevronDown, ChevronUp, Moon, Sun } from "lucide-react"
import React, { useState } from "react"

import { Badge } from "~components/primitives/Badge"
import { ProfileDropdown } from "~components/ProfileDropdown"
import { SettingsDropdown } from "~components/SettingsDropdown"
import { useTheme } from "~context/ThemeContext"

const Header = () => {
  const { isDarkMode, toggleDarkMode } = useTheme()

  return (
    <header className="flex items-center justify-between">
      <div className="flex">
        <h1 className="text-black dark:text-white text-lg font-bold uppercase">
          Nouns DAO&nbsp;{">"}&nbsp;
        </h1>
        <h1 className="text-black dark:text-white text-lg font-bold uppercase">
          #100
        </h1>
      </div>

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
    <div className="w-full max-w-4xl pt-4 bg-white dark:bg-black">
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

const HomePage = () => {
  return (
    <div className="font-montserrat w-[27rem] h-[60rem] px-4 py-2 flex flex-col dark:bg-black bg-white">
      <Header />
      <hr className="border-gray-300 my-4" />
      <div className="flex flex-col mt-4">
        <h3 className="text-black dark:text-white text-xl font-semibold">
          Make Nouns visible from space
        </h3>
        <Badge className="my-2">In Progress</Badge>
      </div>
      <CollapsibleDescription />
      <Link to="/about" className="text-sm text-blue-600 hover:underline">
        Check out who's building this
      </Link>
    </div>
  )
}

export default HomePage
