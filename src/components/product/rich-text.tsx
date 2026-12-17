import { Check } from "lucide-react";

/** Hiển thị mô tả sản phẩm dạng markdown rút gọn: ## / ### / "- " / đoạn văn. */
export function RichText({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = (k: number) => {
    if (!list.length) return;
    blocks.push(
      <ul key={`ul${k}`} className="my-5 grid gap-3">
        {list.map((li, i) => (
          <li key={i} className="flex gap-3 text-[16px] leading-relaxed text-zinc-700">
            <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center border-2 border-ink bg-hazard"><Check className="h-3 w-3" strokeWidth={3.5} /></span>
            <span>{li}</span>
          </li>
        ))}
      </ul>,
    );
    list = [];
  };
  text.split("\n").forEach((raw, k) => {
    const l = raw.trim();
    if (!l) return;
    if (l.startsWith("- ")) { list.push(l.slice(2)); return; }
    flush(k);
    if (l.startsWith("### ")) blocks.push(<h4 key={k} className="font-display mt-8 mb-1 text-xl font-semibold text-ink">{l.slice(4)}</h4>);
    else if (l.startsWith("## ")) blocks.push(<h3 key={k} className="font-display mt-12 mb-2 border-t-2 border-ink pt-6 text-2xl font-semibold text-ink first:mt-0 first:border-0 first:pt-0">{l.slice(3)}</h3>);
    else blocks.push(<p key={k} className="my-4 text-[16.5px] leading-[1.8] text-zinc-700">{l}</p>);
  });
  flush(9999);
  return <div>{blocks}</div>;
}
