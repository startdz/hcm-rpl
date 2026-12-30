import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
	RouterProvider,
} from "@tanstack/react-router";
import { render } from "@testing-library/react";
import type { ReactNode } from "react";

// Untuk komponen yang memakai <Link>, useRouter, atau React Query
export function renderWithRouter(ui: ReactNode) {
	const rootRoute = createRootRoute();
	const indexRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: "/",
		component: () => ui,
	});
	const router = createRouter({
		routeTree: rootRoute.addChildren([indexRoute]),
		history: createMemoryHistory({ initialEntries: ["/"] }),
	});
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
	});

	return {
		router,
		...render(
			<QueryClientProvider client={queryClient}>
				{/* router test sengaja berbeda dari router aplikasi yang terdaftar */}
				<RouterProvider router={router as never} />
			</QueryClientProvider>,
		),
	};
}
