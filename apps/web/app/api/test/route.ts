import prisma from "@/utils/prisma/client";
import { ProposalStatus, TransactionType } from "@prisma/client";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    // First, check if the DAO exists
    let dao = await prisma.dAO.findFirst({
      where: {
        externalId: "TEST_DAO_001",
      },
    });

    // If the DAO doesn't exist, create it
    if (!dao) {
      dao = await prisma.dAO.create({
        data: {
          externalId: "TEST_DAO_001",
          slug: "test-dao",
          name: "Test DAO",
          proposalsCount: 0,
          logo: "https://example.com/logo.png",
          platform: "CUSTOM",
          metadata: {},
          enabled: true,
        },
      });
    }

    // Now create the proposal
    const sampleProposal = await prisma.proposal.create({
      data: {
        externalId: "TEST_PROPOSAL_001",
        daoId: dao.id, // Use the existing or newly created DAO's ID
        status: ProposalStatus.ACTIVE,
        proposerAddress: "0x1234567890123456789012345678901234567890",
        title:
          "Test Proposal with Outliers, Malicious Addresses, and Metamorphic Contract",
        description:
          "This is a test proposal for analysis purposes, including metamorphic contract analysis.",
        endsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        actions: {
          create: [
            {
              index: 0,
              target: "0x9876543210987654321098765432109876543210",
              value: "0",
              trxType: TransactionType.CONTRACT,
              functionCall: {
                create: {
                  functionSignature: "sendOrRegisterDebt(address,uint256)",
                  functionName: "sendOrRegisterDebt",
                  calldata: "0x...", // Replace with actual calldata
                  arguments: {
                    create: [
                      {
                        index: 0,
                        value: "0x24d4E7764a6a1D24AD2c805FbA52317444001915", // Malicious address
                      },
                      {
                        index: 1,
                        value: "1000000000000000000", // 1 ETH (normal value)
                      },
                    ],
                  },
                },
              },
            },
            {
              index: 1,
              target: "0x1111111111111111111111111111111111111111",
              value: "0",
              trxType: TransactionType.CONTRACT,
              functionCall: {
                create: {
                  functionSignature: "sendOrRegisterDebt(address,uint256)",
                  functionName: "sendOrRegisterDebt",
                  calldata: "0x...", // Replace with actual calldata
                  arguments: {
                    create: [
                      {
                        index: 0,
                        value: "0xbb0ea877a85df253ccc312b80c644da31443abfd", // Another malicious address
                      },
                      {
                        index: 1,
                        value: "1000000000000000000000", // 1000 ETH (potential outlier)
                      },
                    ],
                  },
                },
              },
            },
            {
              index: 2,
              target: "0x2222222222222222222222222222222222222222",
              value: "0",
              trxType: TransactionType.CONTRACT,
              functionCall: {
                create: {
                  functionSignature: "someOtherFunction(uint256,address)",
                  functionName: "someOtherFunction",
                  calldata: "0x...", // Replace with actual calldata
                  arguments: {
                    create: [
                      {
                        index: 0,
                        value: "100", // Normal value
                      },
                      {
                        index: 1,
                        value: "0x3333333333333333333333333333333333333333", // Normal address
                      },
                    ],
                  },
                },
              },
            },
            {
              index: 3,
              target: "0x2321aa26160c187e5d9e08fe39849D24475c0133", // Address for metamorphic analysis
              value: "0",
              trxType: TransactionType.CONTRACT,
              functionCall: {
                create: {
                  functionSignature: "updateImplementation(address)",
                  functionName: "updateImplementation",
                  calldata: "0x...", // Replace with actual calldata
                  arguments: {
                    create: [
                      {
                        index: 0,
                        value: "0x4444444444444444444444444444444444444444", // New implementation address
                      },
                    ],
                  },
                },
              },
            },
          ],
        },
      },
      include: {
        actions: {
          include: {
            functionCall: {
              include: {
                arguments: true,
              },
            },
          },
        },
      },
    });

    // Update the proposalsCount for the DAO
    await prisma.dAO.update({
      where: { id: dao.id },
      data: { proposalsCount: { increment: 1 } },
    });

    return NextResponse.json({
      message: "Sample proposal inserted successfully",
      proposal: sampleProposal,
    });
  } catch (error) {
    console.error("Error inserting sample proposal:", error);
    return NextResponse.json(
      { error: "Failed to insert sample proposal" },
      { status: 500 },
    );
  }
}
