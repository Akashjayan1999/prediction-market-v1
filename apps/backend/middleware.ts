import { createClient } from "@supabase/supabase-js";
import { prisma } from "db";
import type { Request, Response, NextFunction } from "express";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
);

export async function middleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);
    const address = user?.user_metadata?.custom_claims?.address;

    if (error || !address) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const userInfo = await prisma.user.upsert({
      where: {
        address: address,
      },
      update: {},
      create: {
        address,
        usdBalance:0
      },
    });

     if (!userInfo) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    
    req.userId = userInfo.id;
    next();
  } catch (error) {
    return res.status(403).json({ error: "Unauthorized" });
  }
}
