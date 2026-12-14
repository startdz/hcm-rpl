import z from "zod";

const dateOnly = (msg: string) =>
	z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: msg });

const shape = {
	leave_type_id: z.uuid({ error: "Pilih jenis cuti" }),
	start_date: dateOnly("Tanggal mulai wajib diisi"),
	end_date: dateOnly("Tanggal selesai wajib diisi"),
	reason: z
		.string()
		.trim()
		.min(5, { error: "Alasan minimal 5 karakter" })
		.max(500, { error: "Maksimal 500 karakter" }),
};

const checkRange = (
	v: { start_date: string; end_date: string },
	ctx: z.RefinementCtx,
) => {
	if (v.start_date && v.end_date && v.end_date < v.start_date) {
		ctx.addIssue({
			code: "custom",
			path: ["end_date"],
			message: "Tanggal selesai tidak boleh sebelum tanggal mulai",
		});
	}
};

export const LeaveRequestCreateSchema = z.object(shape).superRefine(checkRange);
export const LeaveRequestResubmitSchema = z
	.object({ id: z.uuid(), ...shape })
	.superRefine(checkRange);

export const MyBalanceFilterSchema = z.object({
	year: z.number().int().min(2000).max(2100).optional(),
});

export type LeaveRequestFormInput = z.input<typeof LeaveRequestCreateSchema>;
export type LeaveRequestCreateInput = z.infer<typeof LeaveRequestCreateSchema>;
export type LeaveRequestResubmitInput = z.infer<
	typeof LeaveRequestResubmitSchema
>;
