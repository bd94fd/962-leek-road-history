import { TIMELINE } from '../data/timelineData';
import { CitationList } from './CitationList';

export default function TimelineTab() {
  return (
    <section className="bg-white rounded-xl border border-[#DFD8CC] p-6">
      <h2 className="text-2xl font-bold mb-1">Chronological History: 1066–2026</h2>
      <p className="text-sm text-[#57524C] mb-6">
        From Domesday Book Bucknall and Hulton Abbey coal pits through Victorian Finney Gardens, WWI, the 1942 air raid, Alderman Timmis’s 1946 O.B.E., and the early-1950s renumbering.
      </p>
      <div className="relative border-l-2 border-[#DFD8CC] ml-3 space-y-6 pl-6">
        {TIMELINE.map((ev) => (
          <article key={ev.year + ev.title} className="relative">
            <span className="absolute -left-[33px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#9E3B2E] ring-4 ring-white" />
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="font-mono-ref text-xs font-semibold px-2 py-0.5 rounded bg-[#2B3A4A] text-white">
                {ev.year}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-[#EFEAE0] text-[#57524C]">{ev.era}</span>
            </div>
            <h3 className="text-lg font-bold">{ev.title}</h3>
            <p className="text-sm text-[#57524C] mt-1 leading-relaxed">{ev.detail}</p>
            <div className="mt-2 flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-mono-ref text-[#57524C]/80">Sources:</span>
              <CitationList sourceIds={ev.sourceIds} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
