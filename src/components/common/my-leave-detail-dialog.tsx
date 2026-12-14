import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import type { MyLeaveRequestItem } from "#/hooks/queries/query.my-leave";
import { formatDate, formatDateTime } from "#/lib/format";
import {
	APPROVAL_DECISION_LABEL,
	APPROVAL_LEVEL_LABEL,
} from "#/schemas/schema.leave-request";
import { LeaveStatusBadge } from "./leave-status-badge";

type Props = { item: MyLeaveRequestItem | null; onClose: () => void };

export function MyLeaveDetailDialog({ item, onClose }: Props) {
	return (
		<Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>Detail Pengajuan</DialogTitle>
					<DialogDescription>Status dan riwayat keputusan.</DialogDescription>
				</DialogHeader>

				{item && (
					<div className="grid gap-5 text-sm">
						<dl className="grid grid-cols-[8rem_1fr] gap-x-3 gap-y-2">
							<dt className="text-muted-foreground">Jenis cuti</dt>
							<dd className="font-medium">{item.leave_type.name}</dd>
							<dt className="text-muted-foreground">Periode</dt>
							<dd>
								{formatDate(item.start_date)} – {formatDate(item.end_date)} (
								{item.total_days} hari kerja)
							</dd>
							<dt className="text-muted-foreground">Status</dt>
							<dd>
								<LeaveStatusBadge status={item.status} />
							</dd>
							<dt className="text-muted-foreground">Diajukan</dt>
							<dd>{formatDateTime(item.created_at)}</dd>
							<dt className="text-muted-foreground">Alasan</dt>
							<dd className="whitespace-pre-wrap">{item.reason}</dd>
						</dl>

						<div>
							<h3 className="mb-2 font-medium">Riwayat keputusan</h3>
							{item.history.length === 0 ? (
								<p className="text-muted-foreground">Belum ada keputusan.</p>
							) : (
								<ol className="grid gap-3 border-l pl-4">
									{item.history.map((h, i) => (
										// biome-ignore lint/suspicious/noArrayIndexKey: riwayat statis
										<li key={i}>
											<p>
												<span className="font-medium">{h.approver_name}</span>{" "}
												<span className="text-muted-foreground">
													({APPROVAL_LEVEL_LABEL[h.level]})
												</span>{" "}
												{APPROVAL_DECISION_LABEL[h.decision].toLowerCase()}
											</p>
											{h.note && (
												<p className="text-muted-foreground">"{h.note}"</p>
											)}
											<p className="text-muted-foreground text-xs">
												{formatDateTime(h.created_at)}
											</p>
										</li>
									))}
								</ol>
							)}
						</div>
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
}
