import prisma from "@/utils/prisma/client";
import { NextResponse } from "next/server";

/**
 * Get all proposals for a DAO
 */
export async function GET(
  request: Request,
  { params }: { params: { id: string } },
) {
  const { id } = params;
  if (!id) {
    return NextResponse.json({ error: "Invalid DAO ID" }, { status: 400 });
  }

  try {
    const daos = await prisma.proposal.findMany({
      where: {
        daoId: id,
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
