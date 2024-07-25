import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  type RouteComponent,
  RouterProvider,
  ScrollRestoration,
  createRootRouteWithContext,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

import { ThemeProvider } from "./context/theme-context";
import { queryClient } from "./lib/queryClient";
import AboutPage from "./screens/about";
import HomePage from "./screens/home";
import NotFoundPage from "./screens/not-found";
import ProposalPage from "./screens/proposal";
import daoProposalsPage from "./screens/proposals";

import "src/style.css";

import { Toaster } from "./components/primitives/toaster";
import daOsPage from "./screens/daos";
import Settings from "./screens/settings";
import OnboardNewDAO from "./screens/settings/onboard-new-dao";

interface RootContext {
  queryClient: QueryClient;
}

const Root: RouteComponent = () => {
  return (
    <div className="font-montserrat w-[28rem] h-[37rem] px-4 py-2 flex flex-col dark:bg-black bg-white">
      <ScrollRestoration />
      <Outlet />
    </div>
  );
};

const AppRoot: RouteComponent = () => {
  return (
    <div>
      <ScrollRestoration />
      <Outlet />
    </div>
  );
};

const rootRoute = createRootRouteWithContext<RootContext>()({
  // NotFoundPageComponent: () => {
  //   return <div>404</div>
  // },
  component: Root,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/popup.html",
  component: HomePage,
});

// App => /app/*
const appRootRoute = createRoute({
  path: "app",
  getParentRoute: () => rootRoute,
  component: AppRoot,
});

const appRoutes = [
  createRoute({
    path: "/",
    component: daOsPage,
    getParentRoute: () => appRootRoute,
    // loader: ({ context }) => context.queryClient.prefetchQuery(daosQueryOptions)
  }),
  createRoute({
    path: "daos/$daoId/proposals",
    component: daoProposalsPage,
    getParentRoute: () => appRootRoute,
    // loader: ({ context }) =>
    //   context.queryClient.prefetchQuery(playlistsQueryOptions),
  }),
  createRoute({
    path: "proposals/$id",
    component: ProposalPage,
    getParentRoute: () => appRootRoute,
    // loader: ({ context, params }) =>
    //   Promise.all([
    //     context.queryClient.prefetchQuery(entriesQueryOptions(+params.id)),
    //     context.queryClient.prefetchQuery(playlistQueryOptions(+params.id)),
    //   ]),
  }),
  createRoute({
    path: "settings",
    component: Settings,
    getParentRoute: () => appRootRoute,
  }),
  createRoute({
    path: "settings/onboard",
    component: OnboardNewDAO,
    getParentRoute: () => appRootRoute,
    // loader: ({ context }) =>
    //   context.queryClient.prefetchInfiniteQuery(musicsQueryOptions),
  }),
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
];

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  component: AboutPage,
});

const NotFoundPageRoute = createRoute({
  path: "*",
  component: NotFoundPage,
  getParentRoute: () => rootRoute,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  appRootRoute.addChildren(appRoutes),
  aboutRoute,
  NotFoundPageRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  defaultPreloadDelay: 200,
  context: { queryClient },
});

// Register the router instance for type safety
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const IndexPopup = () => {
  return (
    <div className="w-[28rem] h-[37rem] px-4 py-2 flex flex-col dark:bg-black bg-white">
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <Toaster />
          <RouterProvider router={router} />
        </ThemeProvider>
      </QueryClientProvider>
    </div>
  );
};

export default IndexPopup;
