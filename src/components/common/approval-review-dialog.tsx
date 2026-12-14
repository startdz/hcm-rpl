import { useState } from "react";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { Label } from "#/components/ui/label";
import { Textarea } from "#/components/ui/textarea";
import { useManagerDecisionMutation } from "#/hooks/mutations/mutation.approval";
import type { ManagerQueueItem } from "#/hooks/queries/query.approval";
import { formatDate, formatDateTime } from "#/lib/format";
import {
	type ManagerDecision,
	ManagerDecisionFormSchema,
} from "#/schemas/schema.approval";
import {
	APPROVAL_DECISION_LABEL,
	APPROVAL_LEVEL_LABEL,
} from "#/schemas/schema.leave-request";
import { LeaveStatusBadge } from "./leave-status-badge";

type Props = {
	item: ManagerQueueItem | null;
	onClose: () => void;
};

export function ApprovalReviewDialog({ item, onClose }: Props) {
	return (
		<Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
				<DialogHeader>
					<DialogTitle>Tinjau Pengajuan Cuti</DialogTitle>
					<DialogDescription>
						Keputusan Anda adalah persetujuan tahap pertama.
					</DialogDescription>
				</DialogHeader>
				{item && <ReviewBody key={item.id} item={item} onDone={onClose} />}
			</DialogContent>
		</Dialog>
	);
}

function ReviewBody({
	item,
	onDone,
}: {
	item: ManagerQueueItem;
	onDone: () => void;
}) {
	const mutation = useManagerDecisionMutation();
	const [note, setNote] = useState("");
	const [error, setError] = useState<string | null>(null);

	const submit = async (decision: ManagerDecision) => {
		const parsed = ManagerDecisionFormSchema.safeParse({ decision, note });
		if (!parsed.success) {
			setError(parsed.error.issues[0]?.message ?? "Input tidak valid");
			return;
		}
		setError(null);

		try {
			await mutation.mutateAsync({ data: { id: item.id, ...parsed.data } });
			onDone();
		} catch {
			// error sudah ditampilkan oleh mutation
		}
	};

	const exceeds = item.balance && item.balance.remaining < item.total_days;

	return (
		<div className="grid gap-5 text-sm">
			<dl className="grid grid-cols-[8rem_1fr] gap-x-3 gap-y-2">
				<dt className="text-muted-foreground">Pemohon</dt>
				<dd className="font-medium">{item.employee_name}</dd>

				<dt className="text-muted-foreground">Jenis cuti</dt>
				<dd>{item.leave_type}</dd>

				<dt className="text-muted-foreground">Periode</dt>
				<dd>
					{formatDate(item.start_date)} – {formatDate(item.end_date)} (
					{item.total_days} hari)
				</dd>

				<dt className="text-muted-foreground">Sisa jatah</dt>
				<dd className={exceeds ? "font-medium text-destructive" : ""}>
					{item.balance
						? `${item.balance.remaining} hari (terpakai ${item.balance.used} dari ${item.balance.quota})${exceeds ? " — melebihi sisa jatah" : ""}`
						: "Belum ada data jatah"}
				</dd>

				<dt className="text-muted-foreground">Diajukan</dt>
				<dd>{formatDateTime(item.created_at)}</dd>

				<dt className="text-muted-foreground">Alasan</dt>
				<dd className="whitespace-pre-wrap">{item.reason}</dd>
			</dl>

			<div>
				<h3 className="mb-2 font-medium">Jadwal bertabrakan di department</h3>
				{item.overlaps.length === 0 ? (
					<p className="text-muted-foreground">Tidak ada yang bertabrakan.</p>
				) : (
					<ul className="grid gap-2 rounded-lg border border-destructive/40 p-3">
						{item.overlaps.map((o) => (
							<li
								key={o.id}
								className="flex items-center justify-between gap-3"
							>
								<span>
									<span className="font-medium">{o.employee_name}</span>{" "}
									<span className="text-muted-foreground">
										{formatDate(o.start_date)} – {formatDate(o.end_date)}
									</span>
								</span>
								<LeaveStatusBadge status={o.status} />
							</li>
						))}
					</ul>
				)}
			</div>

			{item.history.length > 0 && (
				<div>
					<h3 className="mb-2 font-medium">Riwayat sebelumnya</h3>
					<ol className="grid gap-2 border-l pl-4">
						{item.history.map((h, i) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: riwayat statis, urutan tetap
							<li key={i}>
								<p>
									<span className="font-medium">{h.approver_name}</span>{" "}
									<span className="text-muted-foreground">
										({APPROVAL_LEVEL_LABEL[h.level]})
									</span>{" "}
									{APPROVAL_DECISION_LABEL[h.decision].toLowerCase()}
								</p>
								{h.note && <p className="text-muted-foreground">"{h.note}"</p>}
								<p className="text-muted-foreground text-xs">
									{formatDateTime(h.created_at)}
								</p>
							</li>
						))}
					</ol>
				</div>
			)}

			<div className="grid gap-2">
				<Label htmlFor="note">Catatan</Label>
				<Textarea
					id="note"
					rows={3}
					placeholder="Wajib diisi jika menolak atau meminta revisi"
					value={note}
					onChange={(e) => setNote(e.target.value)}
				/>
				{error && <p className="text-destructive text-sm">{error}</p>}
			</div>

			<div className="flex flex-wrap justify-end gap-2">
				<Button
					variant="destructive"
					disabled={mutation.isPending}
					onClick={() => submit("REJECTED")}
				>
					Tolak
				</Button>
				<Button
					variant="outline"
					disabled={mutation.isPending}
					onClick={() => submit("REVISION")}
				>
					Minta Revisi
				</Button>
				<Button
					disabled={mutation.isPending}
					onClick={() => submit("APPROVED")}
				>
					Setujui
				</Button>
			</div>
		</div>
	);
}
