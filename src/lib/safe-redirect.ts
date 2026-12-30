// Hanya izinkan path internal, supaya tidak bisa dipakai open redirect
// (misalnya ?redirect=https://situs-jahat.com atau ?redirect=//situs-jahat.com)
export const safeRedirect = (path?: string, fallback = "/dashboard") => {
	if (!path) return fallback;
	if (
		!path.startsWith("/") ||
		path.startsWith("//") ||
		path.startsWith("/\\")
	) {
		return fallback;
	}
	// jangan balik lagi ke halaman auth
	if (path.startsWith("/sign-in")) return fallback;
	return path;
};
