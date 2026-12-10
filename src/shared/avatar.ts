// The characters you each make: an art style and a choice for each of its parts
// (hair, eyes, clothes, colours…). The pictures themselves come from DiceBear's
// open art styles and are drawn on the phone (see src/ui/faces.ts); this file
// only describes the choices, so the server can check a look without drawing it.

export type StyleId = 'toonHead' | 'adventurer' | 'openPeeps' | 'personas';

export interface Look {
  style: StyleId;
  /** the choice for each part: a variant name, a colour without the #, or 'none' */
  parts: Record<string, string>;
}

export interface Part {
  key: string;
  label: string;
  kind: 'pick' | 'colour';
  /** the style's own setting that turns this part on and off, when it can be left out */
  chance?: string;
}

export interface Style {
  id: StyleId;
  name: string;
  parts: Part[];
  credit: string;
}

export const STYLES: Style[] = [
  {
    id: 'toonHead', name: 'Toon', credit: 'Toon Head by Johan Melin (CC BY 4.0)',
    parts: [
      { key: 'hair', label: 'Hair', kind: 'pick', chance: 'hairProbability' },
      { key: 'rearHair', label: 'Long hair', kind: 'pick', chance: 'rearHairProbability' },
      { key: 'hairColor', label: 'Hair colour', kind: 'colour' },
      { key: 'skinColor', label: 'Skin', kind: 'colour' },
      { key: 'eyes', label: 'Eyes', kind: 'pick' },
      { key: 'eyebrows', label: 'Eyebrows', kind: 'pick' },
      { key: 'mouth', label: 'Mouth', kind: 'pick' },
      { key: 'beard', label: 'Beard', kind: 'pick', chance: 'beardProbability' },
      { key: 'clothes', label: 'Clothes', kind: 'pick' },
      { key: 'clothesColor', label: 'Clothes colour', kind: 'colour' },
    ],
  },
  {
    id: 'adventurer', name: 'Adventurer', credit: 'Adventurer by Lisa Wischofsky (CC BY 4.0)',
    parts: [
      { key: 'hair', label: 'Hair', kind: 'pick' },
      { key: 'hairColor', label: 'Hair colour', kind: 'colour' },
      { key: 'skinColor', label: 'Skin', kind: 'colour' },
      { key: 'eyes', label: 'Eyes', kind: 'pick' },
      { key: 'eyebrows', label: 'Eyebrows', kind: 'pick' },
      { key: 'mouth', label: 'Mouth', kind: 'pick' },
      { key: 'glasses', label: 'Glasses', kind: 'pick', chance: 'glassesProbability' },
      { key: 'earrings', label: 'Earrings', kind: 'pick', chance: 'earringsProbability' },
      { key: 'features', label: 'Extras', kind: 'pick', chance: 'featuresProbability' },
    ],
  },
  {
    id: 'openPeeps', name: 'Peeps', credit: 'Open Peeps by Pablo Stanley (CC0)',
    parts: [
      { key: 'head', label: 'Hair', kind: 'pick' },
      { key: 'headContrastColor', label: 'Hair colour', kind: 'colour' },
      { key: 'skinColor', label: 'Skin', kind: 'colour' },
      { key: 'face', label: 'Face', kind: 'pick' },
      { key: 'accessories', label: 'Glasses', kind: 'pick', chance: 'accessoriesProbability' },
      { key: 'facialHair', label: 'Beard', kind: 'pick', chance: 'facialHairProbability' },
      { key: 'clothingColor', label: 'Clothes colour', kind: 'colour' },
    ],
  },
  {
    id: 'personas', name: 'Personas', credit: 'Personas by Draftbit (CC BY 4.0)',
    parts: [
      { key: 'hair', label: 'Hair', kind: 'pick' },
      { key: 'hairColor', label: 'Hair colour', kind: 'colour' },
      { key: 'skinColor', label: 'Skin', kind: 'colour' },
      { key: 'eyes', label: 'Eyes', kind: 'pick' },
      { key: 'mouth', label: 'Mouth', kind: 'pick' },
      { key: 'nose', label: 'Nose', kind: 'pick' },
      { key: 'facialHair', label: 'Beard', kind: 'pick', chance: 'facialHairProbability' },
      { key: 'body', label: 'Clothes', kind: 'pick' },
      { key: 'clothingColor', label: 'Clothes colour', kind: 'colour' },
    ],
  },
];

export const STYLE_BY_ID = new Map(STYLES.map((s) => [s.id, s]));

/** a look that comes from somewhere else, checked; null if it isn't one */
export function cleanLook(v: unknown): Look | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const style = STYLE_BY_ID.get(o.style as StyleId);
  if (!style || !o.parts || typeof o.parts !== 'object') return null;
  const keys = new Set(style.parts.map((p) => p.key));
  const parts: Record<string, string> = {};
  for (const [k, val] of Object.entries(o.parts as Record<string, unknown>)) {
    if (!keys.has(k) || typeof val !== 'string' || !/^[a-zA-Z0-9]{1,32}$/.test(val)) continue;
    parts[k] = val;
  }
  return { style: style.id, parts };
}
