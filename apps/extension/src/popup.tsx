import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
  ScrollRestoration,
  type RouteComponent
} from "@tanstack/react-router"

import { ThemeProvider } from "./context/ThemeContext"
import { queryClient } from "./lib/queryClient"
import AboutPage from "./screens/About"
import DAOProposalsPage from "./screens/DAOProposals"
import HomePage from "./screens/Home"
import NotFoundPage from "./screens/NotFound"
import SingleDAOPage from "./screens/SingleDAO"

import "src/style.css"

import { Toaster } from "./components/primitives/Toaster"
import DAOsPage, { daosQueryOptions } from "./screens/DAOs"
import Settings from "./screens/settings"
import OnboardNewDAO from "./screens/settings/OnboardNewDAO"

interface RootContext {
  queryClient: QueryClient
}

const Root: RouteComponent = () => {
  return (
    <div className="font-montserrat w-[28rem] h-[37rem] px-4 py-2 flex flex-col dark:bg-black bg-white">
      <ScrollRestoration />
      <Outlet />
    </div>
  )
}

const AppRoot: RouteComponent = () => {
  return (
    <div>
      <ScrollRestoration />
      <Outlet />
    </div>
  )
}

const rootRoute = createRootRouteWithContext<RootContext>()({
  // NotFoundPageComponent: () => {
  //   return <div>404</div>
  // },
  component: Root
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/popup.html",
  component: HomePage
})

// App => /app/*
const appRootRoute = createRoute({
  path: "app",
  getParentRoute: () => rootRoute,
  component: AppRoot
})

const appRoutes = [
  createRoute({
    path: "/",
    component: DAOsPage,
    getParentRoute: () => appRootRoute,
    // loader: ({ context }) => context.queryClient.prefetchQuery(daosQueryOptions)
  }),
  createRoute({
    path: "proposals",
    component: DAOProposalsPage,
    getParentRoute: () => appRootRoute
    // loader: ({ context }) =>
    //   context.queryClient.prefetchQuery(playlistsQueryOptions),
  }),
  createRoute({
    path: "proposals/$id",
    component: SingleDAOPage,
    getParentRoute: () => appRootRoute
    // loader: ({ context, params }) =>
    //   Promise.all([
    //     context.queryClient.prefetchQuery(entriesQueryOptions(+params.id)),
    //     context.queryClient.prefetchQuery(playlistQueryOptions(+params.id)),
    //   ]),
  }),
  createRoute({
    path: "settings",
    component: Settings,
    getParentRoute: () => appRootRoute
  }),
  createRoute({
    path: "settings/onboard",
    component: OnboardNewDAO,
    getParentRoute: () => appRootRoute
    // loader: ({ context }) =>
    //   context.queryClient.prefetchInfiniteQuery(musicsQueryOptions),
  })
  // createRoute({
  //   path: "settings",
  //   component: SettingsPage,
  //   getParentRoute: () => appRootRoute,
  // }),
  // createRoute({
  //   path: "/*",
  //   component: NotFoundPage,
  //   getParentRoute: () => appRootRoute,
  // }),
  // createRoute({
  //   path: "/",
  //   component: NotFoundPage,
  //   getParentRoute: () => appRootRoute,
  // }),
]

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  component: AboutPage
})

const NotFoundPageRoute = createRoute({
  path: "*",
  component: NotFoundPage,
  getParentRoute: () => rootRoute
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  appRootRoute.addChildren(appRoutes),
  aboutRoute,
  NotFoundPageRoute
])

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  defaultPreloadDelay: 200,
  context: { queryClient }
})

// Register the router instance for type safety
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

const IndexPopup = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Toaster />
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default IndexPopup
