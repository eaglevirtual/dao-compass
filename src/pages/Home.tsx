import { Navigate } from "@tanstack/react-router"
import React from "react"

const Home = () => {
  // if (!isAuthenticated) return <UnauthenticatedHome />;

  return <Navigate to="/app" />
}

export default Home
