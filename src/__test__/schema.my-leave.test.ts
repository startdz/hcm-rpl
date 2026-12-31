import { describe, expect, it } from "vitest";
import {
	LeaveRequestCreateSchema,
	LeaveRequestResubmitSchema,
} from "#/schemas/schema.my-leave";

const valid = {
	leave_type_id: "3f2b8d9e-1c4a-4b7e-9a65-2d8f0c1e7a11",
	start_date: "2026-12-14",
	end_date: "2026-12-18",
	reason: "Keperluan keluarga",
};

describe("LeaveRequestCreateSchema", () => {
	it("menerima input yang valid", () => {
		expect(LeaveRequestCreateSchema.safeParse(valid).success).toBe(true);
	});

	it("menerima satu hari (mulai = selesai)", () => {
		const r = LeaveRequestCreateSchema.safeParse({
			...valid,
			end_date: valid.start_date,
		});
		expect(r.success).toBe(true);
	});

	it("menolak tanggal selesai sebelum tanggal mulai, pesan di field end_date", () => {
		const r = LeaveRequestCreateSchema.safeParse({
			...valid,
			end_date: "2026-12-10",
		});

		expect(r.success).toBe(false);
		if (!r.success) {
			expect(r.error.issues[0].path).toEqual(["end_date"]);
			expect(r.error.issues[0].message).toBe(
				"Tanggal selesai tidak boleh sebelum tanggal mulai",
			);
		}
	});

	it("menolak alasan terlalu pendek, juga bila hanya berisi spasi", () => {
		expect(
			LeaveRequestCreateSchema.safeParse({ ...valid, reason: "ok" }).success,
		).toBe(false);
		expect(
			LeaveRequestCreateSchema.safeParse({ ...valid, reason: "      " })
				.success,
		).toBe(false);
	});

	it("menolak alasan lebih dari 500 karakter", () => {
		const r = LeaveRequestCreateSchema.safeParse({
			...valid,
			reason: "a".repeat(501),
		});
		expect(r.success).toBe(false);
	});

	it("menolak format tanggal selain YYYY-MM-DD", () => {
		expect(
			LeaveRequestCreateSchema.safeParse({ ...valid, start_date: "14/12/2026" })
				.success,
		).toBe(false);
		expect(
			LeaveRequestCreateSchema.safeParse({ ...valid, start_date: "" }).success,
		).toBe(false);
	});

	it("menolak tanggal yang tidak ada di kalender (tidak digeser diam-diam)", () => {
		expect(
			LeaveRequestCreateSchema.safeParse({
				...valid,
				start_date: "2026-02-30",
				end_date: "2026-03-05",
			}).success,
		).toBe(false);
		expect(
			LeaveRequestCreateSchema.safeParse({ ...valid, start_date: "2026-13-01" })
				.success,
		).toBe(false);
	});

	it("menolak jenis cuti yang bukan UUID", () => {
		expect(
			LeaveRequestCreateSchema.safeParse({ ...valid, leave_type_id: "" })
				.success,
		).toBe(false);
	});

	it("alasan dipangkas (trim)", () => {
		const r = LeaveRequestCreateSchema.parse({
			...valid,
			reason: "  Acara keluarga  ",
		});
		expect(r.reason).toBe("Acara keluarga");
	});
});

describe("LeaveRequestResubmitSchema", () => {
	it("mewajibkan id berupa UUID", () => {
		expect(
			LeaveRequestResubmitSchema.safeParse({ ...valid, id: "bukan-uuid" })
				.success,
		).toBe(false);
		expect(
			LeaveRequestResubmitSchema.safeParse({
				...valid,
				id: "9b2f4a60-7a1d-4a54-8f3e-6d1c2b0a9e55",
			}).success,
		).toBe(true);
	});

	it("aturan rentang tanggal tetap berlaku", () => {
		const r = LeaveRequestResubmitSchema.safeParse({
			...valid,
			id: "9b2f4a60-7a1d-4a54-8f3e-6d1c2b0a9e55",
			end_date: "2026-12-01",
		});
		expect(r.success).toBe(false);
	});
});
