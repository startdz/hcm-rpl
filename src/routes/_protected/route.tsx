import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { currentUserFn } from "#/functions/fn.auth";

export const Route = createFileRoute("/_protected")({
	beforeLoad: async ({ location }) => {
		const user = await currentUserFn();

		if (!user) {
			throw redirect({ to: "/sign-in", search: { redirect: location.href } });
		}

		// tersedia di semua child route lewat context
		return { user };
	},
	component: () => <ProtectedLayout />,
});

export const ProtectedLayout = () => {
	return (
		<div>
			<Outlet />
		</div>
	);
};
