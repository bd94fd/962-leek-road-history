import { Layers } from 'lucide-react';
import { NORTH_BLOCK, SOUTH_BLOCK, TARGET_BAY } from '../data/terraceLedger';
import { CitationList } from './CitationList';

export default function TerraceTab() {
  return (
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
  );
}
