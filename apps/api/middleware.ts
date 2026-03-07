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

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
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

    try {
        const decoded = jwt.verify(token, JWT_PUBLIC_KEY);
        const userId =
            typeof decoded === "string"
                ? null
                : typeof decoded.sub === "string"
                  ? decoded.sub
                  : null;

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
