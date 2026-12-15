import { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  BookOpen,
  Building2,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Layers,
  MapPin,
  Pickaxe,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  AUDIT_CORRECTIONS,
  CHECKLIST,
  GALLERY_ITEMS,
  KEY_FACTS,
  RESIDENTS,
  SOLD_PRICES_962,
  TERRACE_SALES,
  TIMELINE,
  VIDEOS,
  type GalleryItem,
} from './data/historyData';
import { SOURCES, type SourceId, type SourceRecord } from './data/sources';
import { NORTH_BLOCK, SOUTH_BLOCK, TARGET_BAY } from './data/terraceLedger';

type TabId = 'overview' | 'timeline' | 'terrace' | 'residents' | 'prices' | 'gallery' | 'checklist';

const TABS: { id: TabId; label: string; icon: typeof BookOpen }[] = [
  { id: 'overview', label: 'Overview & Audit', icon: BookOpen },
  { id: 'timeline', label: 'Timeline (1066–2026)', icon: Clock },
  { id: 'terrace', label: 'Terrace & Architecture', icon: Building2 },
  { id: 'residents', label: 'Residents', icon: Users },
  { id: 'prices', label: 'Sold Prices', icon: TrendingUp },
  { id: 'gallery', label: `Archive Gallery (${GALLERY_ITEMS.length})`, icon: ImageIcon },
  { id: 'checklist', label: 'Archive Checklist', icon: Archive },
];

const GALLERY_CATEGORIES: ('All' | GalleryItem['category'])[] = [
  'All',
  'Architecture & 962',
  'Historic Photographs',
  'Maps & Aerials',
  'Archive Records',
  'Geology & Mining',
];

const HERO_GALLERY_ITEM =
  GALLERY_ITEMS.find((item) => item.file === 'facade_966_964_962_leek_road.png') ?? GALLERY_ITEMS[0];

function CitationList({
  sourceIds,
  compact = false,
}: {
  sourceIds: SourceId[];
  compact?: boolean;
}) {
  return (
    <span
      className={`inline-flex flex-wrap items-center gap-1.5 ${
        compact ? 'text-[10px]' : 'text-[11px]'
      } font-mono-ref text-[#57524C]`}
    >
      {sourceIds.map((id) => {
        const src: SourceRecord = SOURCES[id];
        const displayLabel = src.label;
        if (src.url) {
          return (
            <a
              key={id}
              href={src.url}
              target="_blank"
              rel="noreferrer"
              title={src.accessNote ? `${src.repository} — ${src.accessNote}` : src.repository}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#EFEAE0] text-[#2B3A4A] hover:bg-[#9E3B2E] hover:text-white transition-colors"
            >
              <span>{displayLabel}</span>
              <ExternalLink className="w-2.5 h-2.5 shrink-0" />
            </a>
          );
        }
        return (
          <span
            key={id}
            title={src.accessNote ? `${src.repository} — ${src.accessNote}` : src.repository}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#EFEAE0]/80 text-[#57524C] border border-[#DFD8CC]"
          >
            {src.archiveRef ? `${src.label} [${src.archiveRef}]` : src.label}
          </span>
        );
      })}
    </span>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [galleryCategory, setGalleryCategory] = useState<'All' | GalleryItem['category']>('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [doneIds, setDoneIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('leek962-checklist');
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
      localStorage.setItem('leek962-checklist', JSON.stringify(doneIds));
    } catch {
      // ignore storage errors
    }
  }, [doneIds]);

  const filteredGallery = useMemo(
    () =>
      galleryCategory === 'All'
        ? GALLERY_ITEMS
        : GALLERY_ITEMS.filter((item) => item.category === galleryCategory),
    [galleryCategory]
  );

  const residentStats = useMemo(() => {
    const nums = RESIDENTS.map((r) => r.numericOrder).sort((a, b) => a - b);
    return {
      count: RESIDENTS.length,
      minNo: nums[0],
      maxNo: nums[nums.length - 1],
      numbersList: nums.join(', '),
    };
  }, []);

  const toggleChecklist = (id: string) => {
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1E1C1A]">
      {/* Top Heritage Header */}
      <header className="border-b border-[#DFD8CC] bg-[#FFFFFF]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono-ref uppercase tracking-wider text-[#9E3B2E]">
                <MapPin className="w-3.5 h-3.5" />
                <span>Bucknall / Hanley · Stoke-on-Trent · ST1 6AT</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1C1A]">
                962 Leek Road <span className="font-normal italic text-[#57524C]">(formerly Trent Terrace)</span>
              </h1>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono-ref">
              <span className="px-2.5 py-1 rounded-full bg-[#EFEAE0] text-[#2B3A4A] border border-[#DFD8CC]">
                OS Sheet XII.14
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#9E3B2E]/10 text-[#9E3B2E] border border-[#9E3B2E]/25">
                {GALLERY_ITEMS.length} Verified Images
              </span>
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto pb-2 -mb-px" aria-label="Archive sections">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#9E3B2E] text-white'
                      : 'text-[#57524C] hover:bg-[#EFEAE0] hover:text-[#1E1C1A]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white rounded-xl border border-[#DFD8CC] overflow-hidden shadow-xs">
              <div className="lg:col-span-7 relative bg-[#2B3A4A]">
                <img
                  src="/images/facade_966_964_962_leek_road.png"
                  alt="Facade of 966, 964 and 962 Leek Road with 962 plaque visible"
                  className="w-full h-full min-h-[280px] object-cover cursor-pointer"
                  onClick={() => setLightboxItem(HERO_GALLERY_ITEM)}
                />
                <div className="absolute bottom-3 left-3 right-3 bg-[#1E1C1A]/80 text-white text-xs px-3 py-2 rounded-lg backdrop-blur-xs">
                  Verified facade photograph showing 966, 964 and <strong>962 Leek Road</strong> (number plaque visible at right edge). Click to inspect full resolution &amp; provenance.
                </div>
              </div>
              <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-5">
                <div>
                  <span className="inline-block text-xs font-mono-ref uppercase tracking-wider px-2.5 py-1 rounded bg-[#9E3B2E]/10 text-[#9E3B2E] mb-3">
                    Deep Historical Edition · Dec 2026
                  </span>
                  <h2 className="text-2xl font-bold mb-2">Executive Headline</h2>
                  <p className="text-sm text-[#57524C] leading-relaxed">
                    The starting premise that <strong>962 Leek Road</strong> carried 900s numbering in the 1939 Register has been <strong>disproven</strong>. Stoke-on-Trent street-renaming schedules and {residentStats.count} confirmed 1911–1946 resident records confirm the terrace was known as <strong>Trent Terrace</strong> (low mixed odd/even numbers spanning Nos. {residentStats.minNo}–{residentStats.maxNo}) until the <strong>early 1950s</strong>.
                  </p>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#DFD8CC]">
                  {KEY_FACTS.map((f) => (
                    <div key={f.label} className="bg-[#F7F4EE] rounded-lg p-2.5 border border-[#DFD8CC]/70 space-y-1.5">
                      <dt className="text-[11px] uppercase tracking-wider text-[#57524C]">{f.label}</dt>
                      <dd className="text-xs font-semibold text-[#1E1C1A]">{f.value}</dd>
                      <div>
                        <CitationList sourceIds={f.sourceIds} compact />
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
            </section>

            {/* Research Audit Table */}
            <section className="bg-white rounded-xl border border-[#DFD8CC] p-6">
              <h2 className="text-xl font-bold mb-4">Research Audit: Original Brief vs Verified Reality</h2>
              <div className="space-y-3">
                {AUDIT_CORRECTIONS.map((row) => (
                  <div
                    key={row.premise}
                    className="p-4 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] grid grid-cols-1 md:grid-cols-12 gap-3"
                  >
                    <div className="md:col-span-4">
                      <span className="inline-block text-[11px] font-mono-ref uppercase px-2 py-0.5 rounded bg-[#9E3B2E] text-white mb-1.5">
                        {row.verdict}
                      </span>
                      <p className="text-sm font-semibold">{row.premise}</p>
                    </div>
                    <div className="md:col-span-8 space-y-2">
                      <p className="text-sm text-[#57524C] leading-relaxed">{row.reality}</p>
                      <CitationList sourceIds={row.sourceIds} compact />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Ground, Geology, Environment & Videos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#2B3A4A]">
                  <Pickaxe className="w-5 h-5" />
                  <h2 className="text-xl font-bold">Geology, Mining &amp; Environmental Context</h2>
                </div>
                <p className="text-sm text-[#57524C] leading-relaxed">
                  <strong>Bedrock:</strong> Pennine Middle Coal Measures (mudstone, siltstone, sandstone, 309.5–318 Ma) beneath Devensian glaciofluvial sand &amp; gravel and nearby River Trent alluvium (BGS).
                </p>
                <p className="text-sm text-[#57524C] leading-relaxed">
                  <strong>Mining Remediation Authority (2026):</strong> No recorded mine entry at No. 962, but dense shafts lie east and west (Hanley &amp; Bucknall Colliery) and the terrace sits in a narrow gap between bands of probable shallow workings. A <strong>CON29M</strong> search is recommended before purchase or remortgage.
                </p>
                <p className="text-sm text-[#57524C] leading-relaxed">
                  <strong>Flood &amp; Planning References:</strong> Inside/adjacent to Environment Agency Flood Warning Area <strong>033FWF3TRENT03</strong> (<em>River Trent at Abbey Hulton and Bucknall</em>); nearby land off Leek Road is logged as Brownfield Land Register Site <strong>0363</strong> (0.31 ha).
                </p>
                <div className="pt-2 border-t border-[#DFD8CC]">
                  <CitationList
                    sourceIds={['bgs_geology', 'coal_authority_2026', 'ea_flood_warning', 'brownfield_0363']}
                    compact
                  />
                </div>
              </section>

              <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#9E3B2E]">
                  <Film className="w-5 h-5" />
                  <h2 className="text-xl font-bold">Archival &amp; Local Films</h2>
                </div>
                <ul className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {VIDEOS.map((v) => (
                    <li key={v.url} className="p-3 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] space-y-1">
                      <a
                        href={v.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-semibold text-[#2B3A4A] hover:text-[#9E3B2E] inline-flex items-center gap-1"
                      >
                        {v.title}
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                      <p className="text-[11px] font-mono-ref text-[#9E3B2E]">{v.channel}</p>
                      <p className="text-xs text-[#57524C]">{v.description}</p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        )}

        {/* TIMELINE TAB */}
        {activeTab === 'timeline' && (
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
        )}

        {/* TERRACE & ARCHITECTURE TAB */}
        {activeTab === 'terrace' && (
          <div className="space-y-6">
            <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#9E3B2E]" />
                <h2 className="text-2xl font-bold">Terrace Block Geometry (21 + 20 Bays)</h2>
              </div>
              <p className="text-sm text-[#57524C]">
                Verified from 28 official EPCs across <strong>41 physical bays</strong> (42 postal addresses, since <strong>938</strong> and <strong>938a</strong> occupy bay 1). The southern block runs <strong>938/938a + 940–978</strong> ({SOUTH_BLOCK.length} bays, mean 77.3 m²), separated by a central passage from the northern block <strong>980–1018</strong> ({NORTH_BLOCK.length} houses, mean 76.2 m²). <strong>No. 962</strong> is bay <strong>{TARGET_BAY.bayIndexFromRiver}</strong> from the River Trent bridge (12th house north of 940 and {TARGET_BAY.positionFromPassage}th bay south of the central passage).
              </p>

              <div className="space-y-3 pt-2">
                <div>
                  <p className="text-xs font-mono-ref uppercase text-[#57524C] mb-1.5">
                    Southern Block · River Trent Bridge End → Central Passage ({SOUTH_BLOCK.length} bays)
                  </p>
                  <div className="grid grid-cols-7 sm:grid-cols-11 md:grid-cols-21 gap-1">
                    {SOUTH_BLOCK.map((num) => (
                      <div
                        key={num}
                        className={`text-center py-2 rounded text-[11px] font-mono-ref border ${
                          num === '962'
                            ? 'bg-[#9E3B2E] text-white font-bold border-[#9E3B2E] shadow-xs'
                            : num === '956' || num === '964'
                              ? 'bg-[#2B3A4A]/10 text-[#2B3A4A] border-[#2B3A4A]/30 font-semibold'
                              : 'bg-[#F7F4EE] text-[#57524C] border-[#DFD8CC]'
                        }`}
                      >
                        {num}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-mono-ref uppercase text-[#57524C] mb-1.5">
                    Northern Block · Central Passage → Heath House Lane ({NORTH_BLOCK.length} houses)
                  </p>
                  <div className="grid grid-cols-7 sm:grid-cols-10 md:grid-cols-20 gap-1">
                    {NORTH_BLOCK.map((num) => (
                      <div
                        key={num}
                        className={`text-center py-2 rounded text-[11px] font-mono-ref border ${
                          num === '988' || num === '1018'
                            ? 'bg-[#2B3A4A]/10 text-[#2B3A4A] border-[#2B3A4A]/30 font-semibold'
                            : 'bg-[#F7F4EE] text-[#57524C] border-[#DFD8CC]'
                        }`}
                      >
                        {num}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-3">
                <h3 className="text-xl font-bold">Edwardian Elevation &amp; Handed Pairing</h3>
                <ul className="text-sm text-[#57524C] space-y-2 list-disc pl-5">
                  <li>Flush-to-pavement frontage in <strong>Flemish bond</strong> over a Staffordshire <strong>blue-brick plinth</strong>.</li>
                  <li>Cream-and-black chequer string course, dentilled eaves, and keystone-and-bracket hood lintels (painted white on No. 962).</li>
                  <li><strong>Mirrored pair:</strong> 962’s front door sits on its south side paired with 960’s; 964 and 962 meet window-to-window.</li>
                  <li>Narrow first-floor window directly over the front door lights Bedroom 3 above the hall.</li>
                </ul>
              </div>
              <div className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-3">
                <h3 className="text-xl font-bold">Comparable Interior Layouts (Nos. 956 &amp; 1018)</h3>
                <ul className="text-sm text-[#57524C] space-y-2 list-disc pl-5">
                  <li>
                    Mid-terrace comparable <strong>956 Leek Road</strong> (auction 19 Jan 2027) has an official EPC area of <strong>79 m²</strong> and an agent floorplan measuring <strong>76.0 m²</strong> above ground (ground floor 38.3 m², first floor 37.7 m²) plus an <strong>18.9 m² gross cellar</strong> (main cellar room 4.50 × 3.46 m = <strong>15.57 m²</strong>).
                  </li>
                  <li>
                    <strong>No. 962’s interior has not been inspected:</strong> its official EPC records <strong>76 m²</strong> (Band D 64), while north end-terrace <strong>1018 Leek Road</strong> (2025 EPC <strong>81 m²</strong>; agent floorplan 72 m²) has <strong>no cellar</strong>. Whether 962 has a cellar remains to be verified by physical inspection.
                  </li>
                  <li>Rear elevation of 956 is in English Garden Wall bond with a canted bay and an original red-brick, slate-roofed double outbuilding at the garden foot.</li>
                </ul>
                <div className="pt-2 border-t border-[#DFD8CC]">
                  <CitationList sourceIds={['epc_962', 'property_956_listing', 'epc_1018', 'property_1018_listing']} compact />
                </div>
              </div>
            </section>
          </div>
        )}

        {/* RESIDENTS TAB */}
        {activeTab === 'residents' && (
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
        )}

        {/* SOLD PRICES TAB */}
        {activeTab === 'prices' && (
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
        )}

        {/* GALLERY TAB */}
        {activeTab === 'gallery' && (
          <section className="space-y-5">
            <div className="bg-white rounded-xl border border-[#DFD8CC] p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold">Verified Archive Gallery ({GALLERY_ITEMS.length} Images)</h2>
                <p className="text-sm text-[#57524C]">Click any photograph, map, floorplan or document to inspect full-screen and view provenance.</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {GALLERY_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setGalleryCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                      galleryCategory === cat
                        ? 'bg-[#2B3A4A] text-white'
                        : 'bg-[#EFEAE0] text-[#57524C] hover:bg-[#DFD8CC]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredGallery.map((item) => (
                <figure
                  key={item.file}
                  onClick={() => setLightboxItem(item)}
                  className="bg-white rounded-xl border border-[#DFD8CC] overflow-hidden cursor-pointer group hover:border-[#9E3B2E] transition-colors"
                >
                  <div className="aspect-[4/3] bg-[#EFEAE0] overflow-hidden">
                    <img
                      src={`/images/${item.file}`}
                      alt={item.caption}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  </div>
                  <figcaption className="p-3.5 space-y-1.5">
                    <span className="inline-block text-[10px] font-mono-ref uppercase tracking-wider px-2 py-0.5 rounded bg-[#EFEAE0] text-[#2B3A4A]">
                      {item.category}
                    </span>
                    <p className="text-xs text-[#1E1C1A] leading-snug line-clamp-2">{item.caption}</p>
                    <p className="text-[11px] font-mono-ref text-[#57524C] truncate">
                      {item.source} · {item.date}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* CHECKLIST TAB */}
        {activeTab === 'checklist' && (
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
        )}
      </main>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="max-w-5xl w-full bg-[#1E1C1A] rounded-xl overflow-hidden border border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 text-white">
              <span className="text-xs font-mono-ref uppercase text-[#DFD8CC]">{lightboxItem.category}</span>
              <button
                onClick={() => setLightboxItem(null)}
                className="p-1 rounded hover:bg-white/10 cursor-pointer"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-auto flex items-center justify-center bg-black p-2">
              <img
                src={`/images/${lightboxItem.file}`}
                alt={lightboxItem.caption}
                className="max-h-[67vh] w-auto object-contain"
              />
            </div>
            <div className="px-4 py-3 text-sm text-[#F7F4EE] border-t border-white/10 space-y-2">
              <p>{lightboxItem.caption}</p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1 text-xs font-mono-ref text-[#DFD8CC]/90">
                <div>
                  <dt className="inline text-[#DFD8CC]/60">Source: </dt>
                  <dd className="inline">{lightboxItem.source}</dd>
                </div>
                {lightboxItem.archiveRef && (
                  <div>
                    <dt className="inline text-[#DFD8CC]/60">Ref: </dt>
                    <dd className="inline">{lightboxItem.archiveRef}</dd>
                  </div>
                )}
                <div>
                  <dt className="inline text-[#DFD8CC]/60">Date: </dt>
                  <dd className="inline">{lightboxItem.date}</dd>
                </div>
                {lightboxItem.creator && (
                  <div>
                    <dt className="inline text-[#DFD8CC]/60">Creator: </dt>
                    <dd className="inline">{lightboxItem.creator}</dd>
                  </div>
                )}
                <div>
                  <dt className="inline text-[#DFD8CC]/60">Licence: </dt>
                  <dd className="inline">
                    {lightboxItem.licenseUrl ? (
                      <a
                        href={lightboxItem.licenseUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline hover:text-white inline-flex items-center gap-1"
                      >
                        {lightboxItem.license}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      lightboxItem.license
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="inline text-[#DFD8CC]/60">File: </dt>
                  <dd className="inline">{lightboxItem.file}</dd>
                </div>
              </dl>
              {lightboxItem.sourceUrl && (
                <div className="pt-1">
                  <a
                    href={lightboxItem.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono-ref text-[#EFEAE0] underline hover:text-white"
                  >
                    View original record
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
