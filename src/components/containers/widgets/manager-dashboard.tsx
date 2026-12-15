import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
	ArrowRight,
	BriefcaseBusiness,
	CalendarCheck,
	CalendarClock,
	ClipboardCheck,
	Users,
} from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { managerDashboardQueryOptions } from "#/hooks/queries/query.dashboard";
import { formatDate } from "#/lib/format";

export function ManagerDashboard() {
	const { data, isPending, isError, error } = useQuery(
		managerDashboardQueryOptions(),
	);

	if (isPending) {
		return (
			<div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6">
				<div className="space-y-2">
					<div className="h-8 w-40 animate-pulse rounded-lg bg-muted" />
					<div className="h-4 w-64 max-w-full animate-pulse rounded bg-muted" />
				</div>
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{Array.from({ length: 4 }, (_, i) => (
						<div
							key={i.toString()}
							className="h-32 animate-pulse rounded-xl border bg-muted/30"
						/>
					))}
				</div>
				<div className="grid gap-5 lg:grid-cols-2">
					<div className="h-64 animate-pulse rounded-xl border bg-muted/30" />
					<div className="h-64 animate-pulse rounded-xl border bg-muted/30" />
				</div>
			</div>
		);
	}

	if (isError) {
		return (
			<div className="mx-auto w-full max-w-7xl p-4 sm:p-6">
				<div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-5">
					<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
						<CalendarClock className="size-5" />
					</div>
					<div>
						<h2 className="font-semibold text-destructive">
							Gagal memuat dashboard
						</h2>
						<p className="mt-1 text-sm text-muted-foreground">
							{error.message}
						</p>
					</div>
				</div>
			</div>
		);
	}

	const pending = data.pending_review;

	return (
		<div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:gap-8 sm:p-6">
			{/* Header */}
			<header className="flex flex-col gap-2">
				<div className="flex items-center gap-2 text-sm text-muted-foreground">
					<BriefcaseBusiness className="size-4" />
					<span>Manager Workspace</span>
				</div>
				<div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
					<div>
						<h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
							Dashboard
						</h1>
						<p className="mt-1 text-sm text-muted-foreground">
							Ringkasan aktivitas department{" "}
							<span className="font-medium text-foreground">
								{data.department ?? "Anda"}
							</span>{" "}
							per {formatDate(data.today)}.
						</p>
					</div>
					<Badge
						variant="outline"
						className="w-fit gap-1.5 rounded-md px-2.5 py-1"
					>
						<CalendarCheck className="size-3.5" />
						Ringkasan harian
					</Badge>
				</div>
			</header>

			{/* Summary cards */}
			<section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
				<SummaryCard
					title="Menunggu review"
					value={pending.total}
					description={
						pending.total > 0
							? "Memerlukan keputusan Anda"
							: "Tidak ada antrean review"
					}
					icon={<ClipboardCheck className="size-5" />}
					href="/approvals"
					highlight={pending.total > 0}
				/>

				<SummaryCard
					title="Menunggu HR"
					value={data.awaiting_hr}
					description="Pengajuan yang sudah disetujui"
					icon={<CalendarClock className="size-5" />}
					href="/leave-requests"
					search={{ status: "PENDING_HR" }}
				/>

				<SummaryCard
					title="Sedang cuti"
					value={data.on_leave_now.length}
					description="Karyawan department hari ini"
					icon={<CalendarCheck className="size-5" />}
				/>

				<SummaryCard
					title="Karyawan aktif"
					value={data.employee_count}
					description="Total karyawan department"
					icon={<Users className="size-5" />}
					href="/employees"
				/>
			</section>

			{/* Team overview */}
			<div className="grid gap-5 xl:grid-cols-2">
				{/* Review queue */}
				<Section
					title="Menunggu review Anda"
					description="Pengajuan yang membutuhkan keputusan"
					icon={<ClipboardCheck className="size-4" />}
					action={
						pending.total > 0 ? (
							<Link
								to="/approvals"
								className="inline-flex items-center gap-1 text-xs font-medium text-primary transition-colors hover:text-primary/80"
							>
								Lihat semua ({pending.total})
								<ArrowRight className="size-3.5" />
							</Link>
						) : undefined
					}
				>
					{pending.items.length === 0 ? (
						<Empty>
							<ClipboardCheck className="size-5" />
							<p>Tidak ada pengajuan yang menunggu review.</p>
						</Empty>
					) : (
						<ul className="divide-y">
							{pending.items.map((r) => (
								<li
									key={r.id}
									className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
								>
									<div className="flex min-w-0 items-center gap-3">
										<div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
											{r.employee_name.charAt(0).toUpperCase()}
										</div>
										<div className="min-w-0">
											<p className="truncate text-sm font-semibold">
												{r.employee_name}
											</p>
											<p className="mt-0.5 truncate text-xs text-muted-foreground">
												{r.leave_type}
											</p>
											<p className="mt-1 text-xs text-muted-foreground">
												{formatDate(r.start_date)} – {formatDate(r.end_date)}
											</p>
										</div>
									</div>
									<Badge
										variant="secondary"
										className="shrink-0 rounded-md tabular-nums"
									>
										{r.total_days} hari
									</Badge>
								</li>
							))}
						</ul>
					)}
				</Section>

				{/* Team leave schedule */}
				<Section
					title="Jadwal cuti tim"
					description="Cuti berlangsung dan jadwal 14 hari ke depan"
					icon={<CalendarClock className="size-4" />}
				>
					{data.on_leave_now.length === 0 && data.upcoming.length === 0 ? (
						<Empty>
							<CalendarCheck className="size-5" />
							<p>Tidak ada cuti yang berlangsung atau dijadwalkan.</p>
						</Empty>
					) : (
						<ul className="divide-y">
							{[...data.on_leave_now, ...data.upcoming].map((l) => {
								const now = data.on_leave_now.some((x) => x.id === l.id);

								return (
									<li
										key={l.id}
										className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
									>
										<div className="flex min-w-0 items-center gap-3">
											<div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
												{l.employee_name.charAt(0).toUpperCase()}
											</div>
											<div className="min-w-0">
												<p className="truncate text-sm font-semibold">
													{l.employee_name}
												</p>
												<p className="mt-0.5 truncate text-xs text-muted-foreground">
													{l.leave_type}
												</p>
												<p className="mt-1 text-xs text-muted-foreground">
													{formatDate(l.start_date)} – {formatDate(l.end_date)}
												</p>
											</div>
										</div>
										<Badge
											variant={now ? "default" : "outline"}
											className="shrink-0 rounded-md"
										>
											{now ? "Sedang cuti" : "Akan cuti"}
										</Badge>
									</li>
								);
							})}
						</ul>
					)}
				</Section>
			</div>

			{/* Personal leave balance */}
			<Section
				title="Jatah cuti Anda"
				description="Ringkasan sisa jatah cuti pribadi"
				icon={<CalendarCheck className="size-4" />}
				action={
					<Link
						to="/my-leave/balance"
						className="inline-flex items-center gap-1 text-xs font-medium text-primary transition-colors hover:text-primary/80"
					>
						Lihat detail
						<ArrowRight className="size-3.5" />
					</Link>
				}
			>
				{data.my_balances.length === 0 ? (
					<Empty>
						<CalendarCheck className="size-5" />
						<p>Belum ada data jatah cuti tahun ini.</p>
					</Empty>
				) : (
					<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
						{data.my_balances.map((b) => (
							<div
								key={b.leave_type}
								className="flex flex-col gap-3 rounded-xl border bg-muted/20 p-4 transition-colors hover:bg-muted/40"
							>
								<div className="flex items-center justify-between gap-2">
									<p className="text-sm font-medium">{b.leave_type}</p>
									<CalendarCheck className="size-4 text-muted-foreground" />
								</div>
								<div className="flex items-baseline gap-1.5">
									<span className="font-heading text-2xl font-bold tabular-nums">
										{b.remaining}
									</span>
									<span className="text-xs text-muted-foreground">
										hari tersisa
									</span>
								</div>
								<div className="h-1.5 overflow-hidden rounded-full bg-muted">
									<div
										className="h-full rounded-full bg-primary"
										style={{
											width: `${b.quota > 0 ? Math.max(0, Math.min(100, (b.remaining / b.quota) * 100)) : 0}%`,
										}}
									/>
								</div>
								<p className="text-xs text-muted-foreground">
									Dari total {b.quota} hari
								</p>
							</div>
						))}
					</div>
				)}
			</Section>
		</div>
	);
}

function SummaryCard({
	title,
	value,
	description,
	icon,
	href,
	search,
	highlight = false,
}: {
	title: string;
	value: number;
	description: string;
	icon: React.ReactNode;
	href?: string;
	search?: { status: "PENDING_HR" };
	highlight?: boolean;
}) {
	const content = (
		<>
			<div className="flex items-center justify-between gap-3">
				<p className="text-sm font-medium text-muted-foreground">{title}</p>
				<div
					className={`flex size-9 items-center justify-center rounded-lg ${
						highlight
							? "bg-primary/10 text-primary"
							: "bg-muted text-muted-foreground"
					}`}
				>
					{icon}
				</div>
			</div>
			<p className="font-heading text-3xl font-bold tracking-tight tabular-nums">
				{value}
			</p>
			<div className="flex items-center justify-between gap-2">
				<p className="text-xs text-muted-foreground">{description}</p>
				{href && (
					<ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
				)}
			</div>
		</>
	);

	const className = `group flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm transition-all ${
		highlight
			? "border-primary/40 bg-primary/[0.03]"
			: "hover:border-primary/30 hover:bg-muted/20"
	}`;

	if (href && search) {
		return (
			<Link
				to={href as "/leave-requests"}
				search={search}
				className={className}
			>
				{content}
			</Link>
		);
	}

	if (href) {
		return (
			<Link to={href as "/approvals" | "/employees"} className={className}>
				{content}
			</Link>
		);
	}

	return <div className={className}>{content}</div>;
}

function Section({
	title,
	description,
	icon,
	action,
	children,
}: {
	title: string;
	description: string;
	icon: React.ReactNode;
	action?: React.ReactNode;
	children: React.ReactNode;
}) {
	return (
		<section className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
			<div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-center gap-3">
					<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
						{icon}
					</div>
					<div className="min-w-0">
						<h2 className="text-sm font-semibold">{title}</h2>
						<p className="mt-0.5 text-xs text-muted-foreground">
							{description}
						</p>
					</div>
				</div>
				{action}
			</div>
			<div className="flex-1 px-5 py-3">{children}</div>
		</section>
	);
}

function Empty({ children }: { children: React.ReactNode }) {
	return (
		<div className="flex min-h-32 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
			{children}
		</div>
	);
}
