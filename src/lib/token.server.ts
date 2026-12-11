import { createHash, randomBytes } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";

const rawSecret = process.env.JWT_SECRET;
if (!rawSecret || rawSecret.length < 32) {
	throw new Error("JWT_SECRET belum diset atau kurang dari 32 karakter");
}

const secret = new TextEncoder().encode(rawSecret);

export const ACCESS_TOKEN_MAX_AGE = 60 * 60 * 24; // 1 hari (detik)
export const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari (detik)

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

export type AccessTokenPayload = {
	sid: string; // session id
	uid: string; // user id
};

export const signAccessToken = ({ sid, uid }: AccessTokenPayload) =>
	new SignJWT({ sid })
		.setProtectedHeader({ alg: "HS256" })
		.setSubject(uid)
		.setIssuedAt()
		.setExpirationTime(`${ACCESS_TOKEN_MAX_AGE}s`)
		.sign(secret);

export const verifyAccessToken = async (
	token: string,
): Promise<AccessTokenPayload> => {
	const { payload } = await jwtVerify(token, secret, {
		algorithms: ["HS256"],
	});
	return { sid: payload.sid as string, uid: payload.sub as string };
};

// refresh token = string acak, di DB hanya disimpan hash-nya
export const generateRefreshToken = () => randomBytes(64).toString("base64url");

export const hashToken = (token: string) =>
	createHash("sha256").update(token).digest("hex");
