export default function HBar({ items, fillClass }) {
  const max = Math.max(...items.map(i => i.val));
  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <div key={item.name}>
          <div className="flex justify-between mb-1">
            <span className="text-xs md:text-base  text-zinc-400">{item.name}</span>
            <span className="text-xs md:text-base  font-mono font-semibold text-indigo-400">{item.val.toLocaleString()}</span>
          </div>
          <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${fillClass}`}
              style={{ width: `${(item.val / max * 100).toFixed(1)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}