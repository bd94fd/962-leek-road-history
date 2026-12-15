import { useMemo } from 'react';
import { RESIDENTS } from '../data/residentsData';
import { CitationList } from './CitationList';

export default function ResidentsTab() {
  const residentStats = useMemo(() => {
    const nums = RESIDENTS.map((r) => r.numericOrder).sort((a, b) => a - b);
    return {
      count: RESIDENTS.length,
      minNo: nums[0],
      maxNo: nums[nums.length - 1],
      numbersList: nums.join(', '),
    };
  }, []);

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-xl border border-[#DFD8CC] p-6">
        <h2 className="text-2xl font-bold mb-1">Verified Pre-1950s Trent Terrace Residents</h2>
        <p className="text-sm text-[#57524C]">
          <strong>{residentStats.count} confirmed anchor households</strong> across low mixed odd-and-even numbers spanning <strong>Nos. {residentStats.minNo}–{residentStats.maxNo}</strong> (<strong>{residentStats.numbersList}</strong>). Use these surnames to orient the 1911/1921 Census enumerator walk and 1910 IR 58 field book (strictly excluding Ball Lane, Norton Green, ST6 8PE).
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {RESIDENTS.map((r) => (
          <article key={r.oldNo + r.name} className="bg-white rounded-xl border border-[#DFD8CC] p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-ref text-xs font-bold px-2.5 py-1 rounded bg-[#2B3A4A] text-white">
                {r.oldNo} Trent Terrace
              </span>
              {r.highlight && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#B08434]/15 text-[#8A6420]">
                  {r.highlight}
                </span>
              )}
            </div>
            <h3 className="text-lg font-bold">{r.name}</h3>
            <p className="text-xs font-medium text-[#9E3B2E]">
              {r.dates} · {r.tradeOrRole}
            </p>
            <p className="text-sm text-[#57524C] leading-relaxed">{r.biography}</p>
            <div className="pt-2 border-t border-[#DFD8CC] flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-mono-ref text-[#57524C]/80">Sources:</span>
              <CitationList sourceIds={r.sourceIds} compact />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
