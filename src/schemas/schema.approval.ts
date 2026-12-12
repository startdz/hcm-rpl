import z from "zod";

export const ApprovalFilterSchema = z.object({
	tab: z.enum(["pending", "history"]).optional().catch(undefined),
	department_id: z.uuid().optional().catch(undefined),
});

export type ApprovalFilter = z.infer<typeof ApprovalFilterSchema>;

export const HrDecisionSchema = z
	.object({
		leave_request_id: z.uuid(),
		decision: z.enum(["APPROVED", "REJECTED", "REVISION"]),
		note: z.string().trim().max(1000, "Maksimal 1000 karakter").optional(),
	})
	.refine((v) => v.decision === "APPROVED" || !!v.note, {
		path: ["note"],
		message: "Catatan wajib diisi untuk penolakan atau permintaan revisi",
	});

export type HrDecisionInput = z.infer<typeof HrDecisionSchema>;
