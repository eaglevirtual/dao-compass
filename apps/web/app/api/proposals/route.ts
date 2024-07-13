import prisma from "@/utils/prisma/client";
import { NextResponse } from "next/server";

/**
 * Get all proposals for a DAO
 */
export async function GET(req: Request) {
  try {
    const daos = await prisma.proposal.findMany({
      include: {
        proposals: true,
      },
      orderBy: {
        proposalsCount: "desc",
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
