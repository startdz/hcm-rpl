import { useQuery } from "@tanstack/react-query";
import {
	Activity,
	AlertCircle,
	ArrowDownRight,
	ArrowUpRight,
	CalendarDays,
	CalendarRange,
	CheckCircle2,
	Clock3,
	LayoutDashboard,
	ShieldCheck,
	Users,
} from "lucide-react";
import { Badge } from "#/components/ui/badge";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import type { LeaveRequestStatus } from "#/generated/prisma/client";
import { adminDashboardQueryOptions } from "#/hooks/queries/query.dashboard";
import { formatDate, formatTimestamp, monthLabel } from "#/lib/date";

const statusLabel: Record<LeaveRequestStatus, string> = {
	PENDING_MANAGER: "Menunggu Manager",
	PENDING_HR: "Menunggu HR",
	REVISION: "Perlu Revisi",
	REJECTED: "Ditolak",
	APPROVED: "Disetujui",
	CANCELLED: "Dibatalkan",
};

const statusClass: Record<LeaveRequestStatus, string> = {
	PENDING_MANAGER:
		"bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
	PENDING_HR:
		"bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
	REVISION:
		"bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
	REJECTED: "bg-destructive/10 text-destructive",
	APPROVED: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
	CANCELLED: "bg-muted text-muted-foreground",
};

const roleLabel = {
	ADMIN: "Admin",
	HR: "HR",
	MANAGER: "Manager",
	STAFF: "Staff",
} as const;

const BAR_MAX_PX = 88;

export function AdminDashboard() {
	const { data, isPending, isError, error } = useQuery(
		adminDashboardQueryOptions(),
	);

	if (isPending) {
		return (
			<div className="mx-auto flex min-h-80 w-full max-w-7xl flex-col items-center justify-center gap-3 p-6">
				<div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
				<p className="text-muted-foreground text-sm">Memuat dashboard...</p>
			</div>
		);
	}
	if (isError) {
		return (
			<div className="mx-auto flex min-h-80 w-full max-w-7xl items-center justify-center p-6">
				<div className="flex max-w-md flex-col items-center gap-3 rounded-xl border bg-card p-6 text-center">
					<div className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
						<AlertCircle className="size-5" />
					</div>
					<div className="space-y-1">
						<p className="font-heading font-semibold">Dashboard gagal dimuat</p>
						<p className="text-muted-foreground text-sm">{error.message}</p>
					</div>
				</div>
			</div>
		);
	}

	const maxDays = Math.max(1, ...data.monthly.map((m) => m.approved_days));

	return (
		<div className="mx-auto flex w-full max-w-7xl flex-col gap-7 p-4 sm:p-6">
			{/* Page header */}
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-start gap-3">
					<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
						<LayoutDashboard className="size-5" />
					</div>
					<div className="space-y-1">
						<h1 className="font-heading font-bold text-2xl tracking-tight sm:text-3xl">
							Dashboard
						</h1>
						<p className="text-muted-foreground text-sm">
							Pusat monitoring pengajuan cuti, karyawan, dan akses akun.
						</p>
					</div>
				</div>
				<div className="flex w-fit items-center gap-2 rounded-lg border bg-card px-3 py-2 text-muted-foreground text-xs">
					<CalendarDays className="size-4 text-primary" />
					{formatDate(data.today)}
				</div>
			</div>

			{/* Operational overview */}
			<section className="flex flex-col gap-3">
				<div className="flex items-center gap-2">
					<Activity className="size-4 text-primary" />
					<h2 className="font-heading font-semibold">Monitoring Operasional</h2>
				</div>
				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
					<Stat
						label="Karyawan aktif"
						value={data.employees.active}
						icon={<Users className="size-4" />}
					/>
					<Stat
						label="Menunggu Manager"
						value={data.queue.pending_manager}
						icon={<Clock3 className="size-4" />}
						tone="warning"
					/>
					<Stat
						label="Menunggu HR"
						value={data.queue.pending_hr}
						icon={<Clock3 className="size-4" />}
						tone="warning"
					/>
					<Stat
						label="Perlu revisi"
						value={data.queue.revision}
						icon={<AlertCircle className="size-4" />}
						tone="warning"
					/>
					<Stat
						label="Sedang cuti hari ini"
						value={data.on_leave_today.length}
						icon={<CalendarRange className="size-4" />}
					/>
				</div>
			</section>

			{/* Yearly overview */}
			<section className="flex flex-col gap-4">
				<div className="flex flex-col gap-1">
					<div className="flex items-center gap-2">
						<CalendarRange className="size-4 text-primary" />
						<h2 className="font-heading font-semibold">Ringkasan Tahunan</h2>
					</div>
					<p className="text-muted-foreground text-xs">
						Statistik pengajuan cuti tahun {data.year}.
					</p>
				</div>

				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<Stat
						label="Total pengajuan"
						value={data.summary.total_requests}
						icon={<CalendarDays className="size-4" />}
					/>
					<Stat
						label="Disetujui"
						value={data.summary.approved}
						icon={<CheckCircle2 className="size-4" />}
						tone="success"
					/>
					<Stat
						label="Ditolak"
						value={data.summary.rejected}
						icon={<ArrowDownRight className="size-4" />}
						tone="danger"
					/>
					<Stat
						label="Hari cuti terpakai"
						value={data.summary.approved_days}
						icon={<ArrowUpRight className="size-4" />}
					/>
				</div>

				<div className="grid gap-4 lg:grid-cols-3">
					<div className="rounded-xl border bg-card p-4 sm:p-5 lg:col-span-2">
						<div className="mb-5">
							<h3 className="font-heading font-semibold text-sm">
								Pemakaian Cuti Bulanan
							</h3>
							<p className="mt-1 text-muted-foreground text-xs">
								Jumlah hari cuti yang disetujui per bulan.
							</p>
						</div>
						<div className="flex h-36 items-end gap-2 sm:gap-3">
							{data.monthly.map((m) => (
								<div
									key={m.month}
									className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
								>
									<span className="font-medium text-muted-foreground text-xs tabular-nums">
										{m.approved_days}
									</span>
									<div className="flex h-22 w-full items-end overflow-hidden rounded-t-md bg-muted/60">
										<div
											className="w-full rounded-t-md bg-primary transition-all"
											style={{
												height: m.approved_days
													? Math.max(
															4,
															Math.round(
																(m.approved_days / maxDays) * BAR_MAX_PX,
															),
														)
													: 0,
											}}
										/>
									</div>
									<span className="text-muted-foreground text-[11px] sm:text-xs">
										{monthLabel(m.month)}
									</span>
								</div>
							))}
						</div>
					</div>

					<div className="rounded-xl border bg-card p-4 sm:p-5">
						<div className="mb-4">
							<h3 className="font-heading font-semibold text-sm">
								Pemakaian per Jenis Cuti
							</h3>
							<p className="mt-1 text-muted-foreground text-xs">
								Distribusi cuti yang telah disetujui.
							</p>
						</div>
						{data.leave_type_usage.length === 0 ? (
							<div className="flex min-h-28 flex-col items-center justify-center gap-2 text-center">
								<CalendarDays className="size-6 text-muted-foreground" />
								<p className="text-muted-foreground text-sm">
									Belum ada cuti disetujui.
								</p>
							</div>
						) : (
							<ul className="flex flex-col divide-y">
								{data.leave_type_usage.map((t) => (
									<li
										key={t.id}
										className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
									>
										<div className="min-w-0">
											<p className="truncate font-medium text-sm">{t.name}</p>
											<p className="mt-0.5 text-muted-foreground text-xs">
												{t.request_count} pengajuan
											</p>
										</div>
										<div className="shrink-0 text-right">
											<p className="font-semibold text-sm tabular-nums">
												{t.approved_days}
											</p>
											<p className="text-muted-foreground text-xs">hari</p>
										</div>
									</li>
								))}
							</ul>
						)}
					</div>
				</div>
			</section>

			{/* Employees currently on leave */}
			<section className="flex flex-col gap-3">
				<div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
					<div>
						<h2 className="font-heading font-semibold">Sedang Cuti Hari Ini</h2>
						<p className="mt-1 text-muted-foreground text-xs">
							Daftar karyawan yang sedang menjalani cuti.
						</p>
					</div>
					<Badge variant="outline" className="w-fit gap-1.5 rounded-full">
						<CalendarDays className="size-3" />
						Mulai cuti 7 hari ke depan: {data.upcoming_7_days}
					</Badge>
				</div>

				<div className="overflow-hidden rounded-xl border bg-card">
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow className="bg-muted/50 hover:bg-muted/50">
									<TableHead className="pl-5">Karyawan</TableHead>
									<TableHead>Department</TableHead>
									<TableHead>Jenis Cuti</TableHead>
									<TableHead className="pr-5">Sampai</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{data.on_leave_today.length === 0 && (
									<TableRow>
										<TableCell colSpan={4} className="h-32 text-center">
											<div className="flex flex-col items-center gap-2">
												<div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
													<CalendarDays className="size-5" />
												</div>
												<p className="text-muted-foreground text-sm">
													Tidak ada karyawan yang sedang cuti.
												</p>
											</div>
										</TableCell>
									</TableRow>
								)}
								{data.on_leave_today.map((r) => (
									<TableRow key={r.id}>
										<TableCell className="py-3.5 pl-5 font-medium">
											{r.name}
										</TableCell>
										<TableCell className="text-muted-foreground text-sm">
											{r.department}
										</TableCell>
										<TableCell>
											<Badge variant="secondary" className="font-normal">
												{r.leave_type}
											</Badge>
										</TableCell>
										<TableCell className="pr-5 whitespace-nowrap text-sm">
											{formatDate(r.end_date)}
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				</div>
			</section>

			{/* Recent requests */}
			<section className="flex flex-col gap-3">
				<div>
					<h2 className="font-heading font-semibold">Pengajuan Terbaru</h2>
					<p className="mt-1 text-muted-foreground text-xs">
						Aktivitas pengajuan cuti terbaru yang tercatat dalam sistem.
					</p>
				</div>

				<div className="overflow-hidden rounded-xl border bg-card">
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow className="bg-muted/50 hover:bg-muted/50">
									<TableHead className="pl-5">Karyawan</TableHead>
									<TableHead>Jenis Cuti</TableHead>
									<TableHead>Tanggal</TableHead>
									<TableHead className="text-center">Hari</TableHead>
									<TableHead>Status</TableHead>
									<TableHead className="pr-5">Diajukan</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{data.recent_requests.length === 0 && (
									<TableRow>
										<TableCell colSpan={6} className="h-32 text-center">
											<div className="flex flex-col items-center gap-2">
												<CalendarDays className="size-6 text-muted-foreground" />
												<p className="text-muted-foreground text-sm">
													Belum ada pengajuan.
												</p>
											</div>
										</TableCell>
									</TableRow>
								)}
								{data.recent_requests.map((r) => (
									<TableRow key={r.id}>
										<TableCell className="py-3.5 pl-5 font-medium">
											{r.name}
										</TableCell>
										<TableCell>
											<span className="text-sm">{r.leave_type}</span>
										</TableCell>
										<TableCell className="whitespace-nowrap text-sm">
											{formatDate(r.start_date)} – {formatDate(r.end_date)}
										</TableCell>
										<TableCell className="text-center font-medium tabular-nums">
											{r.total_days}
										</TableCell>
										<TableCell>
											<span
												className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 font-medium text-xs ${statusClass[r.status]}`}
											>
												{statusLabel[r.status]}
											</span>
										</TableCell>
										<TableCell className="pr-5 whitespace-nowrap text-muted-foreground text-xs">
											{formatTimestamp(r.created_at)}
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				</div>
			</section>

			{/* Accounts and access */}
			<section className="flex flex-col gap-3">
				<div className="flex items-center gap-2">
					<ShieldCheck className="size-4 text-primary" />
					<h2 className="font-heading font-semibold">Akun & Akses</h2>
				</div>

				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
					{(Object.keys(roleLabel) as (keyof typeof roleLabel)[]).map(
						(role) => (
							<Stat
								key={role}
								label={`User ${roleLabel[role]} (aktif)`}
								value={data.users.by_role[role]}
								icon={<Users className="size-4" />}
							/>
						),
					)}
				</div>

				<div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border bg-muted/30 px-4 py-3 text-muted-foreground text-xs">
					<span>
						Sesi aktif:{" "}
						<strong className="text-foreground">
							{data.users.active_sessions}
						</strong>
					</span>
					<span>
						User nonaktif:{" "}
						<strong className="text-foreground">{data.users.inactive}</strong>
					</span>
					<span>
						Karyawan nonaktif:{" "}
						<strong className="text-foreground">
							{data.employees.inactive}
						</strong>
					</span>
					{data.employees.without_account > 0 && (
						<span className="font-medium text-destructive">
							Karyawan aktif belum punya akun: {data.employees.without_account}
						</span>
					)}
				</div>
			</section>
		</div>
	);
}

function Stat({
	label,
	value,
	icon,
	tone = "default",
}: {
	label: string;
	value: number;
	icon?: React.ReactNode;
	tone?: "default" | "warning" | "success" | "danger";
}) {
	const toneClass = {
		default: "bg-primary/10 text-primary",
		warning: "bg-amber-500/10 text-amber-600",
		success: "bg-emerald-500/10 text-emerald-600",
		danger: "bg-destructive/10 text-destructive",
	};

	return (
		<div className="flex min-w-0 items-center gap-3 rounded-xl border bg-card p-4">
			<div
				className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${toneClass[tone]}`}
			>
				{icon ?? <Activity className="size-4" />}
			</div>
			<div className="min-w-0">
				<p className="text-muted-foreground text-xs leading-relaxed">{label}</p>
				<p className="font-heading font-bold text-2xl tabular-nums">{value}</p>
			</div>
		</div>
	);
}
