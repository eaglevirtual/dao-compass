import { QueryClient } from "@tanstack/react-query"
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
  ScrollRestoration,
  type RouteComponent
} from "@tanstack/react-router"

import { ThemeProvider } from "~context/ThemeContext"
import { queryClient } from "~lib/queryClient"
import AboutPage from "~pages/About"
import AppRootPage from "~pages/AppRootPage"
import DAOPage from "~pages/DAOPage"
import HomePage from "~pages/Home"
import NotFound from "~pages/NotFound"

import "~style.css"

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

const rootRoute = createRootRouteWithContext<RootContext>()({
  // notFoundComponent: () => {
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
  component: AppRootPage
})

const appRoutes = [
  // createRoute({
  //   path: "playlists",
  //   component: PlaylistsPage,
  //   getParentRoute: () => appRootRoute,
  //   // loader: ({ context }) =>
  //   //   context.queryClient.prefetchQuery(playlistsQueryOptions),
  // }),
  createRoute({
    path: "$id",
    component: DAOPage,
    getParentRoute: () => appRootRoute
    // loader: ({ context, params }) =>
    //   Promise.all([
    //     context.queryClient.prefetchQuery(entriesQueryOptions(+params.id)),
    //     context.queryClient.prefetchQuery(playlistQueryOptions(+params.id)),
    //   ]),
  })
  // createRoute({
  //   path: "musics",
  //   component: MusicsPage,
  //   getParentRoute: () => appRootRoute,
  //   loader: ({ context }) =>
  //     context.queryClient.prefetchInfiniteQuery(musicsQueryOptions),
  // }),
  // createRoute({
  //   path: "settings",
  //   component: SettingsPage,
  //   getParentRoute: () => appRootRoute,
  // }),
  // createRoute({
  //   path: "/*",
  //   component: NotFound,
  //   getParentRoute: () => appRootRoute,
  // }),
  // createRoute({
  //   path: "/",
  //   component: NotFound,
  //   getParentRoute: () => appRootRoute,
  // }),
]

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  component: AboutPage
})

const notFoundRoute = createRoute({
  path: "*",
  component: NotFound,
  getParentRoute: () => rootRoute
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  appRootRoute.addChildren(appRoutes),
  aboutRoute,
  notFoundRoute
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
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  )
}

export default IndexPopup
