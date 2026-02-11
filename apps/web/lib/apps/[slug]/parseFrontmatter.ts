import logger from "@calcom/lib/logger";
import yaml from "js-yaml";

const log = logger.getSubLogger({ prefix: ["lib", "parseFrontmatter"] });

const FRONTMATTER_REGEX = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Parses markdown content with YAML frontmatter
 * Replaces gray-matter to use js-yaml 4.x directly (yaml.load is safe by default)
 */
export function parseFrontmatter(source: string): { data: Record<string, unknown>; content: string } {
  const match = source.match(FRONTMATTER_REGEX);

  if (!match) {
    return { data: {}, content: source };
  }

  let data: Record<string, unknown> = {};

  try {
    const parsed = yaml.load(match[1], { schema: yaml.JSON_SCHEMA });

    if (isRecord(parsed)) {
      data = parsed;
    }
  } catch (error) {
    log.warn("Invalid YAML frontmatter", { error });
  }

  return {
    data,
    content: source.slice(match[0].length),
  };
}
