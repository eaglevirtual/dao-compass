import { authenticate } from "@/utils/auth";
import prisma from "@/utils/prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

const paramsSchema = z.object({
  proposalId: z.string(),
});

/**
 * Get all actions for a proposal, including function arguments and native transactions
 */
export async function GET(
  request: Request,
  { params }: { params: { proposalId: string } },
) {
  const { proposalId } = paramsSchema.parse(params);

  if (!proposalId) {
    return NextResponse.json({ error: "Invalid proposal ID" }, { status: 400 });
  }

  const authResult = await authenticate();

  if (authResult.error) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status },
    );
  }

  try {
    const proposalActions = await prisma.proposal.findUnique({
      where: {
        id: proposalId,
      },
      include: {
        actions: {
          include: {
            functionCall: {
              include: {
                arguments: true,
              },
            },
            nativeTransaction: true,
          },
        },
      },
    });

    if (!proposalActions) {
      return NextResponse.json(
        { error: "Proposal not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(proposalActions, { status: 200 });
  } catch (error) {
    console.error("Error fetching proposal actions:", error);
    return NextResponse.json(
      { error: "Failed to fetch proposal actions" },
      { status: 500 },
    );
  }
}
