import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/my-leave/requests")({
	component: RouteComponent,
});

function RouteComponent() {
	return <div>Hello "/_protected/my-leave/requests"!</div>;
}
