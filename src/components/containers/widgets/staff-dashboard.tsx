import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
	ArrowRight,
	CalendarDays,
	CheckCircle2,
	Clock3,
	FileText,
	Mail,
	MapPin,
	Phone,
	UserRound,
	Users,
	XCircle,
} from "lucide-react";
import type { ReactNode } from "react";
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
			<div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 p-4 sm:p-6 lg:p-8">
				<div className="h-28 animate-pulse rounded-xl bg-muted" />
				<div className="grid gap-3 sm:grid-cols-3">
					{[1, 2, 3].map((i) => (
						<div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />
					))}
				</div>
				<div className="h-52 animate-pulse rounded-xl bg-muted" />
			</div>
		);
	}

	if (isError) {
		return (
			<div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
				<div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
					<XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
					<div>
						<p className="text-sm font-semibold text-destructive">
							Gagal memuat dashboard
						</p>
						<p className="mt-1 text-sm text-muted-foreground">
							{error.message}
						</p>
					</div>
				</div>
			</div>
		);
	}

	const { profile: p, stats, next_leave: next } = data;

	return (
		<div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 p-4 sm:p-6 lg:p-8">
			{/* Welcome header */}
			<header className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
				<div className="flex items-center gap-4">
					<div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:size-14">
						<UserRound className="size-6 sm:size-7" />
					</div>
					<div className="min-w-0">
						<p className="text-xs font-medium text-muted-foreground">
							EMPLOYEE PORTAL
						</p>
						<h1 className="mt-1 truncate text-xl font-semibold tracking-tight sm:text-2xl">
							Halo, {p?.name ?? "Karyawan"}!
						</h1>
						<p className="mt-1 text-sm text-muted-foreground">
							{p && `${p.department} · `}Per {formatDate(data.today)}
						</p>
					</div>
				</div>

				<Button render={<Link to="/my-leave/new" />} className="gap-2">
					<CalendarDays className="size-4" />
					Ajukan Cuti
				</Button>
			</header>

			{/* Revision notification */}
			{stats.revision > 0 && (
				<Link
					to="/my-leave/requests"
					className="group flex items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 transition-colors hover:bg-destructive/10"
				>
					<div className="flex min-w-0 items-center gap-3">
						<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
							<FileText className="size-5" />
						</div>
						<div className="min-w-0">
							<p className="text-sm font-semibold">
								Ada {stats.revision} pengajuan perlu diperbaiki
							</p>
							<p className="mt-0.5 text-xs text-muted-foreground">
								Periksa pengajuan Anda dan lakukan perbaikan yang diperlukan.
							</p>
						</div>
					</div>
					<ArrowRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
				</Link>
			)}

			{/* Leave balances */}
			<section className="flex flex-col gap-3">
				<div className="flex flex-wrap items-end justify-between gap-2">
					<div>
						<h2 className="text-base font-semibold tracking-tight">
							Jatah cuti
						</h2>
						<p className="mt-1 text-xs text-muted-foreground">
							Ringkasan saldo cuti tahun {data.year}.
						</p>
					</div>
					<Link
						to="/my-leave/balance"
						className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
					>
						Lihat detail
						<ArrowRight className="size-3.5" />
					</Link>
				</div>

				{data.balances.length === 0 ? (
					<div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-10 text-center">
						<CalendarDays className="size-8 text-muted-foreground/50" />
						<p className="text-sm font-medium">Belum ada data jatah cuti</p>
						<p className="text-xs text-muted-foreground">
							Data saldo cuti tahun {data.year} belum tersedia.
						</p>
					</div>
				) : (
					<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
						{data.balances.map((b) => (
							<Link
								key={b.leave_type_id}
								to="/my-leave/balance"
								className="group flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm transition-all hover:border-primary/40 hover:shadow-md sm:p-5"
							>
								<div className="flex items-center justify-between gap-3">
									<div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
										<CalendarDays className="size-5" />
									</div>
									<ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
								</div>

								<div>
									<p className="text-sm font-medium text-muted-foreground">
										{b.leave_type}
									</p>
									<div className="mt-1 flex flex-wrap items-baseline gap-1.5">
										<span
											className={`text-3xl font-semibold tracking-tight tabular-nums ${b.available <= 0 ? "text-destructive" : ""}`}
										>
											{b.available}
										</span>
										<span className="text-sm text-muted-foreground">
											hari tersedia
										</span>
										<span className="text-xs text-muted-foreground">
											/ {b.quota} hari
										</span>
									</div>
								</div>

								<div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
									<span>
										Terpakai{" "}
										<strong className="font-medium text-foreground">
											{b.used}
										</strong>
									</span>
									<span>
										Menunggu{" "}
										<strong className="font-medium text-foreground">
											{b.pending}
										</strong>
									</span>
								</div>
							</Link>
						))}
					</div>
				)}
			</section>

			{/* Request statistics */}
			<section className="flex flex-col gap-3">
				<div>
					<h2 className="text-base font-semibold tracking-tight">
						Ringkasan pengajuan
					</h2>
					<p className="mt-1 text-xs text-muted-foreground">
						Status pengajuan cuti tahun {data.year}.
					</p>
				</div>

				<div className="grid gap-3 sm:grid-cols-3">
					<Stat
						label="Menunggu keputusan"
						value={stats.waiting}
						icon={<Clock3 className="size-5" />}
						variant="warning"
					/>
					<Stat
						label="Disetujui"
						value={stats.approved}
						icon={<CheckCircle2 className="size-5" />}
						variant="success"
					/>
					<Stat
						label="Ditolak"
						value={stats.rejected}
						icon={<XCircle className="size-5" />}
						variant="danger"
					/>
				</div>
			</section>

			{/* Profile and leave activity */}
			<div className="grid gap-5 lg:grid-cols-2">
				{/* Employee profile */}
				<section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
					<div className="flex items-center gap-3 border-b border-border px-4 py-4 sm:px-5">
						<div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
							<UserRound className="size-4" />
						</div>
						<div>
							<h2 className="text-sm font-semibold">Identitas karyawan</h2>
							<p className="text-xs text-muted-foreground">
								Informasi profil pribadi Anda.
							</p>
						</div>
					</div>

					<div className="p-4 sm:p-5">
						{p ? (
							<dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<ProfileField label="Nama lengkap" value={p.name} />
								<ProfileField label="Department" value={p.department} />
								<ProfileField
									label="Email"
									value={p.email ?? "–"}
									icon={<Mail className="size-3.5" />}
								/>
								<ProfileField
									label="Username"
									value={p.username ? `@${p.username}` : "–"}
								/>
								<ProfileField
									label="Telepon"
									value={p.phone}
									icon={<Phone className="size-3.5" />}
								/>
								<ProfileField
									label="Jenis kelamin"
									value={GENDER_LABEL[p.gender]}
								/>
								<ProfileField
									label="Tanggal lahir"
									value={formatDate(p.date_birth)}
								/>
								<div className="flex flex-col gap-1.5 sm:col-span-2">
									<span className="text-xs text-muted-foreground">Alamat</span>
									<div className="flex items-start gap-2 text-sm">
										<MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
										<span className="whitespace-pre-wrap">{p.address}</span>
									</div>
								</div>
							</dl>
						) : (
							<div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
								<Users className="size-7 text-muted-foreground/50" />
								<p className="text-sm text-muted-foreground">
									Data karyawan tidak ditemukan.
								</p>
							</div>
						)}
					</div>

					<div className="border-t border-border bg-muted/30 px-4 py-3 sm:px-5">
						<p className="text-xs text-muted-foreground">
							Perubahan data pribadi dilakukan oleh Admin.
						</p>
					</div>
				</section>

				{/* Leave information */}
				<div className="flex flex-col gap-5">
					{/* Next leave */}
					<section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
						<div className="flex items-center gap-3">
							<div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
								<CalendarDays className="size-4" />
							</div>
							<div>
								<h2 className="text-sm font-semibold">Cuti berikutnya</h2>
								<p className="text-xs text-muted-foreground">
									Jadwal cuti Anda.
								</p>
							</div>
						</div>

						{next ? (
							<div className="flex flex-col gap-3 rounded-lg bg-muted/40 p-3 sm:p-4">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<p className="font-semibold text-sm">{next.leave_type}</p>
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
								<div>
									<p className="text-sm text-muted-foreground">
										{formatDate(next.start_date)} – {formatDate(next.end_date)}
									</p>
									<p className="mt-1 text-xs text-muted-foreground">
										{next.total_days} hari kerja
									</p>
								</div>
							</div>
						) : (
							<div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border py-7 text-center">
								<CalendarDays className="size-7 text-muted-foreground/50" />
								<p className="text-sm text-muted-foreground">
									Belum ada cuti yang dijadwalkan.
								</p>
							</div>
						)}
					</section>

					{/* Recent requests */}
					<section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
						<div className="flex items-center justify-between gap-3">
							<div>
								<h2 className="text-sm font-semibold">Pengajuan terakhir</h2>
								<p className="mt-1 text-xs text-muted-foreground">
									Aktivitas pengajuan cuti Anda.
								</p>
							</div>
							<Link
								to="/my-leave/requests"
								className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline"
							>
								Lihat semua
								<ArrowRight className="size-3.5" />
							</Link>
						</div>

						{data.recent.length === 0 ? (
							<div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border py-7 text-center">
								<FileText className="size-7 text-muted-foreground/50" />
								<p className="text-sm text-muted-foreground">
									Belum ada pengajuan.
								</p>
							</div>
						) : (
							<ul className="divide-y divide-border">
								{data.recent.map((r) => (
									<li
										key={r.id}
										className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
									>
										<div className="min-w-0">
											<p className="truncate text-sm font-medium">
												{r.leave_type}
											</p>
											<p className="mt-1 text-xs text-muted-foreground">
												{formatDate(r.start_date)} – {formatDate(r.end_date)}
											</p>
											<p className="mt-1 text-xs text-muted-foreground">
												{r.total_days} hari
											</p>
										</div>
										<div className="shrink-0">
											<LeaveStatusBadge status={r.status} />
										</div>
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

function Stat({
	label,
	value,
	icon,
	variant = "default",
}: {
	label: string;
	value: number;
	icon: ReactNode;
	variant?: "default" | "success" | "warning" | "danger";
}) {
	const variants = {
		default: "bg-muted text-muted-foreground",
		success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
		warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
		danger: "bg-destructive/10 text-destructive",
	};

	return (
		<div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
			<div className="min-w-0">
				<p className="text-sm text-muted-foreground">{label}</p>
				<p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
					{value.toLocaleString("id-ID")}
				</p>
			</div>
			<div
				className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${variants[variant]}`}
			>
				{icon}
			</div>
		</div>
	);
}

function ProfileField({
	label,
	value,
	icon,
}: {
	label: string;
	value: string;
	icon?: ReactNode;
}) {
	return (
		<div className="flex min-w-0 flex-col gap-1.5">
			<span className="text-xs text-muted-foreground">{label}</span>
			<div className="flex min-w-0 items-center gap-2 text-sm font-medium">
				{icon && <span className="shrink-0 text-muted-foreground">{icon}</span>}
				<span className="wrap-break-word">{value}</span>
			</div>
		</div>
	);
}
