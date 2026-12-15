import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ClipboardCheck, Clock3, Users } from "lucide-react";
import { useState } from "react";
import { ApprovalReviewDialog } from "#/components/common/approval-review-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import {
	type ManagerQueueItem,
	managerQueueQueryOptions,
} from "#/hooks/queries/query.approval";
import { formatDate, formatDateTime } from "#/lib/format";

export const ManagerApproval = () => {
	const { data, isPending, isError, error } = useQuery(
		managerQueueQueryOptions(),
	);
	const [selected, setSelected] = useState<ManagerQueueItem | null>(null);

	return (
		<div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6">
			{/* Page header */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-start gap-3">
					<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
						<ClipboardCheck className="size-5" />
					</div>
					<div className="space-y-1">
						<h1 className="font-heading font-bold text-2xl tracking-tight sm:text-3xl">
							Review Pengajuan
						</h1>
						<p className="max-w-2xl text-muted-foreground text-sm leading-relaxed">
							Tinjau pengajuan cuti karyawan di departemen Anda. Pengajuan yang
							disetujui akan diteruskan ke tim HR untuk proses selanjutnya.
						</p>
					</div>
				</div>
				<Badge
					variant="outline"
					className="w-fit gap-1.5 rounded-full px-3 py-1.5"
				>
					<Clock3 className="size-3.5" />
					Tahap 1 · Manager
				</Badge>
			</div>

			{/* Review information */}
			<div className="grid gap-3 sm:grid-cols-2">
				<div className="flex items-center gap-3 rounded-xl border bg-card p-4">
					<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
						<Users className="size-5" />
					</div>
					<div className="min-w-0">
						<p className="font-medium text-sm">Antrean departemen</p>
						<p className="text-muted-foreground text-xs">
							Pengajuan yang menunggu keputusan Anda
						</p>
					</div>
				</div>
				<div className="flex items-center gap-3 rounded-xl border bg-card p-4">
					<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
						<AlertTriangle className="size-5" />
					</div>
					<div className="min-w-0">
						<p className="font-medium text-sm">Periksa potensi bentrok</p>
						<p className="text-muted-foreground text-xs">
							Pastikan jadwal dan sisa jatah cuti telah sesuai
						</p>
					</div>
				</div>
			</div>

			{/* Approval table */}
			<section className="overflow-hidden rounded-xl border bg-card">
				<div className="flex flex-col gap-1 border-b px-4 py-4 sm:px-5">
					<h2 className="font-heading font-semibold text-base">
						Daftar Pengajuan
					</h2>
					<p className="text-muted-foreground text-xs">
						Periksa detail pengajuan sebelum memberikan persetujuan.
					</p>
				</div>

				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow className="bg-muted/50 hover:bg-muted/50">
								<TableHead className="pl-5">Pemohon</TableHead>
								<TableHead>Jenis Cuti</TableHead>
								<TableHead>Periode</TableHead>
								<TableHead className="text-center">Hari</TableHead>
								<TableHead>Sisa Jatah</TableHead>
								<TableHead>Bentrok</TableHead>
								<TableHead>Diajukan</TableHead>
								<TableHead className="pr-5 text-right">Aksi</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isPending && (
								<TableRow>
									<TableCell colSpan={8} className="h-32 text-center">
										<div className="flex flex-col items-center gap-2 text-muted-foreground">
											<div className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
											<span className="text-sm">Memuat data pengajuan...</span>
										</div>
									</TableCell>
								</TableRow>
							)}
							{isError && (
								<TableRow>
									<TableCell colSpan={8} className="h-32 text-center">
										<div className="flex flex-col items-center gap-2 text-destructive">
											<AlertTriangle className="size-5" />
											<span className="text-sm">{error.message}</span>
										</div>
									</TableCell>
								</TableRow>
							)}
							{data?.length === 0 && (
								<TableRow>
									<TableCell colSpan={8} className="h-40 text-center">
										<div className="flex flex-col items-center gap-2">
											<div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
												<ClipboardCheck className="size-5" />
											</div>
											<p className="font-medium text-sm">
												Tidak ada pengajuan tertunda
											</p>
											<p className="text-muted-foreground text-xs">
												Semua pengajuan cuti departemen sudah ditinjau.
											</p>
										</div>
									</TableCell>
								</TableRow>
							)}
							{data?.map((r) => {
								const exceeds = r.balance && r.balance.remaining < r.total_days;
								return (
									<TableRow key={r.id} className="group">
										<TableCell className="py-4 pl-5">
											<span className="font-medium text-foreground">
												{r.employee_name}
											</span>
										</TableCell>
										<TableCell>
											<Badge variant="secondary" className="font-normal">
												{r.leave_type}
											</Badge>
										</TableCell>
										<TableCell className="whitespace-nowrap text-sm">
											{formatDate(r.start_date)} – {formatDate(r.end_date)}
										</TableCell>
										<TableCell className="text-center">
											<span className="font-semibold tabular-nums">
												{r.total_days}
											</span>
										</TableCell>
										<TableCell>
											<span
												className={
													exceeds
														? "font-semibold text-destructive"
														: "font-medium tabular-nums"
												}
											>
												{r.balance ? `${r.balance.remaining} hari` : "–"}
											</span>
										</TableCell>
										<TableCell>
											{r.overlaps.length > 0 ? (
												<Badge variant="destructive" className="gap-1">
													<AlertTriangle className="size-3" />
													{r.overlaps.length} bentrok
												</Badge>
											) : (
												<span className="text-muted-foreground">–</span>
											)}
										</TableCell>
										<TableCell className="whitespace-nowrap text-muted-foreground text-xs">
											{formatDateTime(r.created_at)}
										</TableCell>
										<TableCell className="pr-5 text-right">
											<Button size="sm" onClick={() => setSelected(r)}>
												Tinjau
											</Button>
										</TableCell>
									</TableRow>
								);
							})}
						</TableBody>
					</Table>
				</div>

				<div className="border-t bg-muted/20 px-4 py-3 sm:px-5">
					<p className="text-muted-foreground text-xs">
						Gulir tabel secara horizontal untuk melihat seluruh informasi
						pengajuan.
					</p>
				</div>
			</section>

			<ApprovalReviewDialog item={selected} onClose={() => setSelected(null)} />
		</div>
	);
};
