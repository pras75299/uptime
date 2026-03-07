import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { JWT_PUBLIC_KEY } from "./config";

function extractToken(authorizationHeader: string) {
    const trimmedHeader = authorizationHeader.trim();

    if (trimmedHeader.toLowerCase().startsWith("bearer ")) {
        return trimmedHeader.slice(7).trim();
    }

    return trimmedHeader;
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const authorizationHeader = req.headers["authorization"];

    if (!authorizationHeader) {
        return res.status(401).json({ error: "Missing authorization header." });
    }

    const token = extractToken(authorizationHeader);
    if (!token) {
        return res.status(401).json({ error: "Authorization token is empty." });
    }

    try {
        const decoded = jwt.verify(token, JWT_PUBLIC_KEY);
        const userId =
            typeof decoded === "string"
                ? null
                : typeof decoded.sub === "string"
                  ? decoded.sub
                  : null;

        if (!userId) {
            return res.status(401).json({ error: "Token payload is missing a subject." });
        }

        req.userId = userId;
        next();
    } catch {
        return res.status(401).json({ error: "Invalid or expired token." });
    }
}
