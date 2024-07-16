import type { Prisma } from "@/utils/prisma/client";

export type Proposal = Prisma.ProposalGetPayload<{
  include: {
    actions: {
      include: {
        nativeTransaction: true;
        functionCall: {
          include: {
            arguments: true;
          };
        };
      };
    };
  };
}>;

export type Action = Proposal["actions"][number];
