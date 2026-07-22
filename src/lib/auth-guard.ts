import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

export interface AuthenticatedUserPayload {
  uid: string;
  email: string;
  displayName: string;
}

/**
 * Server-side helper to verify JWT authentication token from cookies or Authorization header.
 * Returns the decoded user payload or null if unauthorized.
 */
export async function verifyAuth(req: Request | NextRequest): Promise<AuthenticatedUserPayload | null> {
  try {
    if (!JWT_SECRET) {
      console.error("[Auth Guard] JWT_SECRET environment variable is missing.");
      return null;
    }

    let token: string | undefined;

    // 1. Check cookies for auth-token
    if ("cookies" in req && typeof (req as NextRequest).cookies?.get === "function") {
      token = (req as NextRequest).cookies.get("auth-token")?.value;
    }

    // 2. Fallback to Authorization header: "Bearer <token>"
    if (!token) {
      const authHeader = req.headers.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      return null;
    }

    const decoded = jwt.verify(token, JWT_SECRET) as AuthenticatedUserPayload;
    if (!decoded || !decoded.uid) {
      return null;
    }

    return decoded;
  } catch (error) {
    return null;
  }
}
