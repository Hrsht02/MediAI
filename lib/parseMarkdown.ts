/**
 * Parses the Gemini markdown response into structured sections.
 * Each section has a title and content (array of lines).
 */
export interface Section {
  title: string;
  content: string[];
}

export function parseMarkdownSections(markdown: string): Section[] {
  const lines = markdown.split("\n");
  const sections: Section[] = [];
  let current: Section | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (line.startsWith("# ")) {
      if (current) sections.push(current);
      current = { title: line.replace(/^# /, ""), content: [] };
    } else if (line.startsWith("## ")) {
      if (current) sections.push(current);
      current = { title: line.replace(/^## /, ""), content: [] };
    } else if (current) {
      if (line.startsWith("- ") || line.startsWith("* ")) {
        current.content.push("• " + line.slice(2));
      } else if (line.startsWith("**") && line.endsWith("**")) {
        current.content.push(line.replace(/\*\*/g, ""));
      } else if (line) {
        // strip inline bold markers
        current.content.push(line.replace(/\*\*(.*?)\*\*/g, "$1"));
      }
    }
  }

  if (current) sections.push(current);
  return sections;
}
