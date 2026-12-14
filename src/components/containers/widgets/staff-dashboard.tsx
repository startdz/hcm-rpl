import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { LeaveStatusBadge } from "#/components/common/leave-status-badge";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { staffDashboardQueryOptions } from "#/hooks/queries/query.dashboard";
import { formatDate } from "#/lib/format";
import { GENDER_LABEL } from "#/schemas/schema.employee";

export function StaffDashboard() {
	const { data, isPending, isError, error } = useQuery(
		staffDashboardQueryOptions(),
	);

	if (isPending) {
		return (
			<p className="p-4 text-muted-foreground text-sm">Memuat ringkasan...</p>
		);
	}
	if (isError) {
		return <p className="p-4 text-destructive text-sm">{error.message}</p>;
	}

	const { profile: p, stats, next_leave: next } = data;

	return (
		<div className="flex flex-col gap-6 p-4">
			<div className="flex flex-wrap items-end justify-between gap-3">
				<div>
					<h1 className="font-semibold text-xl">
						Halo, {p?.name ?? "Karyawan"}
					</h1>
					<p className="text-muted-foreground text-sm">
						{p && `Department ${p.department} · `}per {formatDate(data.today)}
					</p>
				</div>
				<Button render={<Link to="/my-leave/new" />}>Ajukan Cuti</Button>
			</div>

			{stats.revision > 0 && (
				<Link
					to="/my-leave/requests"
					className="rounded-lg border border-destructive/50 p-3 text-sm hover:bg-muted/50"
				>
					Ada <span className="font-medium">{stats.revision} pengajuan</span>{" "}
					yang perlu Anda perbaiki. Lihat sekarang →
				</Link>
			)}

			{/* Jatah cuti */}
			<section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{data.balances.length === 0 && (
					<p className="text-muted-foreground text-sm">
						Belum ada data jatah cuti tahun {data.year}.
					</p>
				)}
				{data.balances.map((b) => (
					<Link
						key={b.leave_type_id}
						to="/my-leave/balance"
						className="flex flex-col gap-1 rounded-lg border p-4 transition-colors hover:bg-muted/50"
					>
						<span className="text-muted-foreground text-sm">
							{b.leave_type}
						</span>
						<span
							className={`font-semibold text-2xl ${b.available <= 0 ? "text-destructive" : ""}`}
						>
							{b.available}{" "}
							<span className="font-normal text-muted-foreground text-sm">
								hari tersedia dari {b.quota}
							</span>
						</span>
						<span className="text-muted-foreground text-xs">
							Terpakai {b.used} · Menunggu {b.pending}
						</span>
					</Link>
				))}
			</section>

			{/* Ringkasan pengajuan tahun ini */}
			<section className="grid gap-3 sm:grid-cols-3">
				<Stat
					label={`Menunggu keputusan (${data.year})`}
					value={stats.waiting}
				/>
				<Stat label={`Disetujui (${data.year})`} value={stats.approved} />
				<Stat label={`Ditolak (${data.year})`} value={stats.rejected} />
			</section>

			<div className="grid gap-6 lg:grid-cols-2">
				{/* Identitas */}
				<section className="flex flex-col gap-3 rounded-lg border p-4">
					<h2 className="font-medium">Identitas</h2>
					{p ? (
						<dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 text-sm">
							<dt className="text-muted-foreground">Nama</dt>
							<dd className="font-medium">{p.name}</dd>
							<dt className="text-muted-foreground">Department</dt>
							<dd>{p.department}</dd>
							<dt className="text-muted-foreground">Email</dt>
							<dd>{p.email ?? "–"}</dd>
							<dt className="text-muted-foreground">Username</dt>
							<dd>{p.username ? `@${p.username}` : "–"}</dd>
							<dt className="text-muted-foreground">Telepon</dt>
							<dd>{p.phone}</dd>
							<dt className="text-muted-foreground">Jenis kelamin</dt>
							<dd>{GENDER_LABEL[p.gender]}</dd>
							<dt className="text-muted-foreground">Tanggal lahir</dt>
							<dd>{formatDate(p.date_birth)}</dd>
							<dt className="text-muted-foreground">Alamat</dt>
							<dd className="whitespace-pre-wrap">{p.address}</dd>
						</dl>
					) : (
						<p className="text-muted-foreground text-sm">
							Data karyawan tidak ditemukan.
						</p>
					)}
					<p className="text-muted-foreground text-xs">
						Perubahan data pribadi dilakukan oleh Admin.
					</p>
				</section>

				<div className="flex flex-col gap-6">
					{/* Cuti berikutnya */}
					<section className="flex flex-col gap-2 rounded-lg border p-4">
						<h2 className="font-medium">Cuti berikutnya</h2>
						{next ? (
							<div className="flex items-center justify-between gap-3 text-sm">
								<div>
									<p className="font-medium">{next.leave_type}</p>
									<p className="text-muted-foreground text-xs">
										{formatDate(next.start_date)} – {formatDate(next.end_date)}{" "}
										· {next.total_days} hari kerja
									</p>
								</div>
								<Badge
									variant={
										next.start_date <= data.today ? "default" : "outline"
									}
								>
									{next.start_date <= data.today
										? "Sedang cuti"
										: "Akan datang"}
								</Badge>
							</div>
						) : (
							<p className="text-muted-foreground text-sm">
								Belum ada cuti yang dijadwalkan.
							</p>
						)}
					</section>

					{/* Pengajuan terakhir */}
					<section className="flex flex-col gap-2 rounded-lg border p-4">
						<div className="flex items-center justify-between">
							<h2 className="font-medium">Pengajuan terakhir</h2>
							<Link
								to="/my-leave/requests"
								className="text-primary text-sm hover:underline"
							>
								Lihat semua
							</Link>
						</div>
						{data.recent.length === 0 ? (
							<p className="text-muted-foreground text-sm">
								Belum ada pengajuan.
							</p>
						) : (
							<ul className="grid divide-y">
								{data.recent.map((r) => (
									<li
										key={r.id}
										className="flex items-center justify-between gap-3 py-2 text-sm"
									>
										<div>
											<p className="font-medium">{r.leave_type}</p>
											<p className="text-muted-foreground text-xs">
												{formatDate(r.start_date)} – {formatDate(r.end_date)} ·{" "}
												{r.total_days} hari
											</p>
										</div>
										<LeaveStatusBadge status={r.status} />
									</li>
								))}
							</ul>
						)}
					</section>
				</div>
			</div>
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
