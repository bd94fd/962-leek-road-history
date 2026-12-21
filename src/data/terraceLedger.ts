import bayNumberingBridgeRaw from './bayNumberingBridge.json';
import type { NumberingBridge } from './deriveHistory';

export type { NumberingBridge };

const BAY_NUMBERING_BRIDGE_BY_INDEX = bayNumberingBridgeRaw as unknown as Readonly<
  Record<string, NumberingBridge>
>;

export interface TerraceBay {
  bayIndexFromRiver: number; // 1..41
  block: 'south' | 'north';
  positionFromPassage: number; // 1..21 south of passage (978=1, 962=9, 938/938a=21); 1..20 north of passage (980=1, 1018=20)
  displayLabel: string;
  postalAddresses: string[];
  isTarget?: boolean;
  isHighlighted?: boolean;
  numberingBridge: NumberingBridge;
}

const SOUTH_SPECS: {
  label: string;
  postalAddresses: string[];
  isTarget?: boolean;
  isHighlighted?: boolean;
}[] = [
  { label: '938/a', postalAddresses: ['938', '938a'] },
  { label: '940', postalAddresses: ['940'] },
  { label: '942', postalAddresses: ['942'] },
  { label: '944', postalAddresses: ['944'] },
  { label: '946', postalAddresses: ['946'] },
  { label: '948', postalAddresses: ['948'] },
  { label: '950', postalAddresses: ['950'] },
  { label: '952', postalAddresses: ['952'] },
  { label: '954', postalAddresses: ['954'] },
  { label: '956', postalAddresses: ['956'], isHighlighted: true },
  { label: '958', postalAddresses: ['958'] },
  { label: '960', postalAddresses: ['960'] },
  { label: '962', postalAddresses: ['962'], isTarget: true },
  { label: '964', postalAddresses: ['964'], isHighlighted: true },
  { label: '966', postalAddresses: ['966'] },
  { label: '968', postalAddresses: ['968'] },
  { label: '970', postalAddresses: ['970'] },
  { label: '972', postalAddresses: ['972'] },
  { label: '974', postalAddresses: ['974'] },
  { label: '976', postalAddresses: ['976'] },
  { label: '978', postalAddresses: ['978'] },
];

const NORTH_SPECS: { label: string; postalAddresses: string[]; isHighlighted?: boolean }[] = [
  { label: '980', postalAddresses: ['980'] },
  { label: '982', postalAddresses: ['982'] },
  { label: '984', postalAddresses: ['984'] },
  { label: '986', postalAddresses: ['986'] },
  { label: '988', postalAddresses: ['988'], isHighlighted: true },
  { label: '990', postalAddresses: ['990'] },
  { label: '992', postalAddresses: ['992'] },
  { label: '994', postalAddresses: ['994'] },
  { label: '996', postalAddresses: ['996'] },
  { label: '998', postalAddresses: ['998'] },
  { label: '1000', postalAddresses: ['1000'] },
  { label: '1002', postalAddresses: ['1002'] },
  { label: '1004', postalAddresses: ['1004'] },
  { label: '1006', postalAddresses: ['1006'] },
  { label: '1008', postalAddresses: ['1008'] },
  { label: '1010', postalAddresses: ['1010'] },
  { label: '1012', postalAddresses: ['1012'] },
  { label: '1014', postalAddresses: ['1014'] },
  { label: '1016', postalAddresses: ['1016'] },
  { label: '1018', postalAddresses: ['1018'], isHighlighted: true },
];

function buildTerraceBays(): TerraceBay[] {
  return [
    ...SOUTH_SPECS.map((spec, idx): TerraceBay => {
      const bayIndexFromRiver = idx + 1;
      return {
        bayIndexFromRiver,
        block: 'south',
        positionFromPassage: SOUTH_SPECS.length - idx,
        displayLabel: spec.label,
        postalAddresses: spec.postalAddresses,
        isTarget: spec.isTarget,
        isHighlighted: spec.isHighlighted,
        numberingBridge: BAY_NUMBERING_BRIDGE_BY_INDEX[String(bayIndexFromRiver)],
      };
    }),
    ...NORTH_SPECS.map((spec, idx): TerraceBay => {
      const bayIndexFromRiver = SOUTH_SPECS.length + idx + 1;
      return {
        bayIndexFromRiver,
        block: 'north',
        positionFromPassage: idx + 1,
        displayLabel: spec.label,
        postalAddresses: spec.postalAddresses,
        isHighlighted: spec.isHighlighted,
        numberingBridge: BAY_NUMBERING_BRIDGE_BY_INDEX[String(bayIndexFromRiver)],
      };
    }),
  ];
}

export const TERRACE_BAYS: TerraceBay[] = buildTerraceBays();

export const SOUTH_BLOCK: string[] = TERRACE_BAYS.filter((bay) => bay.block === 'south').map(
  (bay) => bay.displayLabel
);

export const NORTH_BLOCK: string[] = TERRACE_BAYS.filter((bay) => bay.block === 'north').map(
  (bay) => bay.displayLabel
);

const targetBay = TERRACE_BAYS.find((bay) => bay.isTarget);
if (!targetBay) {
  throw new Error('Target terrace bay (962) not found in TERRACE_BAYS');
}
export const TARGET_BAY: TerraceBay = targetBay;
