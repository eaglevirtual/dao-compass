import prisma from "@/utils/prisma/client";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Get all proposals for a DAO
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const id = url.searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Invalid DAO ID" }, { status: 400 });
  }

  try {
    const proposal = await prisma.proposal.findUnique({
      where: {
        id,
      },
    });
    return NextResponse.json(proposal, { status: 200 });
  } catch (error) {
    console.error("Error fetching proposal:", error);
    return NextResponse.json(
      { error: "Failed to fetch proposal" },
      { status: 500 },
    );
  }
}
