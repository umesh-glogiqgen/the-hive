/**
 * Figma API Service
 * Used by Flux agent for UI/UX design workflows
 * Docs: https://www.figma.com/developers/api
 */

const FIGMA_API_TOKEN = process.env.FIGMA_API_TOKEN;
const FIGMA_API_BASE = "https://api.figma.com/v1";

interface FigmaNode {
  id: string;
  name: string;
  type: string;
  children?: FigmaNode[];
  fills?: any[];
  effects?: any[];
  absoluteBoundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

interface FigmaFile {
  name: string;
  lastModified: string;
  thumbnailUrl: string;
  version: string;
  document: FigmaNode;
  components: Record<string, any>;
  styles: Record<string, any>;
}

/**
 * Get Figma file details
 * Example file URL: https://www.figma.com/file/ABC123/MyDesign
 * Extract file key: ABC123
 */
export async function getFigmaFile(fileKey: string): Promise<FigmaFile> {
  if (!FIGMA_API_TOKEN) {
    throw new Error("FIGMA_API_TOKEN not set in environment");
  }

  const response = await fetch(`${FIGMA_API_BASE}/files/${fileKey}`, {
    headers: {
      "X-Figma-Token": FIGMA_API_TOKEN,
    },
  });

  if (!response.ok) {
    throw new Error(`Figma API error: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get image URLs from Figma file
 * Returns exportable PNG/SVG/JPG/PDF URLs for specific nodes
 */
export async function getFigmaImages(
  fileKey: string,
  nodeIds: string[],
  format: "png" | "svg" | "jpg" | "pdf" = "png",
  scale: number = 2
): Promise<Record<string, string>> {
  if (!FIGMA_API_TOKEN) {
    throw new Error("FIGMA_API_TOKEN not set in environment");
  }

  const ids = nodeIds.join(",");
  const url = `${FIGMA_API_BASE}/images/${fileKey}?ids=${ids}&format=${format}&scale=${scale}`;

  const response = await fetch(url, {
    headers: {
      "X-Figma-Token": FIGMA_API_TOKEN,
    },
  });

  if (!response.ok) {
    throw new Error(`Figma API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.images;
}

/**
 * Extract design tokens from Figma file
 * Useful for colors, typography, spacing, etc.
 */
export async function extractDesignTokens(fileKey: string) {
  const file = await getFigmaFile(fileKey);

  // Extract color styles
  const colors: Record<string, string> = {};
  Object.entries(file.styles || {}).forEach(([id, style]: [string, any]) => {
    if (style.styleType === "FILL") {
      colors[style.name] = style.description || id;
    }
  });

  // Extract text styles
  const typography: Record<string, any> = {};
  Object.entries(file.styles || {}).forEach(([id, style]: [string, any]) => {
    if (style.styleType === "TEXT") {
      typography[style.name] = style.description || id;
    }
  });

  return {
    colors,
    typography,
    components: Object.keys(file.components || {}),
  };
}

/**
 * Convert Figma node to React component structure
 * Simplified conversion - can be enhanced with AI
 */
export function figmaNodeToReact(node: FigmaNode): string {
  const { name, type, children } = node;

  // Map Figma types to React/HTML elements
  const typeMap: Record<string, string> = {
    FRAME: "div",
    RECTANGLE: "div",
    TEXT: "p",
    GROUP: "div",
    VECTOR: "svg",
    INSTANCE: "div",
  };

  const element = typeMap[type] || "div";
  const childrenCode = children
    ? children.map((child) => figmaNodeToReact(child)).join("\n")
    : "";

  return `
<${element} className="${name.toLowerCase().replace(/\s+/g, "-")}">
  ${childrenCode}
</${element}>
  `.trim();
}

/**
 * Generate shadcn/ui component from Figma design
 * This is a helper that Flux can use with AI to convert designs to code
 */
export async function generateComponentFromFigma(
  fileKey: string,
  nodeId: string,
  componentName: string
): Promise<string> {
  const file = await getFigmaFile(fileKey);

  // Find the specific node
  const findNode = (nodes: FigmaNode): FigmaNode | null => {
    if (nodes.id === nodeId) return nodes;
    if (nodes.children) {
      for (const child of nodes.children) {
        const found = findNode(child);
        if (found) return found;
      }
    }
    return null;
  };

  const node = findNode(file.document);
  if (!node) {
    throw new Error(`Node ${nodeId} not found in file`);
  }

  // Convert to React structure
  const reactCode = figmaNodeToReact(node);

  // Wrap in component template
  return `
"use client";

import { cn } from "@/lib/utils";

interface ${componentName}Props {
  className?: string;
}

export function ${componentName}({ className }: ${componentName}Props) {
  return (
    ${reactCode}
  );
}
  `.trim();
}

/**
 * Get team projects (requires team access)
 */
export async function getTeamProjects(teamId: string) {
  if (!FIGMA_API_TOKEN) {
    throw new Error("FIGMA_API_TOKEN not set in environment");
  }

  const response = await fetch(`${FIGMA_API_BASE}/teams/${teamId}/projects`, {
    headers: {
      "X-Figma-Token": FIGMA_API_TOKEN,
    },
  });

  if (!response.ok) {
    throw new Error(`Figma API error: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Example usage for Flux agent:
 *
 * 1. Designer creates UI in Figma
 * 2. Flux fetches the design using getFigmaFile()
 * 3. Flux extracts design tokens (colors, fonts)
 * 4. Flux generates React component code
 * 5. Minion implements the component in the app
 * 6. Lint reviews the code
 * 7. Probe tests the component
 * 8. Xalt deploys to production
 */
