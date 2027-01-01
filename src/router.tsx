import { QueryClient, dehydrate, hydrate } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    // Reuse the exact listing snapshot rendered on the server, including its
    // signed photo URLs, instead of fetching a second copy during hydration.
    dehydrate: () => ({ queryState: JSON.stringify(dehydrate(queryClient)) }),
    hydrate: (state) => {
      hydrate(queryClient, JSON.parse(state.queryState));
    },
  });

  return router;
};
