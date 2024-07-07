import type { User as UserType } from "@supabase/supabase-js"
import { Navigate } from "@tanstack/react-router"
import React from "react"

import { useStorage } from "@plasmohq/storage/hook"

import UnauthenticatedHome from "./UnauthenticatedHome"

const Home = () => {
  const [user] = useStorage<UserType>("user")

  if (!user) return <UnauthenticatedHome />

  // return <Navigate to="/app/proposals/$id" params={{ id: "132" }} />
  return <Navigate to="/app" />
}

export default Home
