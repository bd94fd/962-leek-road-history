import { useEffect, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { CHECKLIST } from '../data/checklistData';
import { CitationList } from './CitationList';

const STORAGE_KEY = 'leek962-checklist';

export default function ChecklistTab() {
  const [doneIds, setDoneIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed: unknown = JSON.parse(saved);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string')
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doneIds));
    } catch {
      // ignore storage errors
    }
  }, [doneIds]);

  const toggleChecklist = (id: string) => {
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold">Decisive Offline Archive Checklist</h2>
          <p className="text-sm text-[#57524C]">
            Tick off steps as you obtain the 1910 Valuation Survey, 1950s renumbering schedule, and £7 HMLR Title Register.
          </p>
        </div>
        <span className="font-mono-ref text-xs px-3 py-1 rounded-full bg-[#EFEAE0] text-[#2B3A4A]">
          {doneIds.length} / {CHECKLIST.length} completed
        </span>
      </div>

      <div className="space-y-3">
        {CHECKLIST.map((item) => {
          const checked = doneIds.includes(item.id);
          return (
            <div
              key={item.id}
              className={`rounded-xl border transition-colors ${
                checked
                  ? 'bg-[#EFEAE0]/60 border-[#DFD8CC] opacity-75'
                  : 'bg-[#F7F4EE] border-[#DFD8CC] hover:border-[#9E3B2E]'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleChecklist(item.id)}
                className="w-full text-left p-4 flex items-start gap-3 cursor-pointer"
              >
                {checked ? (
                  <CheckCircle2 className="w-5 h-5 text-[#9E3B2E] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-[#57524C] shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono-ref uppercase px-2 py-0.5 rounded bg-[#2B3A4A] text-white">
                      {item.priority}
                    </span>
                    <span className={`text-sm font-bold ${checked ? 'line-through' : ''}`}>
                      {item.title}
                    </span>
                  </div>
                  <p className="text-xs font-mono-ref text-[#9E3B2E]">{item.reference}</p>
                  <p className="text-xs text-[#57524C] leading-relaxed">{item.detail}</p>
                </div>
              </button>
              <div className="px-4 pb-3 pl-12 flex items-center gap-1.5 flex-wrap">
                <CitationList sourceIds={item.sourceIds} compact />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
