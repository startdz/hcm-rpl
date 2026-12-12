export function Stat({ label, value }: { label: string; value: number }) {
	return (
		<div className="rounded-lg border p-4">
			<p className="text-muted-foreground text-sm">{label}</p>
			<p className="font-semibold text-2xl">{value}</p>
		</div>
	);
}
