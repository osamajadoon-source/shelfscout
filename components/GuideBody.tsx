import Link from "next/link";
import type { Block } from "@/lib/guides";

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const linkCls = "text-brand-700 underline-offset-2 hover:underline";

/** Renders plain text with inline [text](href) links. */
export function Rich({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    if (m.index! > last) out.push(text.slice(last, m.index));
    const [, label, href] = m;
    out.push(
      href.startsWith("/") ? (
        <Link key={m.index} href={href} className={linkCls}>{label}</Link>
      ) : (
        <a key={m.index} href={href} className={linkCls} rel="noopener">{label}</a>
      ),
    );
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

export function GuideBlock({ block }: { block: Block }) {
  if ("p" in block) return <p><Rich text={block.p} /></p>;
  if ("ul" in block)
    return <ul className="list-disc space-y-1 pl-6">{block.ul.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>;
  if ("ol" in block)
    return <ol className="list-decimal space-y-1 pl-6">{block.ol.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ol>;
  if ("tip" in block)
    return (
      <p className="rounded-lg border border-brand-100 bg-brand-50 px-4 py-3 text-slate-800">
        <strong>Tip: </strong><Rich text={block.tip} />
      </p>
    );
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr>{block.table.head.map((h, i) => <th key={i} scope="col" className="border-b border-slate-300 bg-slate-50 px-3 py-2 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {block.table.rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => j === 0 ? <th key={j} scope="row" className="border-b border-slate-200 px-3 py-2 font-medium">{c}</th> : <td key={j} className="border-b border-slate-200 px-3 py-2"><Rich text={c} /></td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
