import { describe, expect, it } from "vitest";
import { toCsv } from "#/lib/csv";

describe("toCsv", () => {
	it("diawali BOM UTF-8 dan memakai titik koma sebagai pemisah", () => {
		const csv = toCsv([
			["Nama", "Kuota"],
			["Rina", 12],
		]);
		expect(csv.startsWith("\uFEFF")).toBe(true);
		expect(csv.slice(1)).toBe("Nama;Kuota\r\nRina;12");
	});

	it("nilai kosong menjadi sel kosong", () => {
		expect(toCsv([["a", null, undefined, "d"]]).slice(1)).toBe("a;;;d");
	});

	it("sel berisi titik koma, koma, atau baris baru dibungkus tanda kutip", () => {
		expect(toCsv([["a;b"]]).slice(1)).toBe('"a;b"');
		expect(toCsv([["a,b"]]).slice(1)).toBe('"a,b"');
		expect(toCsv([["a\nb"]]).slice(1)).toBe('"a\nb"');
	});

	it("tanda kutip di dalam sel digandakan", () => {
		expect(toCsv([['kata "penting"']]).slice(1)).toBe('"kata ""penting"""');
	});

	describe("perlindungan CSV injection", () => {
		it.each([
			"=1+1",
			"+cmd",
			"-2+3",
			"@SUM(A1)",
		])("teks %s diberi awalan apostrof", (text) => {
			expect(toCsv([[text]]).slice(1)).toBe(`'${text}`);
		});

		it("angka negatif (tipe number) tidak diubah", () => {
			expect(toCsv([[-5]]).slice(1)).toBe("-5");
		});

		it("teks biasa tidak diubah", () => {
			expect(toCsv([["Rina Prasetyo"]]).slice(1)).toBe("Rina Prasetyo");
		});
	});
});
