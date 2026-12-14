// "Hari ini" menurut WIB, sebagai tanggal-saja (UTC 00:00) agar cocok dengan @db.Date
export const todayJakarta = () => {
	const ymd = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Jakarta",
	}).format(new Date());
	return new Date(`${ymd}T00:00:00.000Z`);
};
