import prisma from "@/utils/prisma/client";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Get all proposals for a DAO
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const daoId = url.searchParams.get("daoId");

  if (!daoId) {
    return NextResponse.json({ error: "Invalid DAO ID" }, { status: 400 });
  }

  try {
    const daos = await prisma.proposal.findMany({
      where: {
        daoId,
      },
      orderBy: {
        endsAt: "desc",
      },
    });
    return NextResponse.json(daos, { status: 200 });
  } catch (error) {
    console.error("Error fetching DAOs:", error);
    return NextResponse.json(
      { error: "Failed to fetch DAOs" },
      { status: 500 },
    );
  }
}
