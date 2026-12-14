import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Badge } from "#/components/ui/badge";
import { managerDashboardQueryOptions } from "#/hooks/queries/query.dashboard";
import { formatDate } from "#/lib/format";

const cardClass =
	"flex flex-col gap-1 rounded-lg border p-4 transition-colors hover:bg-muted/50";

export function ManagerDashboard() {
	const { data, isPending, isError, error } = useQuery(
		managerDashboardQueryOptions(),
	);

	if (isPending) {
		return (
			<p className="p-4 text-muted-foreground text-sm">Memuat ringkasan...</p>
		);
	}
	if (isError) {
		return <p className="p-4 text-destructive text-sm">{error.message}</p>;
	}

	const pending = data.pending_review;

	return (
		<div className="flex flex-col gap-6 p-4">
			<div>
				<h1 className="font-semibold text-xl">Dashboard</h1>
				<p className="text-muted-foreground text-sm">
					Ringkasan department {data.department ?? "Anda"} per{" "}
					{formatDate(data.today)}.
				</p>
			</div>

			{/* Kartu ringkasan */}
			<section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
				<Link
					to="/approvals"
					className={`${cardClass} ${pending.total > 0 ? "border-primary" : ""}`}
				>
					<span className="text-muted-foreground text-sm">
						Menunggu review Anda
					</span>
					<span className="font-semibold text-2xl">{pending.total}</span>
					<span className="text-muted-foreground text-xs">
						{pending.total > 0 ? "Perlu keputusan Anda" : "Tidak ada antrean"}
					</span>
				</Link>

				<Link
					to="/leave-requests"
					search={{ status: "PENDING_HR" }}
					className={cardClass}
				>
					<span className="text-muted-foreground text-sm">Menunggu HR</span>
					<span className="font-semibold text-2xl">{data.awaiting_hr}</span>
					<span className="text-muted-foreground text-xs">
						Sudah Anda setujui
					</span>
				</Link>

				<div className="flex flex-col gap-1 rounded-lg border p-4">
					<span className="text-muted-foreground text-sm">
						Sedang cuti hari ini
					</span>
					<span className="font-semibold text-2xl">
						{data.on_leave_now.length}
					</span>
					<span className="text-muted-foreground text-xs">
						Karyawan department
					</span>
				</div>

				<Link to="/employees" className={cardClass}>
					<span className="text-muted-foreground text-sm">Karyawan aktif</span>
					<span className="font-semibold text-2xl">{data.employee_count}</span>
					<span className="text-muted-foreground text-xs">Lihat daftar</span>
				</Link>
			</section>

			<div className="grid gap-6 lg:grid-cols-2">
				{/* Antrean review */}
				<Section
					title="Menunggu review Anda"
					action={
						pending.total > 0 && (
							<Link
								to="/approvals"
								className="text-primary text-sm hover:underline"
							>
								Lihat semua ({pending.total})
							</Link>
						)
					}
				>
					{pending.items.length === 0 ? (
						<Empty>Tidak ada pengajuan yang menunggu review.</Empty>
					) : (
						<ul className="grid divide-y">
							{pending.items.map((r) => (
								<li
									key={r.id}
									className="flex items-center justify-between gap-3 py-2"
								>
									<div>
										<p className="font-medium">{r.employee_name}</p>
										<p className="text-muted-foreground text-xs">
											{r.leave_type} · {formatDate(r.start_date)} –{" "}
											{formatDate(r.end_date)}
										</p>
									</div>
									<Badge variant="secondary">{r.total_days} hari</Badge>
								</li>
							))}
						</ul>
					)}
				</Section>

				{/* Kondisi tim */}
				<Section title="Sedang cuti & akan cuti (14 hari ke depan)">
					{data.on_leave_now.length === 0 && data.upcoming.length === 0 ? (
						<Empty>Tidak ada cuti yang berlangsung atau dijadwalkan.</Empty>
					) : (
						<ul className="grid divide-y">
							{[...data.on_leave_now, ...data.upcoming].map((l) => {
								const now = data.on_leave_now.some((x) => x.id === l.id);
								return (
									<li
										key={l.id}
										className="flex items-center justify-between gap-3 py-2"
									>
										<div>
											<p className="font-medium">{l.employee_name}</p>
											<p className="text-muted-foreground text-xs">
												{l.leave_type} · {formatDate(l.start_date)} –{" "}
												{formatDate(l.end_date)}
											</p>
										</div>
										<Badge variant={now ? "default" : "outline"}>
											{now ? "Sedang cuti" : "Akan cuti"}
										</Badge>
									</li>
								);
							})}
						</ul>
					)}
				</Section>
			</div>

			{/* Jatah cuti manager sendiri */}
			<Section
				title="Jatah cuti Anda"
				action={
					<Link
						to="/my-leave/balance"
						className="text-primary text-sm hover:underline"
					>
						Lihat detail
					</Link>
				}
			>
				{data.my_balances.length === 0 ? (
					<Empty>Belum ada data jatah cuti tahun ini.</Empty>
				) : (
					<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
						{data.my_balances.map((b) => (
							<div key={b.leave_type} className="rounded-lg border p-3">
								<p className="text-muted-foreground text-sm">{b.leave_type}</p>
								<p className="font-semibold text-xl">
									{b.remaining}{" "}
									<span className="font-normal text-muted-foreground text-sm">
										hari tersisa dari {b.quota}
									</span>
								</p>
							</div>
						))}
					</div>
				)}
			</Section>
		</div>
	);
}

function Section({
	title,
	action,
	children,
}: {
	title: string;
	action?: React.ReactNode;
	children: React.ReactNode;
}) {
	return (
		<section className="flex flex-col gap-2 rounded-lg border p-4">
			<div className="flex items-center justify-between">
				<h2 className="font-medium">{title}</h2>
				{action}
			</div>
			{children}
		</section>
	);
}

function Empty({ children }: { children: React.ReactNode }) {
	return <p className="py-2 text-muted-foreground text-sm">{children}</p>;
}
