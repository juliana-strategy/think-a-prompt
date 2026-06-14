// The 10 Elements of a Good Prompt (CBS QI framework reference).
// Each element is a structural part of a precision prompt.

export type ElementId =
  | "role"
  | "context"
  | "task"
  | "specificity"
  | "tone"
  | "constraints"
  | "examples"
  | "format"
  | "openEnded"
  | "iteration";

export interface PromptElement {
  id: ElementId;
  label: string;
  guide: string;
  placeholder: string;
  tipTitle: string;
  tipBody: string;
  /** Label rendered in the assembled prompt preview. */
  promptLabel: string;
  /** Optional prefix shown before the value in the assembled prompt. */
  prefix?: string;
}

export const ELEMENTS: PromptElement[] = [
  {
    id: "role",
    label: "Role & Identity",
    guide: "Who should the AI be? Define expertise and perspective.",
    placeholder: "e.g. Senior Product Manager with 10 years in fintech...",
    tipTitle: "Precision over labels",
    tipBody:
      'Avoid generic terms like "Expert". Define specific methodologies. Instead of "Marketing Expert", try "Direct Response Copywriter focused on LTV optimization".',
    promptLabel: "Role",
    prefix: "Act as a ",
  },
  {
    id: "context",
    label: "Context & Background",
    guide: "What situation, audience, or prior work should the AI know about?",
    placeholder: "e.g. I'm preparing for a board meeting on Q3 churn...",
    tipTitle: "Context is the lever",
    tipBody:
      "Most weak outputs are context-starved. Name the audience, the stakes, what you already tried, and what success looks like.",
    promptLabel: "Context",
  },
  {
    id: "task",
    label: "The Task",
    guide: "What is the single, specific thing you want done?",
    placeholder: "e.g. Draft three opening lines for a cold email to...",
    tipTitle: "One verb, one object",
    tipBody:
      'Strong tasks start with an action verb: "Analyze", "Draft", "Compare", "Rewrite". Avoid bundling — split multi-task requests using the Complexity Splitter.',
    promptLabel: "Task",
  },
  {
    id: "specificity",
    label: "Specificity & Constraints",
    guide: "Define the scope: time, persona, data, edge cases.",
    placeholder: "e.g. Focus only on users who churned within 14 days...",
    tipTitle: "Constrain to clarify",
    tipBody:
      "Vague prompts produce generic drift. Add specific numbers, timeframes, exclusions, or success criteria.",
    promptLabel: "Specificity",
  },
  {
    id: "tone",
    label: "Tone & Style",
    guide: "How should it sound? Who's the reader?",
    placeholder: "e.g. Direct, executive — no hedging or filler words...",
    tipTitle: "Show, don't label",
    tipBody:
      'Instead of "professional", try "the way Patrick Collison writes investor updates: clear, numerate, no jargon".',
    promptLabel: "Tone",
  },
  {
    id: "constraints",
    label: "Dos and Don'ts",
    guide: "What must the AI avoid? What's non-negotiable?",
    placeholder: "e.g. Don't use buzzwords. Do cite the source for each claim...",
    tipTitle: "Negative space matters",
    tipBody:
      'Explicit "don\'ts" save more tokens than any positive instruction. List the failure modes you want to prevent.',
    promptLabel: "Rules",
  },
  {
    id: "examples",
    label: "Examples",
    guide: "Provide a sample input/output, or reference work to mimic.",
    placeholder: "e.g. Here's a previous version I liked: ...",
    tipTitle: "One great example beats five rules",
    tipBody:
      "Few-shot examples drastically improve format adherence. Paste a representative input alongside the ideal output.",
    promptLabel: "Example",
  },
  {
    id: "format",
    label: "Output Format",
    guide: "What structure should the response take?",
    placeholder: "e.g. A markdown table with columns: Issue | Severity | Fix...",
    tipTitle: "Name the container",
    tipBody:
      'Specify the artifact: "5 bullet points", "JSON with keys X, Y, Z", "two paragraphs of ≤80 words each".',
    promptLabel: "Output Format",
  },
  {
    id: "openEnded",
    label: "Open-Ended Framing",
    guide: "Invite reasoning, alternatives, or trade-offs.",
    placeholder: "e.g. Also surface 2 counter-arguments and what would change my mind...",
    tipTitle: "Make it think",
    tipBody:
      'Append questions like "What am I missing?" or "What\'s the strongest objection?" to escape the model\'s default agreement bias.',
    promptLabel: "Reasoning",
  },
  {
    id: "iteration",
    label: "Iteration Hook",
    guide: "How should the AI ask you for more, or signal uncertainty?",
    placeholder: "e.g. If anything is ambiguous, ask me up to 3 clarifying questions first...",
    tipTitle: "Build in a feedback loop",
    tipBody:
      'Prompt the model to flag low-confidence claims or to pause for clarification. "Ask me before assuming X" is a high-leverage instruction.',
    promptLabel: "Iteration",
  },
];

export type Values = Partial<Record<ElementId, string>>;

export function assemblePrompt(values: Values): string {
  const parts: string[] = [];
  for (const el of ELEMENTS) {
    const raw = values[el.id]?.trim();
    if (!raw) continue;
    const body = el.prefix ? `${el.prefix}${raw}` : raw;
    parts.push(`[${el.promptLabel}]\n${body}`);
  }
  return parts.join("\n\n");
}

export type AuditStatus = "present" | "weak" | "missing";

export interface AuditResult {
  id: ElementId;
  label: string;
  status: AuditStatus;
  suggestion: string;
}

/**
 * Rules-based audit. Looks for keyword/structure signals for each element.
 * Intentionally conservative — false positives are worse than false negatives.
 */
export function auditPrompt(text: string): AuditResult[] {
  const t = text.toLowerCase();
  const wordCount = t.split(/\s+/).filter(Boolean).length;

  const has = (...keys: string[]) => keys.some((k) => t.includes(k));

  const checks: Record<ElementId, { ok: boolean; weakIf?: boolean }> = {
    role: {
      ok: has("act as", "you are a", "you're a", "role:", "as a "),
    },
    context: {
      ok: has("context:", "background:", "i am", "i'm", "we're", "my team", "currently"),
    },
    task: {
      ok: /\b(write|draft|analyze|summarize|compare|generate|rewrite|review|propose|design|build|list|explain)\b/.test(
        t,
      ),
    },
    specificity: {
      ok: /\b(\d+|specifically|only|within|under|at most|no more than|focus on)\b/.test(t),
      weakIf: wordCount < 40,
    },
    tone: {
      ok: has("tone", "style", "voice", "sound like", "write like", "casual", "formal", "executive"),
    },
    constraints: {
      ok: has("don't", "do not", "avoid", "never", "must not", "without "),
    },
    examples: {
      ok: has("example:", "for example", "e.g.", "such as", "like this:", "sample:"),
    },
    format: {
      ok: has("format", "bullet", "table", "json", "markdown", "list", "paragraph", "headings", "sections"),
    },
    openEnded: {
      ok: has("why", "trade-off", "tradeoff", "counter", "what am i missing", "alternatives", "objection"),
    },
    iteration: {
      ok: has("ask me", "clarif", "if unclear", "if ambiguous", "confidence", "uncertain"),
    },
  };

  return ELEMENTS.map((el) => {
    const c = checks[el.id];
    let status: AuditStatus = c.ok ? "present" : "missing";
    if (status === "present" && c.weakIf) status = "weak";
    return {
      id: el.id,
      label: el.label,
      status,
      suggestion: el.tipBody,
    };
  });
}

export interface StarterTemplate {
  id: string;
  label: string;
  description: string;
  values: Values;
}

export const STARTERS: StarterTemplate[] = [
  {
    id: "strategy",
    label: "Product / Strategy",
    description: "Sharpen a fuzzy strategic question.",
    values: {
      role: "Senior product strategist who has shipped 0-to-1 SaaS products and led pricing redesigns at companies like Linear and Notion.",
      context:
        "I lead product at an early-stage B2B SaaS. We're seeing strong top-of-funnel but ~40% drop-off before users hit the 'aha' moment in week 2.",
      task: "Diagnose the most likely activation failure modes and propose 3 experiments I could run in the next sprint.",
      format: "A short summary, then a table with columns: Hypothesis | Experiment | Metric | Risk.",
    },
  },
  {
    id: "outreach",
    label: "Job Search / Outreach",
    description: "Draft a cold message that doesn't feel cold.",
    values: {
      role: "Career coach who has placed senior PMs at Stripe, Figma, and Airbnb.",
      context:
        "I'm a PM with 6 years in fintech, exploring climate tech. I want to reach out to a Director of Product at a Series B climate startup I've never met.",
      task: "Draft three opening lines for a LinkedIn cold message that earn a reply without sounding scripted.",
      tone: "Warm, concise, specific — like a smart peer, not a recruiter.",
      constraints: "Don't use the words 'passionate', 'reach out', or 'circle back'. Keep each opener under 40 words.",
    },
  },
  {
    id: "writing",
    label: "Personal Writing",
    description: "Tighten an essay or post before publishing.",
    values: {
      role: "Editor who has shaped pieces for The Atlantic and Stratechery.",
      task: "Edit the draft below for clarity, rhythm, and argumentative tension — without flattening my voice.",
      tone: "Conversational but rigorous. Cut filler, preserve idiosyncrasy.",
      format: "Return the revised draft, then a short list of the 3 structural changes you made and why.",
    },
  },
];
