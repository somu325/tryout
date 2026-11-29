import type { XmlElementNode } from "@/lib/xml";

export interface XmlDomTreeProps {
  node: XmlElementNode;
  depth?: number;
}

/**
 * Reusable SSR-safe XML-to-DOM component.
 * Projects a backend `XmlElementNode` tree directly into semantic HTML DOM elements
 * without `dangerouslySetInnerHTML`.
 */
export function XmlDomTree({ node, depth = 0 }: XmlDomTreeProps) {
  const attributes = Object.entries(node.attributes ?? {}).filter(
    ([, value]) => value !== null && value !== undefined
  );

  const children = (node.children ?? []).filter(
    (child): child is XmlElementNode | string | number | boolean =>
      child !== null && child !== undefined
  );

  const isLeafText =
    children.length > 0 && children.every((child) => typeof child !== "object");

  return (
    <div
      data-xml-tag={node.tag}
      className={depth > 0 ? "ml-4 border-l border-slate-200 pl-3 mt-1.5" : ""}
    >
      <div className="flex flex-wrap items-baseline gap-1.5 font-mono text-xs">
        <span className="font-semibold text-indigo-700">&lt;{node.tag}</span>
        {attributes.map(([key, value]) => (
          <span key={key} className="text-slate-600">
            <span className="text-amber-700">{key}</span>=
            <span className="text-emerald-700">&quot;{String(value)}&quot;</span>
          </span>
        ))}
        <span className="font-semibold text-indigo-700">
          {children.length === 0 ? " /&gt;" : "&gt;"}
        </span>

        {isLeafText ? (
          <>
            <span className="text-slate-900 font-sans text-xs">
              {children.map((child) => String(child)).join("")}
            </span>
            <span className="font-semibold text-indigo-700">
              &lt;/{node.tag}&gt;
            </span>
          </>
        ) : null}
      </div>

      {!isLeafText && children.length > 0 ? (
        <div>
          {children.map((child, index) => {
            if (typeof child === "object") {
              return (
                <XmlDomTree
                  key={`${child.tag}-${index}`}
                  node={child}
                  depth={depth + 1}
                />
              );
            }
            return (
              <div
                key={index}
                className="ml-4 pl-3 mt-1 text-xs text-slate-800"
              >
                {String(child)}
              </div>
            );
          })}
          <div className="font-mono text-xs font-semibold text-indigo-700 mt-1">
            &lt;/{node.tag}&gt;
          </div>
        </div>
      ) : null}
    </div>
  );
}
