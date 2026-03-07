import express from "express"
import { authMiddleware } from "./middleware";
import { prismaClient } from "db/client";
import cors from "cors";
const app = express();

app.use(cors());
app.use(express.json());

function normalizeWebsiteUrl(input: unknown) {
    if (typeof input !== "string" || !input.trim()) {
        return { error: "A valid URL is required." };
    }

    try {
        const parsed = new URL(input.trim());
        if (!["http:", "https:"].includes(parsed.protocol)) {
            return { error: "Only HTTP and HTTPS URLs are supported." };
        }

        parsed.hash = "";
        return { value: parsed.toString() };
    } catch {
        return { error: "Invalid URL format." };
    }
}

app.get("/api/v1/health", (_req, res) => {
    res.json({
        ok: true,
        service: "api",
    });
})

app.post("/api/v1/website", authMiddleware, async (req, res) => {
    const userId = req.userId!;
    const normalized = normalizeWebsiteUrl(req.body.url);

    if ("error" in normalized) {
        return res.status(400).json({ error: normalized.error });
    }

    const data = await prismaClient.website.create({
        data: {
            userId,
            url: normalized.value
        }
    })

    res.json({
        id: data.id
    })
})

app.get("/api/v1/website/status", authMiddleware, async (req, res) => {
    const websiteId = req.query.websiteId! as unknown as string;
    const userId = req.userId;

    const data = await prismaClient.website.findFirst({
        where: {
            id: websiteId,
            userId,
            disabled: false
        },
        include: {
            ticks: {
                orderBy: {
                    createdAt: "desc"
                },
                take: 120
            }
        }
    })

    res.json(data)

})

app.get("/api/v1/websites", authMiddleware, async (req, res) => {
    const userId = req.userId!;

    const websites = await prismaClient.website.findMany({
        where: {
            userId,
            disabled: false
        },
        include: {
            ticks: {
                orderBy: {
                    createdAt: "desc"
                },
                take: 120
            }
        },
        orderBy: {
            url: "asc"
        },
    })

    res.json({
        websites
    })
})

app.delete("/api/v1/website/", authMiddleware, async (req, res) => {
    const websiteId = req.body.websiteId;
    const userId = req.userId!;

    await prismaClient.website.update({
        where: {
            id: websiteId,
            userId
        },
        data: {
            disabled: true
        }
    })

    res.json({
        message: "Deleted website successfully"
    })
})

app.post("/api/v1/payout/:validatorId", async (req, res) => {
    res.status(501).json({
        error: "Payout flow is not implemented yet."
    })
})

app.listen(8080);
