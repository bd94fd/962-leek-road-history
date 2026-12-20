/**
 * Plain-English notes for authentic North Staffordshire & Potteries terms
 * that appear in verified Bucknall, Leek Road, and Caldon Canal archival stories.
 */
export interface LocalGlossaryTerm {
  id: string;
  term: string;
  patterns: readonly RegExp[];
  plainEnglish: string;
}

export const LOCAL_GLOSSARY_TERMS: readonly LocalGlossaryTerm[] = [
  {
    id: 'flint-mill',
    term: 'Flint mill',
    patterns: [/\bflint\s+mills?\b/i, /\bflint\s+grinding\b/i],
    plainEnglish:
      'A water- or steam-powered mill that ground burnt flint stones into fine white powder to strengthen Staffordshire earthenware pottery.',
  },
  {
    id: 'colliery',
    term: 'Colliery / Pit shaft',
    patterns: [/\bcollier(?:y|ies)\b/i, /\bcoal\s+mine/i, /\bdeep\s+shafts?\b/i],
    plainEnglish:
      'A coal mine and its surface winding gear. Miners went down deep vertical shafts beneath Bucknall and Hanley to dig out thick seams of coal.',
  },
  {
    id: 'winding-hole',
    term: 'Winding hole',
    patterns: [/\bwinding\s+hole\b/i, /\bboat-turning\s+pool\b/i],
    plainEnglish:
      'A wider pocket cut into the side of a narrow canal so a 70-foot narrowboat can swing around and head back the other way.',
  },
  {
    id: 'lift-bridge',
    term: 'Lift bridge',
    patterns: [/\blift\s+bridge\b/i],
    plainEnglish:
      'A counterbalanced steel canal bridge whose deck lifts upward so tall narrowboats can glide underneath, then lowers back down for walkers.',
  },
  {
    id: 'turnpike',
    term: 'Turnpike road',
    patterns: [/\bturnpike\b/i, /\btoll\s+road\b/i],
    plainEnglish:
      'An 18th- and 19th-century highway improved and maintained by local trustees who charged tolls at roadside gates — including the road along today’s Leek Road.',
  },
  {
    id: 'trackbed',
    term: 'Railway trackbed',
    patterns: [/\btrackbed\b/i, /\bsidings?\b/i, /\bbranch\s+line\b/i],
    plainEnglish:
      'The flat, level route left behind after steel railway tracks were lifted — now the leafy walking path behind Leek Road and Bucknall Park.',
  },
  {
    id: 'marl-hole',
    term: 'Marl hole',
    patterns: [/\bmarl\s+holes?\b/i, /\bmarl\b/i],
    plainEnglish:
      'A deep quarry dug into Staffordshire clay (marl) to make bricks, roof tiles, and saggars for firing pottery in bottle ovens.',
  },
  {
    id: 'terrace-row',
    term: 'Terrace row',
    patterns: [/\bterrace\b/i, /\btrent\s+terrace\b/i],
    plainEnglish:
      'A continuous row of red-brick houses sharing party walls — like the 41-bay Trent Terrace on Leek Road, split into two halves by a central passage.',
  },
  {
    id: 'potbank',
    term: 'Potbank / Bottle oven',
    patterns: [/\bpotbanks?\b/i, /\bbottle\s+ovens?\b/i, /\bpotteries\b/i, /\bkilns?\b/i],
    plainEnglish:
      'The local North Staffordshire name for a pottery factory (potbank) and its brick bottle-shaped firing kiln (bottle oven).',
  },
  {
    id: 'canal-wharf',
    term: 'Canal wharf & towpath',
    patterns: [/\bwhar(?:f|ves)\b/i, /\btowpath\b/i],
    plainEnglish:
      'A waterside landing where coal, limestone, and flint were loaded onto narrowboats, linked by the path where canal horses walked.',
  },
];

/**
 * Detects which verified local Potteries & North Staffordshire terms appear in
 * a story's text so the reader can offer optional plain-English tappable notes.
 */
export function findGlossaryTermsInText(text: string): LocalGlossaryTerm[] {
  if (!text) return [];
  return LOCAL_GLOSSARY_TERMS.filter((entry) =>
    entry.patterns.some((pattern) => pattern.test(text))
  );
}
