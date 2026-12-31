import { describe, expect, it } from "vitest";
import {
	ManagerDecisionFormSchema,
	ManagerDecisionSchema,
} from "#/schemas/schema.approval";

describe("ManagerDecisionFormSchema", () => {
	it("setuju boleh tanpa catatan", () => {
		expect(
			ManagerDecisionFormSchema.safeParse({ decision: "APPROVED", note: "" })
				.success,
		).toBe(true);
	});

	it.each([
		"REJECTED",
		"REVISION",
	] as const)("%s wajib disertai catatan", (decision) => {
		const r = ManagerDecisionFormSchema.safeParse({ decision, note: "" });

		expect(r.success).toBe(false);
		if (!r.success) expect(r.error.issues[0].path).toEqual(["note"]);
	});

	it("catatan minimal 5 karakter", () => {
		expect(
			ManagerDecisionFormSchema.safeParse({
				decision: "REJECTED",
				note: "abcd",
			}).success,
		).toBe(false);
		expect(
			ManagerDecisionFormSchema.safeParse({
				decision: "REJECTED",
				note: "abcde",
			}).success,
		).toBe(true);
	});

	it("catatan yang hanya berisi spasi tidak dianggap terisi", () => {
		expect(
			ManagerDecisionFormSchema.safeParse({
				decision: "REVISION",
				note: "        ",
			}).success,
		).toBe(false);
	});

	it("menolak keputusan di luar daftar", () => {
		expect(
			ManagerDecisionFormSchema.safeParse({ decision: "HOLD", note: "xxxxx" })
				.success,
		).toBe(false);
	});
});

describe("ManagerDecisionSchema (server)", () => {
	const id = "9b2f4a60-7a1d-4a54-8f3e-6d1c2b0a9e55";

	it("menambahkan id UUID dan memakai aturan catatan yang sama", () => {
		expect(
			ManagerDecisionSchema.safeParse({ id, decision: "APPROVED", note: "" })
				.success,
		).toBe(true);
		expect(
			ManagerDecisionSchema.safeParse({ id, decision: "REJECTED", note: "" })
				.success,
		).toBe(false);
		expect(
			ManagerDecisionSchema.safeParse({
				id: "x",
				decision: "APPROVED",
				note: "",
			}).success,
		).toBe(false);
	});
});
