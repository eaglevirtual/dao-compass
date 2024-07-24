import { authenticate } from "@/utils/auth";
import prisma from "@/utils/prisma/client";
import { NextResponse } from "next/server";

/**
 * Get paginated proposals for a DAO
 */
export async function GET(
  request: Request,
  { params }: { params: { id: string } },
) {
  const { id } = params;
  if (!id) {
    return NextResponse.json({ error: "Invalid DAO ID" }, { status: 400 });
  }
  const authResult = await authenticate();

  if (authResult.error) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status },
    );
  }

  const { searchParams } = new URL(request.url);
  const page = Number.parseInt(searchParams.get("page") || "1");
  const pageSize = Number.parseInt(searchParams.get("pageSize") || "10");

  const skip = (page - 1) * pageSize;

  try {
    const proposals = await prisma.proposal.findMany({
      where: {
        daoId: id,
      },
      skip,
      take: pageSize,
      orderBy: {
        endsAt: "desc",
      },
    });

    const totalProposals = await prisma.proposal.count({
      where: {
        daoId: id,
      },
    });
    const totalPages = Math.ceil(totalProposals / pageSize);

    return NextResponse.json({ proposals, totalPages }, { status: 200 });
  } catch (error) {
    console.error("Error fetching proposals:", error);
    return NextResponse.json(
      { error: "Failed to fetch proposals" },
      { status: 500 },
    );
  }
}
