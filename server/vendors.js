// Known AI vendors. First match wins, so specific patterns go above general ones.
// [tool name, category, billing ("Usage" or "Seat"), pattern on the statement text]
export const VENDORS = [
  ["Cursor", "Coding assistant", "Usage", /ANYSPHERE|\bCURSOR\b/],
  ["GitHub Copilot", "Coding assistant", "Usage", /COPILOT/],
  ["Windsurf", "Coding assistant", "Seat", /WINDSURF|CODEIUM/],
  ["Replit", "Coding assistant", "Usage", /REPLIT/],
  ["Lovable", "Coding assistant", "Usage", /LOVABLE/],
  ["Anthropic API", "AI models (API)", "Usage", /ANTHROPIC.*API|API.*ANTHROPIC/],
  ["Claude", "Chat assistant", "Seat", /ANTHROPIC|CLAUDE\.AI|\bCLAUDE\b/],
  ["OpenAI API", "AI models (API)", "Usage", /OPENAI.*\bAPI\b/],
  ["ChatGPT", "Chat assistant", "Seat", /CHATGPT|OPENAI/],
  ["Gemini", "Chat assistant", "Seat", /GEMINI|GOOGLE ONE AI/],
  ["Perplexity", "Search assistant", "Seat", /PERPLEXITY/],
  ["Midjourney", "Creative AI", "Seat", /MIDJOURNEY/],
  ["ElevenLabs", "Creative AI", "Usage", /ELEVENLABS|ELEVEN LABS/],
  ["Notion AI", "Productivity AI", "Seat", /NOTION.*\bAI\b/],
  ["Grammarly", "Productivity AI", "Seat", /GRAMMARLY/],
  ["Otter.ai", "Productivity AI", "Seat", /OTTER\.AI/],
  ["Fireflies", "Productivity AI", "Seat", /FIREFLIES/],
  ["Hugging Face", "AI models (API)", "Usage", /HUGGING ?FACE/],
  ["Mistral", "AI models (API)", "Usage", /MISTRAL/],
];

export const norm = (s) => String(s).toUpperCase().replace(/\s+/g, " ").trim();

// Returns { tool, category, billing } or null. override: "AI" | "NOT" | null
export function classify(description, override) {
  if (override === "NOT") return null;
  const k = norm(description);
  const v = VENDORS.find((v) => v[3].test(k));
  if (v) return { tool: v[0], category: v[1], billing: v[2] };
  if (override === "AI") {
    const name = description.replace(/[*#].*$/, "").trim().slice(0, 28) || description;
    return { tool: name, category: "Other AI", billing: "Seat" };
  }
  return null;
}
