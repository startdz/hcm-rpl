import { describe, expect, it } from "vitest";
import {
	ACTIVE_STATUSES,
	isExclusiveLeaveType,
	isLeaveTypeApplicable,
	PENDING_STATUSES,
} from "#/lib/leave-rules";

describe("isLeaveTypeApplicable", () => {
	it("cuti melahirkan tidak berlaku untuk laki-laki", () => {
		expect(isLeaveTypeApplicable("Cuti Melahirkan", "MALE")).toBe(false);
	});

	it("cuti melahirkan berlaku untuk perempuan", () => {
		expect(isLeaveTypeApplicable("Cuti Melahirkan", "FEMALE")).toBe(true);
	});

	it("tidak peka huruf besar/kecil dan spasi", () => {
		expect(isLeaveTypeApplicable("  cuti MELAHIRKAN ", "MALE")).toBe(false);
	});

	it("jenis cuti lain berlaku untuk semua", () => {
		expect(isLeaveTypeApplicable("Cuti Tahunan", "MALE")).toBe(true);
		expect(isLeaveTypeApplicable("Cuti Menikah", "MALE")).toBe(true);
	});
});

describe("isExclusiveLeaveType", () => {
	it("hanya Cuti Tahunan yang tidak boleh bertepatan antar staff", () => {
		expect(isExclusiveLeaveType("Cuti Tahunan")).toBe(true);
		expect(isExclusiveLeaveType(" cuti tahunan ")).toBe(true);
		expect(isExclusiveLeaveType("Cuti Menikah")).toBe(false);
	});
});

// Aturan "siapa cepat dia dapat": hanya status ini yang menahan tanggal/jatah
describe("kumpulan status", () => {
	it("pengajuan menunggu dan revisi menahan jatah, tetapi bukan yang sudah selesai", () => {
		expect(PENDING_STATUSES).toEqual([
			"PENDING_MANAGER",
			"PENDING_HR",
			"REVISION",
		]);
	});

	it("disetujui ikut menahan tanggal", () => {
		expect(ACTIVE_STATUSES).toContain("APPROVED");
	});

	it("ditolak dan dibatalkan TIDAK menahan tanggal (tanggal boleh diajukan lagi)", () => {
		expect(ACTIVE_STATUSES).not.toContain("REJECTED");
		expect(ACTIVE_STATUSES).not.toContain("CANCELLED");
	});
});
