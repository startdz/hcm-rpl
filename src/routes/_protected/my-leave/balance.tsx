import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import {
	ArrowRight,
	CalendarDays,
	CheckCircle2,
	Clock3,
	Info,
	Wallet,
} from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { myBalancesQueryOptions } from "#/hooks/queries/query.my-leave";

export const Route = createFileRoute("/_protected/my-leave/balance")({
	beforeLoad: ({ context }) => {
		if (!["STAFF", "MANAGER"].includes(context.user.role)) {
			throw redirect({ to: "/dashboard" });
		}
	},
	component: BalancePage,
});

const selectClass =
	"h-10 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30 sm:w-auto";

function BalancePage() {
	const [year, setYear] = useState<number | undefined>();
	const { data, isPending, isError, error } = useQuery(
		myBalancesQueryOptions(year),
	);

	const totalQuota =
		data?.balances.reduce((total, b) => total + b.quota, 0) ?? 0;
	const totalUsed = data?.balances.reduce((total, b) => total + b.used, 0) ?? 0;
	const totalPending =
		data?.balances.reduce((total, b) => total + b.pending, 0) ?? 0;
	const totalAvailable =
		data?.balances.reduce((total, b) => total + b.available, 0) ?? 0;

	return (
		<div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 p-4 sm:p-6 lg:p-8">
			{/* Page heading */}
			<header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-start gap-3">
					<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
						<Wallet className="size-5" />
					</div>
					<div className="min-w-0">
						<h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
							Sisa Cuti
						</h1>
						<p className="mt-1 max-w-2xl text-sm text-muted-foreground">
							Pantau kuota, pemakaian, dan sisa jatah cuti Anda berdasarkan
							jenis cuti.
						</p>
					</div>
				</div>

				<Button render={<Link to="/my-leave/new" />} className="gap-2">
					<CalendarDays className="size-4" />
					Ajukan Cuti
				</Button>
			</header>

			{/* Summary */}
			{data && (
				<section className="flex flex-col gap-3">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<div>
							<h2 className="text-base font-semibold tracking-tight">
								Ringkasan saldo
							</h2>
							<p className="mt-1 text-xs text-muted-foreground">
								Akumulasi seluruh jenis cuti pada tahun {data.year}.
							</p>
						</div>

						{data.available_years.length > 1 && (
							<div className="flex flex-col gap-1.5">
								<label
									htmlFor="balance-year"
									className="text-xs font-medium text-muted-foreground"
								>
									Tahun laporan
								</label>
								<select
									id="balance-year"
									aria-label="Tahun"
									className={selectClass}
									value={data.year}
									onChange={(e) => setYear(Number(e.target.value))}
								>
									{data.available_years.map((y) => (
										<option key={y} value={y}>
											{y}
										</option>
									))}
								</select>
							</div>
						)}
					</div>

					<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
						<SummaryCard
							label="Total kuota"
							value={totalQuota}
							icon={<Wallet className="size-5" />}
							variant="default"
						/>
						<SummaryCard
							label="Sudah terpakai"
							value={totalUsed}
							icon={<CheckCircle2 className="size-5" />}
							variant="success"
						/>
						<SummaryCard
							label="Menunggu keputusan"
							value={totalPending}
							icon={<Clock3 className="size-5" />}
							variant="warning"
						/>
						<SummaryCard
							label="Total tersedia"
							value={totalAvailable}
							icon={<CalendarDays className="size-5" />}
							variant="primary"
						/>
					</div>
				</section>
			)}

			{/* Balance table */}
			<section className="flex flex-col gap-3">
				<div>
					<h2 className="text-base font-semibold tracking-tight">
						Rincian jatah cuti
					</h2>
					<p className="mt-1 text-xs text-muted-foreground">
						Detail saldo berdasarkan masing-masing jenis cuti.
					</p>
				</div>

				<div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow className="bg-muted/50 hover:bg-muted/50">
									<TableHead className="min-w-[180px] font-semibold">
										Jenis cuti
									</TableHead>
									<TableHead className="min-w-[100px] text-right font-semibold">
										Kuota
									</TableHead>
									<TableHead className="min-w-[110px] text-right font-semibold">
										Terpakai
									</TableHead>
									<TableHead className="min-w-[110px] text-right font-semibold">
										Menunggu
									</TableHead>
									<TableHead className="min-w-[120px] text-right font-semibold">
										Tersedia
									</TableHead>
								</TableRow>
							</TableHeader>

							<TableBody>
								{isPending && (
									<TableRow>
										<TableCell colSpan={5} className="h-32">
											<div className="flex items-center justify-center gap-3 text-sm text-muted-foreground">
												<div className="size-4 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary" />
												Memuat data saldo cuti...
											</div>
										</TableCell>
									</TableRow>
								)}

								{isError && (
									<TableRow>
										<TableCell colSpan={5} className="h-28">
											<div className="flex flex-col items-center justify-center gap-2 text-center">
												<Info className="size-5 text-destructive" />
												<p className="text-sm text-destructive">
													{error.message}
												</p>
											</div>
										</TableCell>
									</TableRow>
								)}

								{data?.balances.length === 0 && (
									<TableRow>
										<TableCell colSpan={5} className="h-36">
											<div className="flex flex-col items-center justify-center gap-2 text-center">
												<div className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
													<CalendarDays className="size-5" />
												</div>
												<p className="text-sm font-medium">
													Belum ada data jatah cuti
												</p>
												<p className="text-xs text-muted-foreground">
													Belum ada data jatah untuk tahun {data.year}.
												</p>
											</div>
										</TableCell>
									</TableRow>
								)}

								{data?.balances.map((b) => (
									<TableRow key={b.leave_type_id}>
										<TableCell>
											<div className="flex items-center gap-3">
												<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
													<CalendarDays className="size-4" />
												</div>
												<span className="font-medium">{b.leave_type}</span>
											</div>
										</TableCell>
										<TableCell className="text-right tabular-nums">
											{b.quota}
										</TableCell>
										<TableCell className="text-right tabular-nums">
											{b.used}
										</TableCell>
										<TableCell className="text-right tabular-nums">
											{b.pending > 0 ? (
												<span className="font-medium text-amber-600 dark:text-amber-400">
													{b.pending}
												</span>
											) : (
												<span className="text-muted-foreground">0</span>
											)}
										</TableCell>
										<TableCell className="text-right">
											<span
												className={`font-semibold tabular-nums ${b.available <= 0 ? "text-destructive" : "text-foreground"}`}
											>
												{b.available}
											</span>
											<span className="ml-1 text-xs text-muted-foreground">
												hari
											</span>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>

					{data && (
						<div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/30 px-4 py-3">
							<p className="text-xs text-muted-foreground">
								{data.balances.length} jenis cuti
							</p>
							<p className="text-xs text-muted-foreground">Tahun {data.year}</p>
						</div>
					)}
				</div>
			</section>

			{/* Explanation */}
			<div className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-4">
				<div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background text-muted-foreground">
					<Info className="size-4" />
				</div>
				<div className="min-w-0">
					<p className="text-sm font-medium">Informasi saldo cuti</p>
					<p className="mt-1 text-xs leading-relaxed text-muted-foreground">
						Satuan saldo menggunakan hari kerja (Senin–Jumat). Menunggu adalah
						cuti yang sudah diajukan tetapi belum diputuskan. Jatah tersebut
						ditahan sementara agar tidak terpakai dua kali.
					</p>
				</div>
			</div>

			{/* Quick action */}
			<div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
				<div>
					<p className="text-sm font-semibold">Butuh mengajukan cuti?</p>
					<p className="mt-1 text-xs text-muted-foreground">
						Buat pengajuan cuti baru melalui portal karyawan.
					</p>
				</div>
				<Button
					render={<Link to="/my-leave/new" />}
					variant="outline"
					className="gap-2"
				>
					Buat pengajuan
					<ArrowRight className="size-4" />
				</Button>
			</div>
		</div>
	);
}

function SummaryCard({
	label,
	value,
	icon,
	variant = "default",
}: {
	label: string;
	value: number;
	icon: React.ReactNode;
	variant?: "default" | "success" | "warning" | "primary";
}) {
	const variants = {
		default: "bg-muted text-muted-foreground",
		success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
		warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
		primary: "bg-primary/10 text-primary",
	};

	return (
		<div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
			<div className="min-w-0">
				<p className="text-sm text-muted-foreground">{label}</p>
				<p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
					{value.toLocaleString("id-ID")}
					<span className="ml-1.5 text-xs font-normal text-muted-foreground">
						hari
					</span>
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
