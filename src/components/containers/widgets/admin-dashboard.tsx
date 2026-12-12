import { useQuery } from "@tanstack/react-query";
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
			<p className="p-4 text-muted-foreground text-sm">Memuat dashboard...</p>
		);
	}
	if (isError) {
		return <p className="p-4 text-destructive text-sm">{error.message}</p>;
	}

	const maxDays = Math.max(1, ...data.monthly.map((m) => m.approved_days));

	return (
		<div className="flex flex-col gap-6 p-4">
			<div>
				<h1 className="font-semibold text-xl">Dashboard</h1>
				<p className="text-muted-foreground text-sm">
					Ringkasan pengajuan cuti dan akun · {formatDate(data.today)}
				</p>
			</div>

			{/* Antrean & status hari ini */}
			<section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
				<Stat label="Karyawan aktif" value={data.employees.active} />
				<Stat label="Menunggu Manager" value={data.queue.pending_manager} />
				<Stat label="Menunggu HR" value={data.queue.pending_hr} />
				<Stat label="Perlu revisi" value={data.queue.revision} />
				<Stat label="Sedang cuti hari ini" value={data.on_leave_today.length} />
			</section>

			{/* Ringkasan tahun berjalan */}
			<section className="flex flex-col gap-3">
				<h2 className="font-medium">Ringkasan {data.year}</h2>
				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<Stat label="Total pengajuan" value={data.summary.total_requests} />
					<Stat label="Disetujui" value={data.summary.approved} />
					<Stat label="Ditolak" value={data.summary.rejected} />
					<Stat label="Hari cuti terpakai" value={data.summary.approved_days} />
				</div>

				<div className="grid gap-3 lg:grid-cols-3">
					<div className="rounded-lg border p-4 lg:col-span-2">
						<p className="mb-3 text-muted-foreground text-sm">
							Hari cuti disetujui per bulan
						</p>
						<div className="flex h-36 items-end gap-2">
							{data.monthly.map((m) => (
								<div
									key={m.month}
									className="flex flex-1 flex-col items-center justify-end gap-1"
								>
									<span className="text-muted-foreground text-xs">
										{m.approved_days}
									</span>
									<div
										className="w-full rounded-t bg-primary"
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
									<span className="text-xs">{monthLabel(m.month)}</span>
								</div>
							))}
						</div>
					</div>

					<div className="rounded-lg border p-4">
						<p className="mb-3 text-muted-foreground text-sm">
							Pemakaian per jenis cuti
						</p>
						{data.leave_type_usage.length === 0 ? (
							<p className="text-muted-foreground text-sm">
								Belum ada cuti disetujui.
							</p>
						) : (
							<ul className="flex flex-col gap-2 text-sm">
								{data.leave_type_usage.map((t) => (
									<li key={t.id} className="flex justify-between gap-2">
										<span>{t.name}</span>
										<span className="whitespace-nowrap text-muted-foreground">
											{t.approved_days} hari · {t.request_count} pengajuan
										</span>
									</li>
								))}
							</ul>
						)}
					</div>
				</div>
			</section>

			{/* Sedang cuti */}
			<section className="flex flex-col gap-2">
				<div className="flex items-baseline justify-between">
					<h2 className="font-medium">Sedang cuti hari ini</h2>
					<p className="text-muted-foreground text-xs">
						Mulai cuti 7 hari ke depan: {data.upcoming_7_days}
					</p>
				</div>
				<div className="overflow-x-auto rounded-lg border">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Karyawan</TableHead>
								<TableHead>Department</TableHead>
								<TableHead>Jenis cuti</TableHead>
								<TableHead>Sampai</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{data.on_leave_today.length === 0 && (
								<TableRow>
									<TableCell
										colSpan={4}
										className="text-center text-muted-foreground"
									>
										Tidak ada karyawan yang sedang cuti.
									</TableCell>
								</TableRow>
							)}
							{data.on_leave_today.map((r) => (
								<TableRow key={r.id}>
									<TableCell className="font-medium">{r.name}</TableCell>
									<TableCell>{r.department}</TableCell>
									<TableCell>{r.leave_type}</TableCell>
									<TableCell>{formatDate(r.end_date)}</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			</section>

			{/* Pengajuan terbaru */}
			<section className="flex flex-col gap-2">
				<h2 className="font-medium">Pengajuan terbaru</h2>
				<div className="overflow-x-auto rounded-lg border">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Karyawan</TableHead>
								<TableHead>Jenis cuti</TableHead>
								<TableHead>Tanggal</TableHead>
								<TableHead>Hari</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Diajukan</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{data.recent_requests.length === 0 && (
								<TableRow>
									<TableCell
										colSpan={6}
										className="text-center text-muted-foreground"
									>
										Belum ada pengajuan.
									</TableCell>
								</TableRow>
							)}
							{data.recent_requests.map((r) => (
								<TableRow key={r.id}>
									<TableCell className="font-medium">{r.name}</TableCell>
									<TableCell>{r.leave_type}</TableCell>
									<TableCell className="whitespace-nowrap">
										{formatDate(r.start_date)} – {formatDate(r.end_date)}
									</TableCell>
									<TableCell>{r.total_days}</TableCell>
									<TableCell>
										<span
											className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs ${statusClass[r.status]}`}
										>
											{statusLabel[r.status]}
										</span>
									</TableCell>
									<TableCell className="whitespace-nowrap">
										{formatTimestamp(r.created_at)}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			</section>

			{/* Akun & akses */}
			<section className="flex flex-col gap-3">
				<h2 className="font-medium">Akun & akses</h2>
				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
					{(Object.keys(roleLabel) as (keyof typeof roleLabel)[]).map(
						(role) => (
							<Stat
								key={role}
								label={`User ${roleLabel[role]} (aktif)`}
								value={data.users.by_role[role]}
							/>
						),
					)}
				</div>
				<p className="text-muted-foreground text-xs">
					Sesi aktif: {data.users.active_sessions} · User nonaktif:{" "}
					{data.users.inactive} · Karyawan nonaktif: {data.employees.inactive}
					{data.employees.without_account > 0 && (
						<span className="text-destructive">
							{" "}
							· Karyawan aktif belum punya akun:{" "}
							{data.employees.without_account}
						</span>
					)}
				</p>
			</section>
		</div>
	);
}

function Stat({ label, value }: { label: string; value: number }) {
	return (
		<div className="rounded-lg border p-4">
			<p className="text-muted-foreground text-sm">{label}</p>
			<p className="font-semibold text-2xl">{value}</p>
		</div>
	);
}
