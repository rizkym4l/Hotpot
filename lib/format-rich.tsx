import { Fragment, type ReactNode } from "react";

const TOKEN_RE = /<em>(.*?)<\/em>|<br\s*\/?>/gi;

export function formatRich(input: string): ReactNode {
  if (!input) return null;
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of input.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) {
      out.push(<Fragment key={key++}>{input.slice(last, idx)}</Fragment>);
    }
    if (m[0].toLowerCase().startsWith("<br")) {
      out.push(<br key={key++} />);
    } else {
      out.push(<em key={key++}>{m[1]}</em>);
    }
    last = idx + m[0].length;
  }
  if (last < input.length) {
    out.push(<Fragment key={key++}>{input.slice(last)}</Fragment>);
  }
  return out;
}

export function formatLines(input: string): ReactNode {
  return input.split("\n").map((line, i) => (
    <div key={i}>{line || " "}</div>
  ));
}
