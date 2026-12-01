import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { site } from "@/content/site";

type ProseProps = { children?: ReactNode; href?: string; start?: number };

// Turns prose (paragraphs of text, section headings, lists, tables, links, bold and
// inline code) into Markdown, so llms.txt and llms-full.txt carry the same
// words as the pages without a second copy. Pictures are left out. Site-relative links
// become absolute, since the files are read on their own.
export function toMarkdown(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(toMarkdown).join("");
  }
  if (!isValidElement<ProseProps>(node) || node.type === "figure") {
    return "";
  }
  const inner = toMarkdown(node.props.children);
  // A section of a project's write-up, one level under the project's own
  // "##" heading in llms-full.txt.
  if (node.type === "h2") {
    return `### ${inner}\n\n`;
  }
  if (node.type === "h3") {
    return `#### ${inner}\n\n`;
  }
  // One item per line, numbered for an <ol> (from its `start`). An item's
  // later lines, such as a nested list or a second paragraph, are indented
  // under it, and a nested list starts on a line of its own.
  if (node.type === "ul" || node.type === "ol") {
    const ordered = node.type === "ol";
    const first = node.props.start ?? 1;
    const items = Children.toArray(node.props.children)
      .filter((item) => isValidElement<ProseProps>(item))
      .map((item, index) => {
        const marker = ordered ? `${first + index}.` : "-";
        const indent = " ".repeat(marker.length + 1);
        const body = Children.toArray(item.props.children)
          .map((child) =>
            isValidElement(child) && (child.type === "ul" || child.type === "ol")
              ? `\n${toMarkdown(child)}`
              : toMarkdown(child),
          )
          .join("")
          .trim()
          .split("\n")
          .map((line, n) => (n === 0 || line === "" ? line : `${indent}${line}`))
          .join("\n");
        return `${marker} ${body}`;
      });
    return `${items.join("\n")}\n\n`;
  }
  // A table becomes a Markdown table, its first row the header, with its
  // caption as a line above it.
  if (node.type === "table") {
    let caption = "";
    const rows: string[][] = [];
    const visit = (children: ReactNode) => {
      Children.forEach(children, (child) => {
        if (!isValidElement<ProseProps>(child)) {
          return;
        }
        if (child.type === "caption") {
          caption = toMarkdown(child.props.children).trim();
        } else if (child.type === "tr") {
          rows.push(
            Children.toArray(child.props.children)
              .filter((cell): cell is ReactElement<ProseProps> => isValidElement<ProseProps>(cell))
              .map((cell) => toMarkdown(cell.props.children).trim().replaceAll("|", "\\|")),
          );
        } else {
          visit(child.props.children);
        }
      });
    };
    visit(node.props.children);
    const [head, ...body] = rows;
    if (head === undefined) {
      return "";
    }
    const line = (cells: string[]) => `| ${cells.join(" | ")} |`;
    const table = [line(head), line(head.map(() => "---")), ...body.map(line)].join("\n");
    return `${caption === "" ? "" : `${caption}\n\n`}${table}\n\n`;
  }
  // An <a> or a next/link <Link>.
  const { href } = node.props;
  if (href !== undefined) {
    return `[${inner}](${href.startsWith("/") ? `${site.url}${href}` : href})`;
  }
  if (node.type === "code") {
    return `\`${inner}\``;
  }
  // Spaces stay outside the asterisks, or Markdown doesn't read it as bold.
  if (node.type === "strong") {
    const text = inner.trim();
    if (text === "") {
      return inner;
    }
    const at = inner.indexOf(text);
    return `${inner.slice(0, at)}**${text}**${inner.slice(at + text.length)}`;
  }
  if (node.type === "p") {
    return `${inner}\n\n`;
  }
  return inner;
}
