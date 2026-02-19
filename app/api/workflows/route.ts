import { NextResponse } from "next/server";
import { loadWorkflowTemplates, runWorkflow } from "@/lib/workflows/workflow-runner";

export const dynamic = "force-dynamic";

/**
 * GET /api/workflows
 * List all available workflow templates (Rowboat prebuilt-cards pattern)
 */
export async function GET() {
  const templates = await loadWorkflowTemplates();
  return NextResponse.json({
    templates: templates.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      category: t.category,
      team: t.team,
      variables: t.variables,
      steps: t.steps.length,
      estimatedMinutes: t.estimatedMinutes,
      outputTypes: t.outputTypes,
      tags: t.tags,
    })),
    total: templates.length,
    usage: "POST /api/workflows with { templateId, variables: { key: value } }",
  });
}

/**
 * POST /api/workflows
 * Run a workflow template by ID with given variables
 *
 * Body: { templateId: "viral-thread", variables: { topic: "AI agents", angle: "Why 95% fail" } }
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { templateId, variables = {} } = body;

  if (!templateId) {
    return NextResponse.json(
      { error: "templateId is required", usage: "POST { templateId, variables: {} }" },
      { status: 400 }
    );
  }

  const templates = await loadWorkflowTemplates();
  const template = templates.find((t) => t.id === templateId);

  if (!template) {
    return NextResponse.json(
      {
        error: `Template "${templateId}" not found`,
        available: templates.map((t) => t.id),
      },
      { status: 404 }
    );
  }

  // Check required variables
  const missingVars = template.variables.filter((v) => !variables[v]);
  if (missingVars.length > 0) {
    return NextResponse.json(
      {
        error: `Missing required variables: ${missingVars.join(", ")}`,
        required: template.variables,
        received: Object.keys(variables),
      },
      { status: 400 }
    );
  }

  const result = await runWorkflow(template, variables);

  return NextResponse.json({
    workflow: template.name,
    templateId,
    variables,
    ...result,
    timestamp: new Date().toISOString(),
  });
}
