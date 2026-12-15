import { SOLD_PRICES_962, TERRACE_SALES } from '../data/pricesData';
import { CitationList } from './CitationList';

export default function PricesTab() {
  return (
    <div className="space-y-6">
      <section className="bg-white rounded-xl border border-[#DFD8CC] p-6">
        <h2 className="text-2xl font-bold mb-1">962 Leek Road — Complete 4-Sale Record</h2>
        <p className="text-sm text-[#57524C] mb-4">
          HM Land Registry Price Paid Data (1995–2026). All four transactions are Freehold.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SOLD_PRICES_962.map((s) => (
            <div key={s.date} className="p-4 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] space-y-1.5">
              <div className="font-mono-ref text-xs text-[#57524C]">{s.date}</div>
              <div className="font-mono-ref text-2xl font-bold text-[#9E3B2E]">{s.price}</div>
              <div className="text-xs text-[#57524C]">{s.note}</div>
              <div className="pt-1">
                <CitationList sourceIds={s.sourceIds} compact />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 overflow-x-auto">
        <h2 className="text-xl font-bold mb-1">Full Terrace Sold-Price Benchmark (ST1 6AT, 115 Sales)</h2>
        <p className="text-sm text-[#57524C] mb-4">
          2026 postcode average: <strong>£92,833</strong> · 3-year terraced average: <strong>£90,100</strong>.
        </p>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-[#DFD8CC] bg-[#EFEAE0] text-xs uppercase tracking-wider text-[#57524C]">
              <th className="py-2.5 px-3">House</th>
              <th className="py-2.5 px-3">Area / EPC</th>
              <th className="py-2.5 px-3">Earliest Sale</th>
              <th className="py-2.5 px-3">Most Recent</th>
              <th className="py-2.5 px-3">Notes &amp; Sources</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DFD8CC]">
            {TERRACE_SALES.map((row) => (
              <tr
                key={row.houseNo}
                className={row.isTarget ? 'bg-[#9E3B2E]/10 font-semibold' : 'hover:bg-[#F7F4EE]'}
              >
                <td className="py-2.5 px-3 font-mono-ref">{row.houseNo}</td>
                <td className="py-2.5 px-3 text-xs">
                  {row.area} · {row.epc}
                </td>
                <td className="py-2.5 px-3 font-mono-ref text-xs">{row.earliest}</td>
                <td className="py-2.5 px-3 font-mono-ref text-xs">{row.latest}</td>
                <td className="py-2.5 px-3 text-xs text-[#57524C] space-y-1">
                  <div>{row.notes}</div>
                  <CitationList sourceIds={row.sourceIds} compact />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
