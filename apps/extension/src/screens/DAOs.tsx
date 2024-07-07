import { useNavigate } from "@tanstack/react-router"
import { Clock, Star } from "lucide-react"
import React from "react"

import Header from "src/components/Header"
import {
  Avatar,
  AvatarFallback,
  AvatarImage
} from "src/components/primitives/Avatar"
import { useTheme } from "src/context/ThemeContext"

import { CircleNumber } from "./SingleDAO"

const DAOsHeader = () => {
  const breadcrumbItems = [{ label: "Home" }]
  return <Header breadcrumbItems={breadcrumbItems} />
}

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
  const navigate = useNavigate()
  const isFavorite = false
  return (
    <div
      className="mb-3 cursor-pointer"
      onClick={() => navigate({ to: "/app/proposals" })}>
      <div className="flex items-center space-x-4 rounded-md p-4 dark:bg-gray-700 bg-gray-300 dark:text-gray-200 text-gray-900">
        <div className="flex w-full gap-4">
          <Avatar>
            <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
          <div className="flex flex-col flex-1">
            <div className="flex justify-between">
              <h3 className="text-base leading-none font-semibold line-clamp-2 leading-relaxed">
                Nouns DAO
              </h3>
              <CardTag
                text="2 Ending"
                icon={<Clock size={16} />}
                bgColor="bg-redWarning/20"
                textColor="text-redWarning"
              />
            </div>
            <div className="flex justify-between align-center">
              <p className="text-sm leading-none font-medium line-clamp-3 leading-relaxed text-gray-700 dark:text-gray-400">
                description of proposal.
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
  )
}

const DAOsPage = () => {
  return (
    <div className="font-montserrat  px-4 py-2 flex flex-col dark:bg-black bg-white">
      <DAOsHeader />
      <div className="flex flex-col my-4">
        <h3 className="text-black dark:text-white text-xl font-semibold">
          Select a DAO to explore
        </h3>
      </div>

      <h4 className="text-black dark:text-white text-lg font-semibold mb-2">
        Starred
      </h4>
      <Proposal />
    </div>
  )
}

export default DAOsPage
