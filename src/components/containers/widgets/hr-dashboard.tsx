import { useQuery } from "@tanstack/react-query";
import { Stat } from "#/components/common/stat";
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
			<p className="p-4 text-muted-foreground text-sm">Memuat dashboard...</p>
		);
	}
	if (isError) {
		return <p className="p-4 text-destructive text-sm">{error.message}</p>;
	}

	const monthName = data.today.toLocaleDateString("id-ID", {
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	});

	return (
		<div className="flex flex-col gap-6 p-4">
			<div>
				<h1 className="font-semibold text-xl">Dashboard HR</h1>
				<p className="text-muted-foreground text-sm">
					Pengajuan cuti yang menunggu keputusan akhir ·{" "}
					{formatDate(data.today)}
				</p>
			</div>

			<section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
				<Stat label="Menunggu keputusan HR" value={data.queue.pending_hr} />
				<Stat label="Menunggu Manager" value={data.queue.pending_manager} />
				<Stat label="Perlu revisi (di staff)" value={data.queue.revision} />
				<Stat label="Sedang cuti hari ini" value={data.on_leave_today.length} />
			</section>

			{/* Antrean keputusan */}
			<section className="flex flex-col gap-2">
				<div className="flex items-baseline justify-between">
					<h2 className="font-medium">Menunggu keputusan HR</h2>
					{data.queue.pending_hr > data.pending_hr.length && (
						<p className="text-muted-foreground text-xs">
							Menampilkan {data.pending_hr.length} dari {data.queue.pending_hr}{" "}
							(paling lama menunggu)
						</p>
					)}
				</div>
				<div className="overflow-x-auto rounded-lg border">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Karyawan</TableHead>
								<TableHead>Jenis cuti</TableHead>
								<TableHead>Tanggal</TableHead>
								<TableHead>Hari</TableHead>
								<TableHead>Sisa saldo</TableHead>
								<TableHead>Bentrok</TableHead>
								<TableHead>Menunggu</TableHead>
								<TableHead>Catatan manager</TableHead>
								<TableHead>Alasan</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{data.pending_hr.length === 0 && (
								<TableRow>
									<TableCell
										colSpan={9}
										className="text-center text-muted-foreground"
									>
										Tidak ada pengajuan yang menunggu keputusan.
									</TableCell>
								</TableRow>
							)}
							{data.pending_hr.map((r) => (
								<TableRow key={r.id}>
									<TableCell>
										<p className="font-medium">{r.name}</p>
										<p className="text-muted-foreground text-xs">
											{r.department}
										</p>
									</TableCell>
									<TableCell>{r.leave_type}</TableCell>
									<TableCell className="whitespace-nowrap">
										{formatDate(r.start_date)} – {formatDate(r.end_date)}
									</TableCell>
									<TableCell>{r.total_days}</TableCell>
									<TableCell className="whitespace-nowrap">
										<Balance row={r} />
									</TableCell>
									<TableCell className="whitespace-nowrap">
										{r.overlap_count > 0 ? (
											<span className="text-amber-700 dark:text-amber-400">
												{r.overlap_count} orang
											</span>
										) : (
											<span className="text-muted-foreground">–</span>
										)}
									</TableCell>
									<TableCell className="whitespace-nowrap">
										{r.waiting_days === 0
											? "Hari ini"
											: `${r.waiting_days} hari`}
									</TableCell>
									<TableCell className="max-w-48">
										{r.manager_note ? (
											<p className="truncate" title={r.manager_note}>
												{r.manager_note}
											</p>
										) : (
											<span className="text-muted-foreground">–</span>
										)}
										{r.manager_name && (
											<p className="text-muted-foreground text-xs">
												{r.manager_name}
											</p>
										)}
									</TableCell>
									<TableCell className="max-w-56">
										<p className="truncate" title={r.reason}>
											{r.reason}
										</p>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
				<p className="text-muted-foreground text-xs">
					Sisa saldo ditampilkan sebelum → sesudah pengajuan ini disetujui.
					Bentrok = karyawan lain di department yang sama dengan cuti disetujui
					pada tanggal yang beririsan.
				</p>
			</section>

			{/* Jadwal cuti */}
			<div className="grid gap-6 lg:grid-cols-2">
				<LeaveList
					title="Sedang cuti hari ini"
					rows={data.on_leave_today}
					empty="Tidak ada karyawan yang sedang cuti."
				/>
				<LeaveList
					title="Mulai cuti 7 hari ke depan"
					rows={data.upcoming}
					empty="Tidak ada cuti yang akan dimulai."
				/>
			</div>

			{/* Aktivitas HR */}
			<section className="flex flex-col gap-3">
				<h2 className="font-medium">Keputusan HR · {monthName}</h2>
				<div className="grid gap-3 sm:grid-cols-3">
					<Stat label="Disetujui" value={data.decisions_this_month.approved} />
					<Stat label="Ditolak" value={data.decisions_this_month.rejected} />
					<Stat
						label="Diminta revisi"
						value={data.decisions_this_month.revision}
					/>
				</div>
			</section>

			<section className="flex flex-col gap-3">
				<h2 className="font-medium">Ringkasan {data.year}</h2>
				<div className="grid gap-3 sm:grid-cols-3">
					<Stat label="Cuti disetujui" value={data.year_summary.approved} />
					<Stat label="Cuti ditolak" value={data.year_summary.rejected} />
					<Stat
						label="Hari cuti terpakai"
						value={data.year_summary.approved_days}
					/>
				</div>
				<p className="text-muted-foreground text-xs">
					Pengajuan yang melintasi pergantian tahun dihitung ke tahun tanggal
					mulainya.
				</p>
			</section>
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
	rows,
	empty,
}: {
	title: string;
	rows: HrDashboard["on_leave_today"];
	empty: string;
}) {
	return (
		<section className="flex flex-col gap-2">
			<h2 className="font-medium">{title}</h2>
			<div className="overflow-x-auto rounded-lg border">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Karyawan</TableHead>
							<TableHead>Jenis cuti</TableHead>
							<TableHead>Tanggal</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{rows.length === 0 && (
							<TableRow>
								<TableCell
									colSpan={3}
									className="text-center text-muted-foreground"
								>
									{empty}
								</TableCell>
							</TableRow>
						)}
						{rows.map((r) => (
							<TableRow key={r.id}>
								<TableCell>
									<p className="font-medium">{r.name}</p>
									<p className="text-muted-foreground text-xs">
										{r.department}
									</p>
								</TableCell>
								<TableCell>{r.leave_type}</TableCell>
								<TableCell className="whitespace-nowrap">
									{formatDate(r.start_date)} – {formatDate(r.end_date)}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>
		</section>
	);
}
