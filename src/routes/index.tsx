import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	return (
		<div className="p-8">
			Lorem ipsum dolor sit amet consectetur adipisicing elit. Delectus
			repellendus provident maxime ab, rerum quis quaerat veritatis unde esse
			quam nostrum magni distinctio laborum eius dolor cumque, sit cum eum.
		</div>
	);
}
