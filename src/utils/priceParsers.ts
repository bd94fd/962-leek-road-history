/**
 * Numeric extraction helpers for Sold Prices sorting.
 */
export function parseHouseNumber(houseNo: string): number {
  const m = houseNo.match(/\d+/);
  return m ? Number(m[0]) : 0;
}

export function parseAreaSqm(area: string): number {
  const m = area.match(/(\d+(?:\.\d+)?)\s*m²/);
  return m ? Number(m[1]) : -1;
}

export function parsePoundPrice(saleText: string): number {
  const m = saleText.match(/£([\d,]+)/);
  return m ? Number(m[1].replace(/,/g, '')) : -1;
}

const MONTH_INDEX: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

export function parseSaleTimestamp(saleText: string): number {
  const m = saleText.match(/(?:(\d{1,2})\s+)?([A-Za-z]{3})\s+(\d{4})/);
  if (!m) return 0;
  const day = m[1] ? Number(m[1]) : 1;
  const month = MONTH_INDEX[m[2].toLowerCase()] ?? 1;
  const year = Number(m[3]);
  return year * 10000 + month * 100 + day;
}
