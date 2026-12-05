import { z } from "zod";

export const surfaceSchema = z.enum(["whatsapp", "messenger", "ads", "unknown"]);
export const basisSchema = z.enum(["reviewer_stated", "inference", "best_practice"]);
export const prioritySchema = z.enum(["blocker", "high", "medium", "low"]);
export const actionTypeSchema = z.enum([
  "update_privacy_policy_url",
  "add_permission_usage_ui",
  "record_screencast_step",
  "edit_reviewer_instructions",
  "remove_unused_permission",
  "provide_test_credentials",
  "verify_business",
  "inspect_app_configuration",
  "request_human_review"
]);

export const requestSchema = z.object({
  rejectionText: z.string().min(50).max(40000),
  surface: surfaceSchema,
  requestedPermissions: z.array(z.string().regex(/^[a-z0-9_]{2,80}$/)).max(12).default([]),
  submissionGoal: z.string().max(1000).default(""),
  declaredDomain: z.string().max(253).optional()
});

export const evidenceSchema = z.object({
  id: z.string().regex(/^e[0-9]{1,3}$/),
  quote: z.string().min(12).max(600)
});

export const actionSchema = z.object({
  type: actionTypeSchema,
  title: z.string().min(4).max(120),
  subject: z.string().min(2).max(160),
  change: z.string().min(8).max(800),
  expectedResult: z.string().min(4).max(400),
  verification: z.string().min(4).max(500),
  priority: prioritySchema,
  basis: basisSchema,
  evidenceIds: z.array(z.string()).max(6),
  permission: z.string().max(80).nullable()
});

export const modelReportSchema = z.object({
  summary: z.string().min(20).max(1000),
  detectedSurface: surfaceSchema,
  evidence: z.array(evidenceSchema).max(16),
  actions: z.array(actionSchema).min(1).max(20),
  missingInformation: z.array(z.string().max(300)).max(12),
  screencastSteps: z.array(z.string().max(400)).max(16),
  reviewerNotes: z.array(z.string().max(600)).max(12),
  caveats: z.array(z.string().max(400)).max(10)
});

export const reportSchema = modelReportSchema.extend({
  confidence: z.enum(["high", "medium", "low"]),
  verifiedEvidenceIds: z.array(z.string()),
  agentBriefMarkdown: z.string()
});

export type AnalyzeRequest = z.infer<typeof requestSchema>;
export type ModelReport = z.infer<typeof modelReportSchema>;
export type Report = z.infer<typeof reportSchema>;
export type SafeAction = z.infer<typeof actionSchema>;
