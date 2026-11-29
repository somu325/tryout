import "server-only";
import { NextResponse } from "next/server";
import { buildXmlDocument, type BuildXmlOptions, type XmlElementNode } from "./builder";

/**
 * Returns an HTTP `application/xml` response from a backend `XmlElementNode` or XML string.
 */
export function xmlResponse(
  source: XmlElementNode | string,
  init?: { status?: number; cacheControl?: string; options?: BuildXmlOptions }
): NextResponse {
  const body =
    typeof source === "string"
      ? source
      : buildXmlDocument(source, init?.options);

  return new NextResponse(body, {
    status: init?.status ?? 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": init?.cacheControl ?? "no-store",
    },
  });
}
