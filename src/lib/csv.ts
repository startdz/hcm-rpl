const DELIMITER = ";";
const FORMULA_START = /^[=+\-@\t\r]/;

export type Cell = string | number | null | undefined;

const escapeCell = (value: Cell) => {
	if (value === null || value === undefined) return "";

	let text = String(value);
	if (typeof value === "string" && FORMULA_START.test(text)) {
		text = `'${text}`;
	}
	if (/[";,\n\r]/.test(text)) {
		text = `"${text.replaceAll('"', '""')}"`;
	}
	return text;
};

export const toCsv = (rows: Cell[][]) =>
	`\uFEFF${rows.map((row) => row.map(escapeCell).join(DELIMITER)).join("\r\n")}`;

export const downloadCsv = (filename: string, rows: Cell[][]) => {
	const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
	const url = URL.createObjectURL(blob);

	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.append(a);
	a.click();
	a.remove();
	URL.revokeObjectURL(url);
};
