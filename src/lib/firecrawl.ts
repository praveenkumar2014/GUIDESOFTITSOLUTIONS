import type { ListingModule } from "@/db/schema";

export type FirecrawlMode = "scrape" | "map" | "search";
export type FirecrawlEngine = "firecrawl" | "local";

export type ScrapeLink = { url: string; title?: string | null };

export type ScrapeOutcome = {
  engine: FirecrawlEngine;
  mode: FirecrawlMode;
  url: string | null;
  query: string | null;
  status: "success" | "failed";
  title: string | null;
  description: string | null;
  markdown: string;
  links: ScrapeLink[];
  credits: number;
  durationMs: number;
  note: string;
};

const FIRECRAWL_BASE = process.env.FIRECRAWL_BASE_URL || "https://api.firecrawl.dev";

export function isFirecrawlConfigured() {
  return Boolean(process.env.FIRECRAWL_API_KEY);
}

export function firecrawlStatusLabel() {
  return isFirecrawlConfigured()
    ? "Firecrawl live · API key detected"
    : "Firecrawl-compatible local engine · add FIRECRAWL_API_KEY for the hosted API";
}

function apiKey() {
  return process.env.FIRECRAWL_API_KEY;
}

async function callFirecrawl(path: string, body: Record<string, unknown>) {
  const key = apiKey();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (key) headers.Authorization = `Bearer ${key}`;
  const response = await fetch(`${FIRECRAWL_BASE}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(22_000),
    cache: "no-store",
  });
  const payload = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  if (!response.ok || !payload) {
    const message =
      (payload && typeof payload.error === "string" && payload.error) || `Firecrawl responded ${response.status}`;
    throw new Error(message);
  }
  return payload;
}

function decodeEntities(value: string) {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)));
}

export function htmlToMarkdown(html: string, baseUrl: string) {
  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ");

  const text = stripped
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, (_, inner: string) => `\n# ${cleanInline(inner)}\n`)
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, inner: string) => `\n## ${cleanInline(inner)}\n`)
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, inner: string) => `\n### ${cleanInline(inner)}\n`)
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner: string) => `\n- ${cleanInline(inner)}`)
    .replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, inner: string) => {
      const label = cleanInline(inner);
      if (!label) return " ";
      try {
        return ` [${label}](${new URL(href, baseUrl).toString()}) `;
      } catch {
        return ` ${label} `;
      }
    })
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  return decodeEntities(text)
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .trim();
}

function cleanInline(html: string) {
  return decodeEntities(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function extractHtmlMeta(html: string) {
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  const description =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)?.[1] ??
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i)?.[1] ??
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i)?.[1];
  return {
    title: title ? cleanInline(title).slice(0, 160) : null,
    description: description ? cleanInline(description).slice(0, 320) : null,
  };
}

function extractLinks(html: string, baseUrl: string, limit: number) {
  const seen = new Set<string>();
  const links: ScrapeLink[] = [];
  for (const match of html.matchAll(/<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    try {
      const absolute = new URL(match[1], baseUrl);
      if (!["http:", "https:"].includes(absolute.protocol)) continue;
      const key = absolute.origin + absolute.pathname;
      if (seen.has(key)) continue;
      seen.add(key);
      links.push({ url: key, title: cleanInline(match[2]).slice(0, 110) || null });
      if (links.length >= limit) break;
    } catch {
      continue;
    }
  }
  return links;
}

async function fetchPage(url: string) {
  const response = await fetch(url, {
    headers: {
      "user-agent":
        "Mozilla/5.0 (compatible; GuideSoftCrawler/2.0; +https://guideitsol.com) AppleWebKit/537.36 Chrome/131 Safari/537.36",
      accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(12_000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Target responded ${response.status}`);
  return response.text();
}

/** Local, dependency-free equivalent of a headless scrape: fetch → clean markdown + links. */
export async function localScrape(url: string, limit = 40): Promise<ScrapeOutcome> {
  const started = Date.now();
  try {
    const html = await fetchPage(url);
    const meta = extractHtmlMeta(html);
    const markdown = htmlToMarkdown(html, url);
    return {
      engine: "local",
      mode: "scrape",
      url,
      query: null,
      status: "success",
      title: meta.title,
      description: meta.description,
      markdown: markdown.slice(0, 20_000),
      links: extractLinks(html, url, limit),
      credits: 1,
      durationMs: Date.now() - started,
      note: "Rendered with the built-in HTML extractor (Firecrawl-compatible markdown output).",
    };
  } catch (error) {
    return {
      engine: "local",
      mode: "scrape",
      url,
      query: null,
      status: "failed",
      title: null,
      description: null,
      markdown: "",
      links: [],
      credits: 0,
      durationMs: Date.now() - started,
      note: error instanceof Error ? error.message : "Scrape failed",
    };
  }
}

export async function localMap(url: string, limit = 60): Promise<ScrapeOutcome> {
  const started = Date.now();
  const links: ScrapeLink[] = [];
  const seen = new Set<string>();
  const push = (item: ScrapeLink) => {
    if (!item.url || seen.has(item.url) || links.length >= limit) return;
    seen.add(item.url);
    links.push(item);
  };

  try {
    const html = await fetchPage(url);
    for (const link of extractLinks(html, url, limit)) push(link);
  } catch {
    // sitemap may still be reachable below
  }

  try {
    const origin = new URL(url).origin;
    const sitemap = await fetchPage(`${origin}/sitemap.xml`);
    for (const match of sitemap.matchAll(/<loc>([^<]+)<\/loc>/gi)) {
      push({ url: match[1].trim(), title: null });
    }
  } catch {
    // ignore missing sitemap
  }

  const meta = links.length > 0 ? "Mapped from page links + sitemap.xml" : "No routes discovered";
  return {
    engine: "local",
    mode: "map",
    url,
    query: null,
    status: links.length ? "success" : "failed",
    title: null,
    description: null,
    markdown: links.map((link, index) => `${index + 1}. ${link.url}`).join("\n"),
    links,
    credits: 1,
    durationMs: Date.now() - started,
    note: `${meta} · Firecrawl /v2/map compatible output.`,
  };
}

const fallbackSearchIndex: { url: string; title: string; description: string }[] = [
  { url: "https://www.coursera.org/browse/data-science", title: "Coursera · Data Science", description: "Data science courses, specialisations and professional certificates." },
  { url: "https://www.coursera.org/browse/computer-science", title: "Coursera · Computer Science", description: "Programming, mobile and web development programs." },
  { url: "https://www.coursera.org/browse/information-technology", title: "Coursera · Information Technology", description: "Cloud, security, networking and support certificates." },
  { url: "https://www.coursera.org/browse/business", title: "Coursera · Business", description: "Finance, marketing, leadership and strategy courses." },
  { url: "https://www.coursera.org/professional-certificates", title: "Coursera · Professional Certificates", description: "Job-ready certificates from Google, IBM, Meta and Microsoft." },
  { url: "https://www.coursera.org/learn/machine-learning", title: "Machine Learning Specialization", description: "Supervised learning, neural networks and practical ML advice." },
  { url: "https://www.coursera.org/learn/python", title: "Python for Everybody", description: "Programming foundations with Charles Severance." },
  { url: "https://www.coursera.org/learn/prompt-engineering", title: "Prompt Engineering for Professionals", description: "Reliable prompts, structured outputs and evaluation." },
  { url: "https://nextjs.org/docs", title: "Next.js docs", description: "App Router, caching and server components reference." },
  { url: "https://platform.openai.com/docs", title: "OpenAI platform docs", description: "LLM SDK, tool calling, structured output and evals." },
];

export async function localSearch(query: string, limit = 10): Promise<ScrapeOutcome> {
  const started = Date.now();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const ranked = fallbackSearchIndex
    .map((item) => {
      const haystack = `${item.title} ${item.description} ${item.url}`.toLowerCase();
      const score = words.reduce((sum, word) => sum + (haystack.includes(word) ? 1 : 0), 0);
      return { item, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => item);

  return {
    engine: "local",
    mode: "search",
    url: null,
    query,
    status: ranked.length ? "success" : "failed",
    title: `Search · ${query}`,
    description: null,
    markdown: ranked.map((item, index) => `${index + 1}. [${item.title}](${item.url}) — ${item.description}`).join("\n"),
    links: ranked.map((item) => ({ url: item.url, title: item.title })),
    credits: 1,
    durationMs: Date.now() - started,
    note: "Local source index. Set FIRECRAWL_API_KEY to run live web search through Firecrawl.",
  };
}

export async function runFirecrawl(input: {
  mode: FirecrawlMode;
  url?: string;
  query?: string;
  limit?: number;
}): Promise<ScrapeOutcome> {
  const started = Date.now();
  const limit = Math.min(Math.max(input.limit ?? 40, 1), 200);
  const url = input.url?.trim() ?? "";
  const query = input.query?.trim() ?? "";
  const key = apiKey();

  if (key) {
    try {
      if (input.mode === "scrape") {
        const payload = await callFirecrawl("/v2/scrape", {
          url,
          formats: ["markdown", "links"],
          onlyMainContent: true,
          timeout: 18_000,
        });
        const data = (payload.data ?? payload) as {
          markdown?: string;
          links?: string[];
          metadata?: { title?: string; description?: string };
        };
        return {
          engine: "firecrawl",
          mode: "scrape",
          url,
          query: null,
          status: "success",
          title: data.metadata?.title ?? null,
          description: data.metadata?.description ?? null,
          markdown: (data.markdown ?? "").slice(0, 20_000),
          links: (data.links ?? []).slice(0, limit).map((link) => ({ url: link })),
          credits: 1,
          durationMs: Date.now() - started,
          note: "Scraped with the hosted Firecrawl /v2/scrape API.",
        };
      }

      if (input.mode === "map") {
        const payload = await callFirecrawl("/v2/map", {
          url,
          limit,
          includeSubdomains: false,
          ignoreQueryParameters: true,
          sitemap: "include",
        });
        const data = (payload.data ?? payload) as { links?: { url: string; title?: string }[] };
        const links = (data.links ?? []).slice(0, limit);
        return {
          engine: "firecrawl",
          mode: "map",
          url,
          query: null,
          status: "success",
          title: null,
          description: null,
          markdown: links.map((link, index) => `${index + 1}. ${link.url}`).join("\n"),
          links,
          credits: 1,
          durationMs: Date.now() - started,
          note: "Mapped with the hosted Firecrawl /v2/map API.",
        };
      }

      const payload = await callFirecrawl("/v2/search", { query, limit });
      const data = (payload.data ?? payload) as {
        web?: { url: string; title?: string; description?: string }[];
      };
      const web = (data.web ?? []).slice(0, limit);
      return {
        engine: "firecrawl",
        mode: "search",
        url: null,
        query,
        status: "success",
        title: `Search · ${query}`,
        description: null,
        markdown: web.map((item, index) => `${index + 1}. [${item.title ?? item.url}](${item.url}) — ${item.description ?? ""}`).join("\n"),
        links: web.map((item) => ({ url: item.url, title: item.title ?? null })),
        credits: 1,
        durationMs: Date.now() - started,
        note: "Searched with the hosted Firecrawl /v2/search API.",
      };
    } catch (error) {
      const fallback =
        input.mode === "scrape"
          ? await localScrape(url, limit)
          : input.mode === "map"
            ? await localMap(url, limit)
            : await localSearch(query, limit);
      return {
        ...fallback,
        durationMs: Date.now() - started,
        note: `${fallback.note} Firecrawl call failed (${error instanceof Error ? error.message : "unknown error"}), so the local engine handled it.`,
      };
    }
  }

  if (input.mode === "scrape") return localScrape(url, limit);
  if (input.mode === "map") return localMap(url, limit);
  return localSearch(query, limit);
}

const SKILL_VOCAB = [
  "React", "Next.js", "TypeScript", "JavaScript", "Python", "SQL", "Java", "Kotlin", "Swift", "Flutter",
  "Django", "FastAPI", "Node.js", "Spring Boot", "Docker", "Kubernetes", "Terraform", "AWS", "Azure", "GCP",
  "CI/CD", "GitHub Actions", "Playwright", "Selenium", "QA Automation", "Machine Learning", "Deep Learning",
  "Generative AI", "AI Agents", "Prompt Engineering", "LLM SDK", "RAG", "Data Science", "pandas", "Tableau",
  "Figma", "UX Research", "Design Systems", "SAP", "SAP FICO", "S/4HANA", "Scrum", "Jira", "Excel",
  "Cybersecurity", "Linux", "Networking", "Statistics", "Communication", "Leadership", "Finance", "Marketing",
];

const CATEGORY_HINTS: { slug: string; words: string[] }[] = [
  { slug: "ai", words: ["ai", "artificial intelligence", "llm", "machine learning", "agent", "prompt", "neural"] },
  { slug: "data-science", words: ["data", "analytics", "sql", "statistics", "pandas", "visualisation"] },
  { slug: "computer-science", words: ["programming", "software", "web", "developer", "python", "java", "mobile"] },
  { slug: "information-technology", words: ["cloud", "devops", "security", "network", "aws", "azure", "kubernetes"] },
  { slug: "business", words: ["business", "management", "finance", "marketing", "strategy", "consulting"] },
  { slug: "health", words: ["health", "clinical", "medical", "public health"] },
  { slug: "math-logic", words: ["math", "algebra", "statistics", "logic"] },
  { slug: "language", words: ["english", "language", "writing", "communication"] },
  { slug: "personal-development", words: ["career", "productivity", "communication", "leadership"] },
  { slug: "physical-science", words: ["physics", "engineering", "electronics", "chemistry"] },
  { slug: "social-sciences", words: ["psychology", "economics", "policy", "society"] },
  { slug: "arts-humanities", words: ["design", "art", "history", "creative", "figma", "ux"] },
];

export type ListingDraft = {
  title: string;
  slug: string;
  categorySlug: string;
  partnerSlug: string;
  level: string;
  durationHours: number;
  weeks: number;
  summary: string;
  skills: string[];
  outcomes: string[];
  modules: ListingModule[];
  kind: "course" | "specialization" | "professional-certificate" | "degree";
  sourceUrl: string;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export function inferCategory(text: string) {
  const haystack = text.toLowerCase();
  let best = { slug: "computer-science", score: 0 };
  for (const category of CATEGORY_HINTS) {
    const score = category.words.reduce((sum, word) => sum + (haystack.includes(word) ? 1 : 0), 0);
    if (score > best.score) best = { slug: category.slug, score };
  }
  return best.slug;
}

export function extractListingDraft(outcome: ScrapeOutcome, overrides?: { categorySlug?: string; partnerSlug?: string }): ListingDraft {
  const body = outcome.markdown || "";
  const firstHeading = body.match(/^#\s+(.+)$/m)?.[1]?.trim();
  const headings = [...body.matchAll(/^#{1,3}\s+(.+)$/gm)].map((match) => match[1].trim());
  const listItems = [...body.matchAll(/^[-*]\s+(.+)$/gm)].map((match) => match[1].trim());
  const paragraphs = body
    .split(/\n{2,}/)
    .map((block) => block.replace(/^#{1,6}\s+/, "").trim())
    .filter((block) => block.length > 90 && !block.startsWith("-"));

  const rawTitle = outcome.title || firstHeading || outcome.url?.split("/").filter(Boolean).pop() || "Scraped program";
  const title = rawTitle.replace(/\s*[|·—]\s*(Coursera|edX|Udemy).*$/i, "").slice(0, 110).trim();
  const haystack = `${title} ${outcome.description ?? ""} ${body.slice(0, 4000)}`;
  const matchedSkills = SKILL_VOCAB.filter((skill) => haystack.toLowerCase().includes(skill.toLowerCase()));
  const skills = matchedSkills
    .filter(
      (skill) =>
        !matchedSkills.some(
          (other) => other !== skill && other.length > skill.length && other.toLowerCase().includes(skill.toLowerCase()),
        ),
    )
    .slice(0, 6);
  const summary =
    (outcome.description ?? "").trim() ||
    paragraphs[0]?.slice(0, 280) ||
    `Imported from ${outcome.url ?? "the web"} by the Firecrawl agent. Review the extracted outline before publishing.`;
  const level = /advanced|expert/i.test(haystack) ? "Advanced" : /intermediate/i.test(haystack) ? "Intermediate" : "Beginner";
  const categorySlug = overrides?.categorySlug || inferCategory(haystack);
  const partnerSlug = overrides?.partnerSlug || "guide-soft-labs";
  const kind = /professional certificate/i.test(haystack)
    ? "professional-certificate"
    : /specialization|specialisation/i.test(haystack)
      ? "specialization"
      : "course";

  const outline: ListingModule[] = [];
  const sections = body.split(/^#{1,3}\s+/m).slice(1);
  for (const section of sections) {
    const [rawHeading, ...rest] = section.split("\n");
    const headingText = rawHeading.trim();
    if (!headingText || headingText.length > 90) continue;
    if (["overview", "about", "related", "reviews", "faq", "footer"].includes(headingText.toLowerCase())) continue;
    const lessons = rest
      .filter((line) => /^[-*]\s+/.test(line.trim()))
      .map((line) => line.replace(/^[-*]\s+/, "").slice(0, 90))
      .slice(0, 4);
    outline.push({ title: headingText, lessons: lessons.length ? lessons : ["Reviewed by the GuideSoft curriculum team"] });
    if (outline.length >= 4) break;
  }
  if (!outline.length) {
    outline.push({
      title: `${title} · module 1`,
      lessons: listItems.slice(0, 3).map((item) => item.slice(0, 90)).concat(["Imported outline — mentor review pending"]),
    });
  }

  const outcomes = headings
    .filter((heading) => heading.length > 12 && heading.length < 100)
    .slice(0, 4)
    .map((heading) => heading.replace(/^#+\s*/, ""));

  return {
    title,
    slug: `${slugify(title) || "imported-program"}`,
    categorySlug,
    partnerSlug,
    level,
    durationHours: 12,
    weeks: 4,
    summary,
    skills: skills.length ? skills : ["AI Agents", "Automation"],
    outcomes: outcomes.length
      ? outcomes
      : ["Understand the syllabus structure", "Map the outcomes to GuideSoft programs", "Review before publishing"],
    modules: outline,
    kind,
    sourceUrl: outcome.url ?? "",
  };
}
