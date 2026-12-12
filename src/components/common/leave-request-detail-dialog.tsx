import { useQuery } from "@tanstack/react-query";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { leaveRequestDetailQueryOptions } from "#/hooks/queries/query.leave-request";
import { formatDate, formatDateTime } from "#/lib/format";
import {
	APPROVAL_DECISION_LABEL,
	APPROVAL_LEVEL_LABEL,
} from "#/schemas/schema.leave-request";
import { LeaveStatusBadge } from "./leave-status-badge";

type Props = { id: string | null; onClose: () => void };

export function LeaveRequestDetailDialog({ id, onClose }: Props) {
	return (
		<Dialog open={id !== null} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>Detail Pengajuan Cuti</DialogTitle>
					<DialogDescription>Hanya untuk dilihat.</DialogDescription>
				</DialogHeader>
				{id && <Detail id={id} />}
			</DialogContent>
		</Dialog>
	);
}

function Detail({ id }: { id: string }) {
	const { data, isPending, isError, error } = useQuery(
		leaveRequestDetailQueryOptions(id),
	);

	if (isPending)
		return <p className="text-muted-foreground text-sm">Memuat...</p>;
	if (isError)
		return <p className="text-destructive text-sm">{error.message}</p>;

	return (
		<div className="grid gap-5 text-sm">
			<dl className="grid grid-cols-[8rem_1fr] gap-x-3 gap-y-2">
				<dt className="text-muted-foreground">Pemohon</dt>
				<dd className="font-medium">{data.employee_name}</dd>

				<dt className="text-muted-foreground">Department</dt>
				<dd>{data.department}</dd>

				<dt className="text-muted-foreground">Jenis cuti</dt>
				<dd>{data.leave_type}</dd>

				<dt className="text-muted-foreground">Periode</dt>
				<dd>
					{formatDate(data.start_date)} – {formatDate(data.end_date)} (
					{data.total_days} hari)
				</dd>

				<dt className="text-muted-foreground">Status</dt>
				<dd>
					<LeaveStatusBadge status={data.status} />
				</dd>

				<dt className="text-muted-foreground">Diajukan</dt>
				<dd>{formatDateTime(data.created_at)}</dd>

				<dt className="text-muted-foreground">Alasan</dt>
				<dd className="whitespace-pre-wrap">{data.reason}</dd>
			</dl>

			<div>
				<h3 className="mb-2 font-medium">Riwayat keputusan</h3>
				{data.approvals.length === 0 ? (
					<p className="text-muted-foreground">Belum ada keputusan.</p>
				) : (
					<ol className="grid gap-3 border-l pl-4">
						{data.approvals.map((a) => (
							<li key={a.id}>
								<p>
									<span className="font-medium">{a.approver_name}</span>{" "}
									<span className="text-muted-foreground">
										({APPROVAL_LEVEL_LABEL[a.level]})
									</span>{" "}
									{APPROVAL_DECISION_LABEL[a.decision].toLowerCase()}
								</p>
								{a.note && <p className="text-muted-foreground">"{a.note}"</p>}
								<p className="text-muted-foreground text-xs">
									{formatDateTime(a.created_at)}
								</p>
							</li>
						))}
					</ol>
				)}
			</div>
		</div>
	);
}
