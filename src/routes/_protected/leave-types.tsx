import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/leave-types")({
	component: RouteComponent,
});

function RouteComponent() {
	return <div>Hello "/_protected/leave-types"!</div>;
}
