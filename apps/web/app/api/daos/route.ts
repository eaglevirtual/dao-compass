import { authenticate } from "@/utils/auth";
import prisma from "@/utils/prisma/client";
import { NextResponse } from "next/server";

/**
 * Get paginated DAOs from the database
 */
export async function GET(req: Request) {
  const authResult = await authenticate();

  if (authResult.error) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status },
    );
  }

  const { searchParams } = new URL(req.url);
  const page = Number.parseInt(searchParams.get("page") || "1");
  const pageSize = Number.parseInt(searchParams.get("pageSize") || "10");
  const onboard = searchParams.get("onboard") === "true";
  const skip = (page - 1) * pageSize;

  try {
    const whereClause = onboard
      ? {
          enabled: false,
        }
      : { enabled: true };

    const daos = await prisma.dAO.findMany({
      where: whereClause,
      skip,
      take: pageSize,
      include: {
        proposals: true,
      },
      orderBy: {
        proposalsCount: "desc",
      },
    });

    const totalDaos = await prisma.dAO.count();
    const totalPages = Math.ceil(totalDaos / pageSize);

    return NextResponse.json({ daos, totalPages }, { status: 200 });
  } catch (error) {
    console.error("Error fetching DAOs:", error);
    return NextResponse.json(
      { error: "Failed to fetch DAOs" },
      { status: 500 },
    );
  }
}
