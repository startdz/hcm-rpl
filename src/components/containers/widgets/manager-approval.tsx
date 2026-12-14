import { useQuery } from "@tanstack/react-query";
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
		<div className="flex flex-col gap-4 p-4">
			<div>
				<h1 className="font-semibold text-xl">Review Pengajuan</h1>
				<p className="text-muted-foreground text-sm">
					Pengajuan cuti karyawan di department Anda yang menunggu persetujuan
					tahap pertama. Yang Anda setujui diteruskan ke HR.
				</p>
			</div>

			<div className="rounded-lg border">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Pemohon</TableHead>
							<TableHead>Jenis Cuti</TableHead>
							<TableHead>Periode</TableHead>
							<TableHead>Hari</TableHead>
							<TableHead>Sisa Jatah</TableHead>
							<TableHead>Bentrok</TableHead>
							<TableHead>Diajukan</TableHead>
							<TableHead className="text-right">Aksi</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{isPending && (
							<TableRow>
								<TableCell
									colSpan={8}
									className="text-center text-muted-foreground"
								>
									Memuat data...
								</TableCell>
							</TableRow>
						)}
						{isError && (
							<TableRow>
								<TableCell colSpan={8} className="text-center text-destructive">
									{error.message}
								</TableCell>
							</TableRow>
						)}
						{data?.length === 0 && (
							<TableRow>
								<TableCell
									colSpan={8}
									className="text-center text-muted-foreground"
								>
									Tidak ada pengajuan yang menunggu review.
								</TableCell>
							</TableRow>
						)}
						{data?.map((r) => {
							const exceeds = r.balance && r.balance.remaining < r.total_days;
							return (
								<TableRow key={r.id}>
									<TableCell className="font-medium">
										{r.employee_name}
									</TableCell>
									<TableCell>{r.leave_type}</TableCell>
									<TableCell className="whitespace-nowrap">
										{formatDate(r.start_date)} – {formatDate(r.end_date)}
									</TableCell>
									<TableCell>{r.total_days}</TableCell>
									<TableCell
										className={exceeds ? "font-medium text-destructive" : ""}
									>
										{r.balance ? `${r.balance.remaining} hari` : "–"}
									</TableCell>
									<TableCell>
										{r.overlaps.length > 0 ? (
											<Badge variant="destructive">
												{r.overlaps.length} bentrok
											</Badge>
										) : (
											<span className="text-muted-foreground">–</span>
										)}
									</TableCell>
									<TableCell className="whitespace-nowrap text-muted-foreground">
										{formatDateTime(r.created_at)}
									</TableCell>
									<TableCell className="text-right">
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

			<ApprovalReviewDialog item={selected} onClose={() => setSelected(null)} />
		</div>
	);
};
