import { deleteCookie, getCookie } from "@tanstack/react-start/server";
import { errors } from "jose";
import { AppError } from "#/lib/app-error";
import {
	ACCESS_COOKIE,
	REFRESH_COOKIE,
	verifyAccessToken,
} from "#/lib/token.server";
import { currentUserRepoFn } from "#/repositories/repo.auth";

export const cookieOptions = (maxAge: number) =>
	({
		httpOnly: true, // tidak bisa dibaca JavaScript browser (aman dari XSS)
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge,
	}) as const;

export const getAuthUser = async () => {
	const token = getCookie(ACCESS_COOKIE);
	if (!token) return null;

	try {
		const { sid, uid } = await verifyAccessToken(token);
		const { results } = await currentUserRepoFn({
			session_id: sid,
			user_id: uid,
		});
		return results;
	} catch (error) {
		if (error instanceof errors.JOSEError) return null;

		if (error instanceof AppError && error.code === "UNAUTHORIZED") {
			deleteCookie(ACCESS_COOKIE, { path: "/" });
			deleteCookie(REFRESH_COOKIE, { path: "/" });
			return null;
		}

		throw error;
	}
};

export type AuthUser = NonNullable<Awaited<ReturnType<typeof getAuthUser>>>;
