import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ELEMENTS, type ElementId, type Values } from "./prompt-framework";

const InputSchema = z.object({
  seed: z.string().min(3).max(4000),
});

const elementIds = ELEMENTS.map((e) => e.id) as [ElementId, ...ElementId[]];

export const expandPrompt = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => InputSchema.parse(data))
  .handler(async ({ data }): Promise<{ values: Values }> => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) {
      throw new Error(
        "LOVABLE_API_KEY is not configured. Enable Lovable AI to use Expand.",
      );
    }

    const elementSpec = ELEMENTS.map(
      (e) =>
        `- "${e.id}" (${e.label}): ${e.guide} Example direction: ${e.placeholder}`,
    ).join("\n");

    const system = `You are a prompt-engineering coach trained on the CBS QI framework.
A user gives you a rough question, prompt, or task. Expand it into the 10 structural elements of a strong prompt.

Return a JSON object whose keys are EXACTLY these element ids:
${elementIds.map((id) => `"${id}"`).join(", ")}

Element guide:
${elementSpec}

Rules:
- Each value is a concise, ready-to-use sentence or two written in the user's voice (first person where natural).
- Do NOT include the element label in the value (no "Role:" prefix). Just the content.
- Do NOT wrap with "Act as a" — the assembler adds that.
- If an element truly does not apply, return an empty string for that key. Prefer to fill all 10 when possible.
- Stay faithful to the user's seed; expand, don't invent unrelated specifics.`;

    const properties: Record<string, { type: "string" }> = {};
    for (const id of elementIds) properties[id] = { type: "string" };

    const body = {
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: system },
        { role: "user", content: `Seed prompt or question:\n\n${data.seed}` },
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "fill_elements",
            description: "Return the 10 expanded prompt elements.",
            parameters: {
              type: "object",
              properties,
              required: elementIds,
              additionalProperties: false,
            },
          },
        },
      ],
      tool_choice: {
        type: "function",
        function: { name: "fill_elements" },
      },
    };

    const res = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
    );

    if (!res.ok) {
      const text = await res.text();
      if (res.status === 429) {
        throw new Error("Rate limit reached. Please wait and try again.");
      }
      if (res.status === 402) {
        throw new Error(
          "AI credits exhausted. Add credits in your workspace billing settings.",
        );
      }
      throw new Error(`AI gateway error ${res.status}: ${text.slice(0, 200)}`);
    }

    const json = (await res.json()) as {
      choices?: Array<{
        message?: {
          tool_calls?: Array<{
            function?: { name?: string; arguments?: string };
          }>;
          content?: string;
        };
      }>;
    };

    const call = json.choices?.[0]?.message?.tool_calls?.[0];
    const argsRaw = call?.function?.arguments;
    if (!argsRaw) {
      throw new Error("AI did not return structured output. Try again.");
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(argsRaw);
    } catch {
      throw new Error("AI returned invalid JSON. Try again.");
    }

    const values: Values = {};
    for (const id of elementIds) {
      const v = parsed[id];
      if (typeof v === "string" && v.trim().length > 0) {
        values[id] = v.trim();
      }
    }

    return { values };
  });
