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

export const MANAGER_DECISIONS = ["APPROVED", "REJECTED", "REVISION"] as const;
export type ManagerDecision = (typeof MANAGER_DECISIONS)[number];

const decisionShape = {
	decision: z.enum(MANAGER_DECISIONS),
	note: z.string().trim().max(500, { error: "Maksimal 500 karakter" }),
};

// tolak / minta revisi wajib disertai alasan
const requireNote = (
	v: { decision: ManagerDecision; note: string },
	ctx: z.RefinementCtx,
) => {
	if (v.decision !== "APPROVED" && v.note.length < 5) {
		ctx.addIssue({
			code: "custom",
			path: ["note"],
			message:
				"Catatan wajib diisi (minimal 5 karakter) untuk menolak atau meminta revisi",
		});
	}
};

export const ManagerDecisionFormSchema = z
	.object(decisionShape)
	.superRefine(requireNote);

export const ManagerDecisionSchema = z
	.object({ id: z.uuid(), ...decisionShape })
	.superRefine(requireNote);

export type ManagerDecisionInput = z.infer<typeof ManagerDecisionSchema>;
