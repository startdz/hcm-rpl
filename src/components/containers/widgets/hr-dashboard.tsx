import { useQuery } from "@tanstack/react-query";
import {
	ArrowDownRight,
	ArrowUpRight,
	CalendarDays,
	CheckCircle2,
	ClipboardList,
	Clock3,
	Users,
	XCircle,
} from "lucide-react";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import {
	type HrDashboard,
	hrDashboardQueryOptions,
} from "#/hooks/queries/query.dashboard";
import { formatDate } from "#/lib/date";

export function HRDashboard() {
	const { data, isPending, isError, error } = useQuery(
		hrDashboardQueryOptions(),
	);

	if (isPending) {
		return (
			<div className="flex min-h-64 items-center justify-center">
				<div className="flex items-center gap-3 text-sm text-muted-foreground">
					<div className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
					Memuat dashboard...
				</div>
			</div>
		);
	}

	if (isError) {
		return (
			<div className="m-4 rounded-xl border border-destructive/20 bg-destructive/5 p-5">
				<p className="font-medium text-destructive">Gagal memuat dashboard</p>
				<p className="mt-1 text-sm text-muted-foreground">{error.message}</p>
			</div>
		);
	}

	const monthName = data.today.toLocaleDateString("id-ID", {
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	});

	return (
		<div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 p-4 sm:p-6 lg:p-8">
			{/* Header */}
			<header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
				<div className="space-y-1.5">
					<div className="flex items-center gap-2">
						<span className="size-2 rounded-full bg-emerald-500" />
						<p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
							Human Resources
						</p>
					</div>
					<h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
						Dashboard HR
					</h1>
					<p className="text-sm text-muted-foreground">
						Pusat pemantauan dan pengelolaan pengajuan cuti karyawan.
					</p>
				</div>

				<div className="flex w-fit items-center gap-3 rounded-xl border bg-card px-4 py-3 shadow-sm">
					<div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
						<CalendarDays className="size-5" />
					</div>
					<div>
						<p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
							Hari ini
						</p>
						<p className="text-sm font-semibold">{formatDate(data.today)}</p>
					</div>
				</div>
			</header>

			{/* Overview */}
			<section className="space-y-4">
				<div className="flex items-center justify-between">
					<div>
						<h2 className="font-heading text-base font-semibold">
							Ringkasan operasional
						</h2>
						<p className="mt-0.5 text-xs text-muted-foreground">
							Status pengajuan cuti secara keseluruhan
						</p>
					</div>
					<span className="hidden rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground sm:inline-flex">
						Real-time overview
					</span>
				</div>

				<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
					<OverviewCard
						label="Menunggu keputusan HR"
						value={data.queue.pending_hr}
						description="Antrean keputusan akhir"
						icon={ClipboardList}
						iconClass="bg-primary/10 text-primary"
					/>
					<OverviewCard
						label="Menunggu Manager"
						value={data.queue.pending_manager}
						description="Menunggu persetujuan"
						icon={Clock3}
						iconClass="bg-amber-500/10 text-amber-600 dark:text-amber-400"
					/>
					<OverviewCard
						label="Perlu revisi"
						value={data.queue.revision}
						description="Pengajuan dari staff"
						icon={ArrowDownRight}
						iconClass="bg-orange-500/10 text-orange-600 dark:text-orange-400"
					/>
					<OverviewCard
						label="Sedang cuti hari ini"
						value={data.on_leave_today.length}
						description="Karyawan tidak aktif"
						icon={Users}
						iconClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
					/>
				</div>
			</section>

			{/* HR Approval Queue */}
			<section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
				<div className="flex flex-col gap-3 border-b p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
					<div className="flex items-start gap-3">
						<div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
							<ClipboardList className="size-5" />
						</div>
						<div>
							<h2 className="font-heading font-semibold">
								Menunggu keputusan HR
							</h2>
							<p className="mt-1 text-xs text-muted-foreground">
								Daftar pengajuan cuti yang membutuhkan keputusan akhir.
							</p>
						</div>
					</div>

					<div className="flex items-center gap-2 self-start rounded-full border bg-muted/50 px-3 py-1.5">
						<span className="size-2 rounded-full bg-amber-500" />
						<span className="text-xs font-semibold tabular-nums">
							{data.queue.pending_hr} antrean
						</span>
					</div>
				</div>

				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow className="bg-muted/40 hover:bg-muted/40">
								<TableHead className="h-11 pl-6">Karyawan</TableHead>
								<TableHead>Jenis cuti</TableHead>
								<TableHead>Tanggal</TableHead>
								<TableHead>Hari</TableHead>
								<TableHead>Sisa saldo</TableHead>
								<TableHead>Bentrok</TableHead>
								<TableHead>Menunggu</TableHead>
								<TableHead>Catatan manager</TableHead>
								<TableHead className="pr-6">Alasan</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{data.pending_hr.length === 0 && (
								<TableRow>
									<TableCell
										colSpan={9}
										className="h-36 text-center text-muted-foreground"
									>
										<div className="flex flex-col items-center gap-2">
											<CheckCircle2 className="size-7 text-emerald-500" />
											<p className="font-medium text-foreground">
												Semua antrean telah ditangani
											</p>
											<p className="text-xs">
												Tidak ada pengajuan yang menunggu keputusan.
											</p>
										</div>
									</TableCell>
								</TableRow>
							)}

							{data.pending_hr.map((r) => (
								<TableRow key={r.id} className="transition-colors">
									<TableCell className="py-4 pl-6">
										<p className="whitespace-nowrap font-semibold text-foreground">
											{r.name}
										</p>
										<p className="mt-0.5 text-xs text-muted-foreground">
											{r.department}
										</p>
									</TableCell>
									<TableCell className="whitespace-nowrap text-sm">
										{r.leave_type}
									</TableCell>
									<TableCell className="whitespace-nowrap text-xs tabular-nums">
										{formatDate(r.start_date)} – {formatDate(r.end_date)}
									</TableCell>
									<TableCell>
										<span className="inline-flex size-8 items-center justify-center rounded-lg bg-muted text-sm font-semibold tabular-nums">
											{r.total_days}
										</span>
									</TableCell>
									<TableCell className="whitespace-nowrap text-xs">
										<Balance row={r} />
									</TableCell>
									<TableCell className="whitespace-nowrap">
										{r.overlap_count > 0 ? (
											<span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400">
												<Users className="size-3" />
												{r.overlap_count} orang
											</span>
										) : (
											<span className="text-muted-foreground">–</span>
										)}
									</TableCell>
									<TableCell className="whitespace-nowrap text-xs">
										<span className="font-medium">
											{r.waiting_days === 0
												? "Hari ini"
												: `${r.waiting_days} hari`}
										</span>
									</TableCell>
									<TableCell className="max-w-48">
										{r.manager_note ? (
											<p className="truncate text-xs" title={r.manager_note}>
												{r.manager_note}
											</p>
										) : (
											<span className="text-muted-foreground">–</span>
										)}
										{r.manager_name && (
											<p className="mt-1 text-[11px] text-muted-foreground">
												{r.manager_name}
											</p>
										)}
									</TableCell>
									<TableCell className="max-w-56 pr-6">
										<p className="truncate text-xs" title={r.reason}>
											{r.reason}
										</p>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>

				<div className="border-t bg-muted/20 px-5 py-3 sm:px-6">
					<p className="text-[11px] leading-relaxed text-muted-foreground">
						Sisa saldo ditampilkan sebelum → sesudah pengajuan ini disetujui.
						Bentrok = karyawan lain di department yang sama dengan cuti
						disetujui pada tanggal yang beririsan.
					</p>
				</div>
			</section>

			{/* Leave Schedule */}
			<section className="space-y-4">
				<div>
					<h2 className="font-heading text-base font-semibold">
						Jadwal cuti karyawan
					</h2>
					<p className="mt-0.5 text-xs text-muted-foreground">
						Pantau karyawan yang sedang dan akan menjalani cuti.
					</p>
				</div>

				<div className="grid gap-4 xl:grid-cols-2">
					<LeaveList
						title="Sedang cuti hari ini"
						subtitle="Karyawan yang sedang tidak aktif"
						rows={data.on_leave_today}
						empty="Tidak ada karyawan yang sedang cuti."
						icon={Users}
						iconClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
					/>
					<LeaveList
						title="Mulai cuti 7 hari ke depan"
						subtitle="Jadwal cuti yang akan datang"
						rows={data.upcoming}
						empty="Tidak ada cuti yang akan dimulai."
						icon={CalendarDays}
						iconClass="bg-blue-500/10 text-blue-600 dark:text-blue-400"
					/>
				</div>
			</section>

			{/* Monthly Decisions */}
			<section className="space-y-4">
				<div>
					<h2 className="font-heading text-base font-semibold">Aktivitas HR</h2>
					<p className="mt-0.5 text-xs text-muted-foreground">
						Rekap keputusan pengajuan cuti selama {monthName}.
					</p>
				</div>

				<div className="grid gap-3 sm:grid-cols-3">
					<SummaryCard
						label="Disetujui"
						value={data.decisions_this_month.approved}
						icon={CheckCircle2}
						iconClass="text-emerald-600 dark:text-emerald-400"
					/>
					<SummaryCard
						label="Ditolak"
						value={data.decisions_this_month.rejected}
						icon={XCircle}
						iconClass="text-destructive"
					/>
					<SummaryCard
						label="Diminta revisi"
						value={data.decisions_this_month.revision}
						icon={ArrowUpRight}
						iconClass="text-amber-600 dark:text-amber-400"
					/>
				</div>
			</section>

			{/* Yearly Summary */}
			<section className="space-y-4">
				<div>
					<h2 className="font-heading text-base font-semibold">
						Ringkasan tahunan {data.year}
					</h2>
					<p className="mt-0.5 text-xs text-muted-foreground">
						Akumulasi aktivitas pengajuan cuti sepanjang tahun.
					</p>
				</div>

				<div className="grid gap-3 sm:grid-cols-3">
					<SummaryCard
						label="Cuti disetujui"
						value={data.year_summary.approved}
						icon={CheckCircle2}
						iconClass="text-emerald-600 dark:text-emerald-400"
					/>
					<SummaryCard
						label="Cuti ditolak"
						value={data.year_summary.rejected}
						icon={XCircle}
						iconClass="text-destructive"
					/>
					<SummaryCard
						label="Hari cuti terpakai"
						value={data.year_summary.approved_days}
						icon={CalendarDays}
						iconClass="text-primary"
					/>
				</div>

				<p className="text-xs leading-relaxed text-muted-foreground">
					Pengajuan yang melintasi pergantian tahun dihitung ke tahun tanggal
					mulainya.
				</p>
			</section>
		</div>
	);
}

function OverviewCard({
	label,
	value,
	description,
	icon: Icon,
	iconClass,
}: {
	label: string;
	value: number;
	description: string;
	icon: React.ElementType;
	iconClass: string;
}) {
	return (
		<div className="group rounded-2xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
			<div className="flex items-start justify-between gap-3">
				<div className="min-w-0">
					<p className="text-sm font-medium text-muted-foreground">{label}</p>
					<p className="mt-3 font-heading text-3xl font-bold tracking-tight tabular-nums">
						{value}
					</p>
				</div>
				<div
					className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
				>
					<Icon className="size-5" />
				</div>
			</div>
			<div className="mt-4 border-t pt-3">
				<p className="text-xs text-muted-foreground">{description}</p>
			</div>
		</div>
	);
}

function SummaryCard({
	label,
	value,
	icon: Icon,
	iconClass,
}: {
	label: string;
	value: number;
	icon: React.ElementType;
	iconClass: string;
}) {
	return (
		<div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-sm transition-colors hover:bg-muted/20">
			<div
				className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted ${iconClass}`}
			>
				<Icon className="size-5" />
			</div>
			<div>
				<p className="text-xs font-medium text-muted-foreground">{label}</p>
				<p className="mt-1 font-heading text-2xl font-bold tabular-nums">
					{value}
				</p>
			</div>
		</div>
	);
}

function Balance({ row }: { row: HrDashboard["pending_hr"][number] }) {
	if (row.remaining === null || row.remaining_after === null) {
		return <span className="text-muted-foreground">Belum ada saldo</span>;
	}

	const over = row.remaining_after < 0;

	return (
		<span className={over ? "font-medium text-destructive" : ""}>
			{row.remaining} → {row.remaining_after}
			{over && " (melebihi kuota)"}
		</span>
	);
}

function LeaveList({
	title,
	subtitle,
	rows,
	empty,
	icon: Icon,
	iconClass,
}: {
	title: string;
	subtitle: string;
	rows: HrDashboard["on_leave_today"];
	empty: string;
	icon: React.ElementType;
	iconClass: string;
}) {
	return (
		<section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
			<div className="flex items-center gap-3 border-b p-5">
				<div
					className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
				>
					<Icon className="size-5" />
				</div>
				<div>
					<h3 className="font-semibold">{title}</h3>
					<p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
				</div>
				<span className="ml-auto rounded-full bg-muted px-2.5 py-1 text-xs font-semibold tabular-nums">
					{rows.length}
				</span>
			</div>

			<div className="overflow-x-auto">
				<Table>
					<TableHeader>
						<TableRow className="bg-muted/30 hover:bg-muted/30">
							<TableHead className="pl-5">Karyawan</TableHead>
							<TableHead>Jenis cuti</TableHead>
							<TableHead className="pr-5">Tanggal</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{rows.length === 0 && (
							<TableRow>
								<TableCell
									colSpan={3}
									className="h-28 text-center text-xs text-muted-foreground"
								>
									{empty}
								</TableCell>
							</TableRow>
						)}

						{rows.map((r) => (
							<TableRow key={r.id}>
								<TableCell className="py-3 pl-5">
									<p className="whitespace-nowrap text-sm font-semibold">
										{r.name}
									</p>
									<p className="mt-0.5 text-xs text-muted-foreground">
										{r.department}
									</p>
								</TableCell>
								<TableCell className="whitespace-nowrap text-xs">
									{r.leave_type}
								</TableCell>
								<TableCell className="whitespace-nowrap pr-5 text-xs tabular-nums">
									{formatDate(r.start_date)} - {formatDate(r.end_date)}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>
		</section>
	);
}
