import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter } from "@tanstack/react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { currentUserFn } from "#/functions/fn.auth";
import { routeTree } from "#/routeTree.gen";

vi.mock("#/functions/fn.auth", () => ({
	currentUserFn: vi.fn(),
	loginFn: vi.fn(),
	logoutFn: vi.fn(),
}));

// Menjalankan guard (beforeLoad) route asli tanpa me-render halaman
const visit = async (url: string, role?: string) => {
	vi.mocked(currentUserFn).mockResolvedValue(
		(role ? { id: "u1", role } : null) as never,
	);
	const router = createRouter({
		routeTree,
		context: { queryClient: new QueryClient() },
		history: createMemoryHistory({ initialEntries: [url] }),
	});
	await router.load();
	return router.state.location;
};

describe("route guard", () => {
	beforeEach(() => vi.resetAllMocks());

	it("tamu diarahkan ke sign-in beserta halaman asal", async () => {
		const location = await visit("/departments");

		expect(location.pathname).toBe("/sign-in");
		expect(location.search).toEqual({ redirect: "/departments" });
	});

	it("user yang sudah login tidak bisa membuka sign-in", async () => {
		expect((await visit("/sign-in", "STAFF")).pathname).toBe("/dashboard");
	});

	it.each([
		["/departments", "ADMIN", "/departments"],
		["/departments", "STAFF", "/dashboard"],
		["/reports", "MANAGER", "/reports"],
		["/reports", "STAFF", "/dashboard"],
		["/my-leave/new", "STAFF", "/my-leave/new"],
		["/my-leave/new", "ADMIN", "/dashboard"],
	])("%s sebagai %s berakhir di %s", async (url, role, expected) => {
		expect((await visit(url, role)).pathname).toBe(expected);
	});
});
