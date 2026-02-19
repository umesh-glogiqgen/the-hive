/**
 * Workflow Runner — executes JSON-driven workflow templates
 * Rowboat pattern: data-driven pipelines, not hardcoded functions
 */

import type { WorkflowTemplate, WorkflowStep } from "./workflow-types";
import { createTask } from "@/lib/services/task-service";
import { processOneTask } from "@/lib/services/engine";
import { createSignal } from "@/lib/services/signal-service";

// Load all workflow templates from the JSON files
export async function loadWorkflowTemplates(): Promise<WorkflowTemplate[]> {
  // Dynamic imports of all template JSON files
  const templateModules = await Promise.allSettled([
    import("./templates/viral-thread.json"),
    import("./templates/competitor-teardown.json"),
    import("./templates/product-launch.json"),
  ]);

  return templateModules
    .filter((r) => r.status === "fulfilled")
    .map((r) => (r as PromiseFulfilledResult<{ default: WorkflowTemplate }>).value.default);
}

/** Replace {variable} placeholders in a template string */
function interpolate(template: string, variables: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replaceAll(`{${key}}`, value);
  }
  return result;
}

/** Run a workflow template with given variables */
export async function runWorkflow(
  template: WorkflowTemplate,
  variables: Record<string, string>
): Promise<{ success: boolean; steps: number; results: object[] }> {
  const results: object[] = [];

  await createSignal(
    "hivemind",
    "started",
    `🔄 Starting workflow: ${template.name} (${template.steps.length} steps)`
  );

  for (let i = 0; i < template.steps.length; i++) {
    const step: WorkflowStep = template.steps[i];
    const title = interpolate(step.titleTemplate, variables);
    const description = interpolate(step.descriptionTemplate, variables);

    await createSignal(
      step.agentId,
      "started",
      `[${template.id}] Step ${i + 1}/${template.steps.length}: ${title}`
    );

    try {
      const task = await createTask(title, description, step.agentId, 5, {
        workflowId: template.id,
        workflowStep: i + 1,
        variables,
        ...step.inputMapping,
      });

      const result = await processOneTask();
      results.push({ step: i + 1, agentId: step.agentId, title, taskId: task.id, result });

      await createSignal(
        step.agentId,
        "completed",
        `[${template.id}] Step ${i + 1} complete: ${title}`
      );

      // Small delay between steps to avoid rate limits
      if (i < template.steps.length - 1) {
        await new Promise((r) => setTimeout(r, 1500));
      }
    } catch (error) {
      results.push({ step: i + 1, agentId: step.agentId, title, error: String(error) });
      // Continue despite errors (don't block remaining steps)
    }
  }

  await createSignal("hivemind", "completed", `✅ Workflow complete: ${template.name}`);

  return { success: true, steps: results.length, results };
}
