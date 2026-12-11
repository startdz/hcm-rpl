import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/approvals")({
	component: RouteComponent,
});

function RouteComponent() {
	return <div>Hello "/_protected/approvals"!</div>;
}
