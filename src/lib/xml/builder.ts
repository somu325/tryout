export type XmlAttributeValue = string | number | boolean | null | undefined;

export interface XmlElementNode {
  tag: string;
  attributes?: Record<string, XmlAttributeValue>;
  children?: Array<XmlElementNode | string | number | boolean | null | undefined>;
}

export interface BuildXmlOptions {
  /** Include the `<?xml version="1.0" encoding="UTF-8"?>` declaration. Defaults to `true`. */
  declaration?: boolean;
  /** Pretty-print with 2-space indentation. Defaults to `true`. */
  pretty?: boolean;
}

const VALID_XML_TAG_NAME = /^[A-Za-z_][A-Za-z0-9._:-]*$/;

const XML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

/**
 * Escapes special XML characters in text nodes and attribute values.
 */
export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => XML_ESCAPE_MAP[char] ?? char);
}

/**
 * Validates XML element/attribute identifiers to prevent malformed markup or injection.
 */
export function assertValidXmlName(name: string): string {
  if (!VALID_XML_TAG_NAME.test(name)) {
    throw new Error(`Invalid XML identifier: "${name}"`);
  }
  return name;
}

/**
 * Helper factory to construct a typed `XmlElementNode`.
 */
export function xmlElement(
  tag: string,
  attributes?: Record<string, XmlAttributeValue>,
  children?: XmlElementNode["children"]
): XmlElementNode {
  assertValidXmlName(tag);
  return { tag, attributes, children };
}

function serializeAttributes(
  attributes?: Record<string, XmlAttributeValue>
): string {
  if (!attributes) return "";

  const parts: string[] = [];
  for (const [key, value] of Object.entries(attributes)) {
    if (value === null || value === undefined) continue;
    assertValidXmlName(key);
    parts.push(`${key}="${escapeXml(String(value))}"`);
  }

  return parts.length > 0 ? ` ${parts.join(" ")}` : "";
}

/**
 * Serializes an `XmlElementNode` tree into an XML string.
 */
export function serializeXmlNode(
  node: XmlElementNode,
  pretty = true,
  depth = 0
): string {
  assertValidXmlName(node.tag);
  const indent = pretty ? "  ".repeat(depth) : "";
  const newline = pretty ? "\n" : "";
  const attrs = serializeAttributes(node.attributes);

  const rawChildren = (node.children ?? []).filter(
    (child): child is XmlElementNode | string | number | boolean =>
      child !== null && child !== undefined
  );

  if (rawChildren.length === 0) {
    return `${indent}<${node.tag}${attrs} />`;
  }

  const allPrimitive = rawChildren.every(
    (child) => typeof child !== "object"
  );

  if (allPrimitive) {
    const text = rawChildren.map((child) => escapeXml(String(child))).join("");
    return `${indent}<${node.tag}${attrs}>${text}</${node.tag}>`;
  }

  const serializedChildren = rawChildren
    .map((child) => {
      if (typeof child === "object") {
        return serializeXmlNode(child, pretty, depth + 1);
      }
      const childIndent = pretty ? "  ".repeat(depth + 1) : "";
      return `${childIndent}${escapeXml(String(child))}`;
    })
    .join(newline);

  return `${indent}<${node.tag}${attrs}>${newline}${serializedChildren}${newline}${indent}</${node.tag}>`;
}

/**
 * Builds a complete XML document string from a root `XmlElementNode`.
 */
export function buildXmlDocument(
  root: XmlElementNode,
  options: BuildXmlOptions = {}
): string {
  const { declaration = true, pretty = true } = options;
  const body = serializeXmlNode(root, pretty, 0);
  if (!declaration) {
    return body;
  }
  const separator = pretty ? "\n" : "";
  return `<?xml version="1.0" encoding="UTF-8"?>${separator}${body}`;
}
