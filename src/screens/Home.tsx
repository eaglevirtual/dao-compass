import { Navigate } from "@tanstack/react-router"
import React from "react"

const Home = () => {
  // if (!isAuthenticated) return <UnauthenticatedHome />;

  // return <Navigate to="/app/proposals/$id" params={{ id: "132" }} />
  return <Navigate to="/app/settings/onboard" />
}

export default Home
