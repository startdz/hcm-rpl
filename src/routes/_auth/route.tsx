import { IconSignalHPlus } from "@tabler/icons-react";
import {
	createFileRoute,
	Link,
	Outlet,
	redirect,
} from "@tanstack/react-router";
import z from "zod";
import { currentUserFn } from "#/functions/fn.auth";
import { safeRedirect } from "#/lib/safe-redirect";

export const Route = createFileRoute("/_auth")({
	validateSearch: z.object({
		redirect: z.string().optional().catch(undefined),
	}),
	beforeLoad: async ({ search }) => {
		const user = await currentUserFn();

		if (user) {
			throw redirect({ href: safeRedirect(search.redirect) });
		}
	},
	component: () => <AuthLayout />,
});

const AuthLayout = () => {
	return (
		<div className="grid min-h-svh lg:grid-cols-2">
			<div className="flex flex-col gap-4 p-6 md:p-10">
				<div className="flex justify-center gap-2 md:justify-start">
					<Link to="/" className="flex items-center gap-2 font-medium">
						<div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
							<IconSignalHPlus className="size-4" />
						</div>
						HCM - RPL
					</Link>
				</div>
				<div className="flex flex-1 items-center justify-center">
					<div className="w-full max-w-xs">
						<Outlet />
					</div>
				</div>
			</div>
			<div className="relative hidden bg-muted lg:block">
				<img
					src="/Persetujuan Cuti dalam Nuansa Liburan.png"
					alt="image-alt-placeholder"
					className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
				/>
			</div>
		</div>
	);
};
