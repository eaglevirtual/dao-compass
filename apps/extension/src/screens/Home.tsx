import type { User as UserType } from "@supabase/supabase-js";
import { Navigate } from "@tanstack/react-router";

import { useStorage } from "@plasmohq/storage/hook";

import UnauthenticatedHome from "./unauthenticated-home";

const Home = () => {
  const [user] = useStorage<UserType>("user");

  if (!user) {
    return <UnauthenticatedHome />;
  }

  // return <Navigate to="/app/proposals/$id" params={{ id: "132" }} />
  return <Navigate to="/app" />;
};

export default Home;
