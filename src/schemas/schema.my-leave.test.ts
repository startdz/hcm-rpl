import { describe, expect, it } from "vitest";
import { LeaveRequestCreateSchema } from "./schema.my-leave";

const valid = {
	leave_type_id: "3f2b8c1e-9a4d-4c7e-8f21-6b5d0a9e1c34",
	start_date: "2026-12-07",
	end_date: "2026-12-08",
	reason: "Acara keluarga",
};

describe("LeaveRequestCreateSchema", () => {
	it("menerima data valid", () => {
		expect(LeaveRequestCreateSchema.safeParse(valid).success).toBe(true);
	});

	it("menolak tanggal selesai sebelum tanggal mulai", () => {
		const result = LeaveRequestCreateSchema.safeParse({
			...valid,
			end_date: "2026-12-01",
		});
		expect(result.error?.issues[0].path).toEqual(["end_date"]);
	});

	it("menolak alasan yang hanya spasi", () => {
		const result = LeaveRequestCreateSchema.safeParse({
			...valid,
			reason: "          ",
		});
		expect(result.success).toBe(false);
	});
});
