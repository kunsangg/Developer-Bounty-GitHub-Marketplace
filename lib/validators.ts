import { z } from "zod";

export const DifficultySchema = z.enum(["EASY", "MEDIUM", "HARD"]);
export const IssueTypeSchema = z.enum(["BUG", "FEATURE", "PERFORMANCE", "DX"]);

export const BountyCreateSchema = z.object({
  githubIssueUrl: z.string().url(),
  amountUsd: z.number().int().min(50 * 100), // cents
  difficulty: DifficultySchema,
  type: IssueTypeSchema,
  expiresInDays: z.number().int().min(0).max(365).optional(),
  requirements: z.string().max(5000).optional(),
});

export const ClaimCreateSchema = z.object({
  bountyId: z.string().min(1),
});

