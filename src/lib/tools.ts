/** The MCP tool catalog that `scripts/sync-mcp-tools.mjs` writes. Never edit by hand. */
import catalog from '../data/tools.json';

export interface ToolSchemaProperty {
  type?: string | string[];
  enum?: string[];
  description?: string;
}

export interface ToolInputSchema {
  type?: string;
  required?: string[];
  /** Every parameter of the tool; a JSON-imported schema types absent keys as `undefined`. */
  properties?: Record<string, ToolSchemaProperty | undefined>;
}

export interface McpTool {
  name: string;
  tier: string;
  description: string;
  inputSchema?: ToolInputSchema;
}

export const tools: readonly McpTool[] = catalog.tools;
export const batchLimit: number = catalog.batchLimit;
export const toolCount: number = tools.length;

/** Anchor of a tool's full text on the reference page. */
export const toolHref = (name: string): string => `/docs/reference/mcp-tools/#${name}`;

const SUMMARY_MAX = 220;

/** The opening sentence when it is short enough for a table row, else a clipped lead. */
export function summarize(description: string): string {
  const text = description.trim();
  const sentence = text.match(/^(.+?[.:])(?:\s|$)/);
  if (sentence && sentence[1].length <= SUMMARY_MAX) return sentence[1].replace(/:$/, '');
  return text.length > SUMMARY_MAX ? `${text.slice(0, SUMMARY_MAX - 1).trimEnd()}…` : text;
}
