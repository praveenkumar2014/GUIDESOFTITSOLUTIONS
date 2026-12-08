import OpenAI from "openai";
import type { Course } from "@/db/schema";
import { getCourses } from "@/lib/data";

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type EngineInfo = {
  engine: "openai" | "local";
  model: string;
  label: string;
};

const FALLBACK_MODEL = "guidesoft-copilot-local";

export function getEngineInfo(): EngineInfo {
  const key = process.env.OPENAI_API_KEY || process.env.LLM_API_KEY;
  const model =
    process.env.LLM_MODEL || process.env.OPENAI_MODEL || process.env.OPENAI_DEFAULT_MODEL || "gpt-4o-mini";
  if (!key) {
    return { engine: "local", model: FALLBACK_MODEL, label: "Local catalog engine" };
  }
  return { engine: "openai", model, label: `LLM SDK · ${model}` };
}

function client() {
  const apiKey = process.env.OPENAI_API_KEY || process.env.LLM_API_KEY;
  if (!apiKey) return null;
  const baseURL = process.env.LLM_BASE_URL || process.env.OPENAI_BASE_URL;
  return new OpenAI({ apiKey, baseURL, maxRetries: 1, timeout: 25_000 });
}

const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;

function catalogContext(catalog: Course[]) {
  return catalog
    .map(
      (course) =>
        `- ${course.title} (slug: /courses/${course.slug}) | track: ${course.trackSlug} | level: ${course.level} | ${course.durationWeeks} weeks / ${course.hours} hrs | fee ${rupees(course.feeInr)} | next batch ${course.nextBatch} | placement ${course.placementRate}% | skills: ${course.skills.join(", ")}`,
    )
    .join("\n");
}

const SYSTEM_PROMPT = `You are GuideSoft Copilot, the AI learning advisor for GuideSoft IT Solutions and Training Center (Hyderabad, online & classroom).
You help learners choose tech and AI programs, understand fees, batches, placement support and the platform's AI agents and CI/CD tooling.
Rules:
- Be concise (max 180 words) and concrete. Use short markdown bullets and bold course names.
- Only recommend courses that appear in the CATALOG context, and mention its fee, duration and level.
- Placements: GuideSoft runs 100% assured placement support through IT software trainings; contact 888 4162 999 / 8500 64 7979, info@guideitsol.com.
- If asked about the platform: browser agents (headless Chrome/Playwright) keep syllabi current, an LLM SDK powers this copilot, and GitHub Actions CI/CD auto-builds the app from all sources.
- Never invent discounts, guarantees beyond placement support, or partners that are not listed.`;

function keywordScore(query: string, course: Course) {
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9+#.]+/)
    .filter((word) => word.length > 2 && !STOP.has(word));
  if (!words.length) return 0;
  const haystack = `${course.title} ${course.trackSlug} ${course.summary} ${course.skills.join(" ")} ${course.stack.join(" ")} ${course.level}`.toLowerCase();
  let score = 0;
  for (const word of words) {
    if (haystack.includes(word)) score += 2;
    if (course.title.toLowerCase().includes(word)) score += 3;
  }
  if (query.toLowerCase().includes(course.trackSlug.replace("-", " "))) score += 2;
  return score;
}

const STOP = new Set([
  "the",
  "and",
  "for",
  "with",
  "you",
  "your",
  "can",
  "how",
  "what",
  "which",
  "are",
  "want",
  "need",
  "learn",
  "course",
  "courses",
  "please",
  "about",
  "should",
  "best",
  "tell",
  "job",
  "into",
  "from",
  "that",
  "this",
  "have",
  "will",
  "give",
  "help",
]);

function localAnswer(question: string, catalog: Course[]) {
  const q = question.toLowerCase();
  const ranked = catalog
    .map((course) => ({ course, score: keywordScore(question, course) }))
    .sort((a, b) => b.score - a.score)
    .filter((item) => item.score > 0)
    .slice(0, 3);
  const picks = ranked.length ? ranked.map((item) => item.course) : catalog.filter((c) => c.featured).slice(0, 3);
  const bullet = picks
    .map(
      (course) =>
        `- **${course.title}** · ${course.level} · ${course.durationWeeks} weeks · ${rupees(course.feeInr)} · placement ${course.placementRate}% → /courses/${course.slug}`,
    )
    .join("\n");

  if (/fee|cost|price|emi|install?ment|afford/.test(q)) {
    return `**Fees & flexible payment**\n\n${bullet}\n\nAll programs include lab access, mentor reviews and placement support. Fees can be paid in up to 3 instalments; weekend batches are available for working professionals. Talk to admissions on **888 4162 999 / 8500 64 7979** for the current offer and EMI options.`;
  }

  if (/placement|job|salary|interview|hiring|career switch/.test(q)) {
    return `**100% assured placement support**\n\nEvery program ends with a placement sprint: resume rebuild, GitHub portfolio review, 3 mock interviews and partner referrals. Recommended tracks for a quick switch:\n\n${bullet}\n\nShare your resume at info@guideitsol.com and the placement cell will map you to live partner requirements.`;
  }

  if (/agent|browser|chrome|headless|playwright|crawler/.test(q)) {
    return `**AI agent fleet**\n\nOur **Chrome Scout** launches headless Chrome (Playwright) to read vendor documentation, **Browser QA** runs end-to-end journeys and accessibility audits, and **Curriculum Crawler** keeps all ${catalog.length} program syllabi aligned to the latest releases. Try a live run from /agents and read the extracted page structure plus the LLM summary.`;
  }

  if (/ci\/cd|cicd|pipeline|deploy|build|devops pipeline|github actions/.test(q)) {
    return `**CI/CD pipeline**\n\nThe platform ships through GitHub Actions: install → typecheck → build → Playwright E2E → deploy, plus a nightly LLM eval suite. Every run is recorded with stage logs at /pipeline, and the skills-graph pipeline auto-builds the catalog from all monitored sources.`;
  }

  if (/batch|timing|weekend|duration|schedule|online|classroom/.test(q)) {
    return `**Batches & delivery**\n\n- Weekday classroom (Hyderabad) and online live batches start every Monday\n- Weekend online batches for working professionals\n- Every program includes recorded sessions, lab tasks and mentor office hours\n\nCurrent options:\n${bullet}`;
  }

  if (/ai|llm|genai|generative|machine learning|agentic/.test(q)) {
    const aiCourses = catalog.filter((course) => course.trackSlug === "ai-data").slice(0, 3);
    return `**Start with the AI track**\n\n${aiCourses
      .map(
        (course) =>
          `- **${course.title}** · ${course.level} · ${course.durationWeeks} weeks · ${rupees(course.feeInr)} → /courses/${course.slug}`,
      )
      .join("\n")}\n\nThe strongest sequence is *Generative AI for Full-Stack Developers* first, then *AI Agent Engineering with LLMs*, then *MLOps & Production AI Systems*.`;
  }

  return `**Here is where I would start you**\n\n${bullet}\n\nTell me your background (fresher / years of experience), preferred mode (online or classroom) and target role — I will turn that into a week-by-week plan. You can also try a live browser-agent run at /agents or check release automation at /pipeline.`;
}

export async function summarizePage(input: {
  agentName: string;
  objective: string;
  target: string;
  title: string;
  headings: string[];
  snippet: string;
}): Promise<{ summary: string; tokens: number; model: string }> {
  const engine = getEngineInfo();
  const catalog = await getCourses();
  const facts = [
    `Agent: ${input.agentName}`,
    `Objective: ${input.objective}`,
    `URL: ${input.target}`,
    `Page title: ${input.title || "unknown"}`,
    `Headings: ${input.headings.join(" | ") || "none"}`,
    `Extract: ${input.snippet.slice(0, 700)}`,
  ].join("\n");

  const api = client();
  if (api) {
    try {
      const completion = await api.chat.completions.create({
        model: engine.model,
        temperature: 0.3,
        max_tokens: 280,
        messages: [
          {
            role: "system",
            content:
              "You are a technical curriculum analyst for GuideSoft IT training. In under 90 words, summarise what the agent found and name 1-2 GuideSoft courses whose syllabus should be updated (use course titles only from the context). Start with a one-line finding, then a bullet 'Update:' line.",
          },
          { role: "system", content: `Catalog titles: ${catalog.map((course) => course.title).join("; ")}` },
          { role: "user", content: facts },
        ],
      });
      const summary = completion.choices[0]?.message?.content?.trim();
      if (summary) {
        return { summary, tokens: completion.usage?.total_tokens ?? 0, model: engine.model };
      }
    } catch {
      // fall through to local summary
    }
  }

  const haystack = `${input.objective} ${input.title} ${input.headings.join(" ")}`.toLowerCase();
  const matches = catalog
    .map((course) => ({
      title: course.title,
      score: course.skills.filter((skill) => {
        const token = (skill.toLowerCase().split(" ")[0] ?? "").replace(/[^a-z0-9.+]/g, "");
        if (token.length < 4) return false;
        return new RegExp(`\\b${token.replace(/\./g, "\\.")}\\b`).test(haystack);
      }).length,
    }))
    .sort((a, b) => b.score - a.score)
    .filter((item) => item.score > 0)
    .slice(0, 2);

  const finding = input.headings.length
    ? `Captured “${input.title || input.target}” with ${input.headings.length} section headings. Lead topics: ${input.headings.slice(0, 3).join(", ")}.`
    : `Collected signals for ${input.target}. No structured headings were exposed, so the agent relied on catalog metadata.`;
  const update = matches.length
    ? `Update: refresh week-level labs in ${matches.map((item) => item.title).join(" and ")} with these topics.`
    : "Update: flag the Track lead to review this source before the next batch starts.";

  return {
    summary: `${finding} ${update}`,
    tokens: Math.round(facts.length / 4),
    model: `${FALLBACK_MODEL} · grounded`,
  };
}

export async function askCopilot(messages: ChatTurn[]) {
  const catalog = await getCourses();
  const engine = getEngineInfo();
  const trimmed = messages.slice(-8).map((message) => ({
    role: message.role,
    content: message.content.slice(0, 2000),
  }));
  const lastUser = [...trimmed].reverse().find((message) => message.role === "user")?.content ?? "";

  const api = client();
  if (api) {
    try {
      const completion = await api.chat.completions.create({
        model: engine.model,
        temperature: 0.4,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "system", content: `CATALOG (live from PostgreSQL):\n${catalogContext(catalog)}` },
          ...trimmed,
        ],
      });
      const content = completion.choices[0]?.message?.content?.trim();
      if (content) {
        return { content, engine: "openai" as const, model: engine.model };
      }
    } catch {
      return {
        content: `${localAnswer(lastUser, catalog)}\n\n_(Live model unavailable — answered by the local catalog engine.)_`,
        engine: "local" as const,
        model: FALLBACK_MODEL,
      };
    }
  }

  return { content: localAnswer(lastUser, catalog), engine: "local" as const, model: FALLBACK_MODEL };
}
