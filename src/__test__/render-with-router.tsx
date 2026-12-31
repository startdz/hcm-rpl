import {
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
	Outlet,
	RouterProvider,
} from "@tanstack/react-router";
import { render } from "@testing-library/react";

/**
 * Merender komponen di dalam router mini (memory history).
 * Dibutuhkan oleh komponen yang memakai <Link> atau useRouter().
 * Sengaja TIDAK memakai routeTree.gen: itu menarik seluruh aplikasi
 * (server function, Prisma, dll.) ke dalam test.
 */
export async function renderWithRouter(
	ui: React.ReactNode,
	{ path = "/" }: { path?: string } = {},
) {
	const rootRoute = createRootRoute({ component: Outlet });
	const route = createRoute({
		getParentRoute: () => rootRoute,
		path,
		component: () => <>{ui}</>,
	});

	const router = createRouter({
		routeTree: rootRoute.addChildren([route]),
		history: createMemoryHistory({ initialEntries: [path] }),
	});

	await router.load();
	render(<RouterProvider router={router} />);

	return router;
}
