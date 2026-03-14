import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "@clerk/backend";
import {
    CLERK_AUTHORIZED_PARTIES,
    CLERK_JWT_KEY,
    CLERK_SECRET_KEY,
    hasClerkVerificationConfig,
} from "./config";

function extractToken(authorizationHeader: string) {
    const trimmedHeader = authorizationHeader.trim();

    if (trimmedHeader.toLowerCase().startsWith("bearer ")) {
        return trimmedHeader.slice(7).trim();
    }

    return trimmedHeader;
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction): Promise<void> {
    const authorizationHeader = req.headers["authorization"];

    if (!authorizationHeader) {
        res.status(401).json({ error: "Missing authorization header." });
        return;
    }

    const token = extractToken(authorizationHeader);
    if (!token) {
        res.status(401).json({ error: "Authorization token is empty." });
        return;
    }

    if (!hasClerkVerificationConfig()) {
        res.status(500).json({
            error: "API auth is not configured. Set CLERK_SECRET_KEY or CLERK_JWT_KEY.",
        });
        return;
    }

    try {
        const decoded = await verifyToken(token, {
            secretKey: CLERK_SECRET_KEY,
            jwtKey: CLERK_JWT_KEY,
            authorizedParties: CLERK_AUTHORIZED_PARTIES,
        });
        const userId = typeof decoded.sub === "string" ? decoded.sub : null;

        if (!userId) {
            res.status(401).json({ error: "Token payload is missing a subject." });
            return;
        }

        req.userId = userId;
        next();
    } catch {
        res.status(401).json({ error: "Invalid or expired token." });
        return;
    }
}
