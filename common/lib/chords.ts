const SHARP_NOTES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const;

const FLAT_NOTES = [
  "C",
  "Db",
  "D",
  "Eb",
  "E",
  "F",
  "Gb",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
] as const;

const NOTE_INDEX: Record<string, number> = {
  C: 0,
  "B#": 0,
  "C#": 1,
  Db: 1,
  D: 2,
  "D#": 3,
  Eb: 3,
  E: 4,
  Fb: 4,
  F: 5,
  "E#": 5,
  "F#": 6,
  Gb: 6,
  G: 7,
  "G#": 8,
  Ab: 8,
  A: 9,
  "A#": 10,
  Bb: 10,
  B: 11,
  Cb: 11,
};

const QUALITY_RE = /^(?:maj|min|dim|aug|sus|add|m|M|b|#|\d|\+|o|°|\(|\))*$/;

const NEUTRAL_RE = /^(?:[-–—|]+|N\.C\.|NC|n\.c\.|x\d+)$/i;

const CHORD_RE = /^([A-G])([b#]?)(.*?)(?:\/([A-G])([b#]?))?$/;

export type SongLine =
  | { type: "section"; text: string }
  | { type: "chords"; text: string }
  | { type: "lyrics"; text: string }
  | { type: "blank" };

function wrapIndex(index: number): number {
  return ((index % 12) + 12) % 12;
}

function isFlatNote(note: string): boolean {
  return note.includes("b") && !note.includes("#");
}

export function isNeutralToken(token: string): boolean {
  return NEUTRAL_RE.test(token);
}

export function isChordToken(token: string): boolean {
  const match = token.match(CHORD_RE);
  if (!match) return false;
  const quality = match[3];
  return QUALITY_RE.test(quality);
}

function spellNote(index: number, preferFlat: boolean): string {
  return preferFlat ? FLAT_NOTES[index] : SHARP_NOTES[index];
}

function transposeNote(
  letter: string,
  accidental: string,
  semitones: number,
  preferFlat: boolean,
): string {
  const note = `${letter}${accidental}`;
  const index = NOTE_INDEX[note];
  if (index === undefined) return note;
  return spellNote(wrapIndex(index + semitones), preferFlat);
}

export function transposeChord(chord: string, semitones: number): string {
  if (semitones === 0) return chord;
  const match = chord.match(CHORD_RE);
  if (!match || !QUALITY_RE.test(match[3])) return chord;

  const [, root, rootAcc, quality, bass, bassAcc] = match;
  const preferFlat =
    isFlatNote(`${root}${rootAcc}`) ||
    (bass !== undefined && isFlatNote(`${bass}${bassAcc ?? ""}`));

  const nextRoot = transposeNote(root, rootAcc, semitones, preferFlat);
  if (bass === undefined) return `${nextRoot}${quality}`;

  const nextBass = transposeNote(bass, bassAcc ?? "", semitones, preferFlat);
  return `${nextRoot}${quality}/${nextBass}`;
}

export function isChordLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  const tokens = trimmed.split(/\s+/);
  return tokens.every((token) => isChordToken(token) || isNeutralToken(token));
}

export function isSectionLine(line: string): boolean {
  return /^\[[^\]]+\]$/.test(line.trim());
}

export function transposeChordLine(line: string, semitones: number): string {
  if (semitones === 0) return line;

  const tokens = line.split(/(\s+)/);
  const next: string[] = tokens.map((token) => {
    if (!token || /^\s+$/.test(token)) return token;
    if (isNeutralToken(token)) return token;
    if (isChordToken(token)) return transposeChord(token, semitones);
    return token;
  });

  for (let i = 0; i < next.length; i += 1) {
    const token = next[i];
    if (!token || /^\s+$/.test(token) || !isChordToken(tokens[i] ?? "")) {
      continue;
    }

    const delta = token.length - tokens[i].length;
    const spaceIndex = i + 1;
    if (delta === 0 || spaceIndex >= next.length) continue;
    if (!/^\s+$/.test(next[spaceIndex] ?? "")) {
      if (delta < 0) next.splice(spaceIndex, 0, " ".repeat(-delta));
      continue;
    }

    const spaces = next[spaceIndex];
    if (delta > 0) {
      const kept = Math.max(1, spaces.length - delta);
      next[spaceIndex] = " ".repeat(kept);
    } else {
      next[spaceIndex] = spaces + " ".repeat(-delta);
    }
  }

  return next.join("");
}

export function parseSongContent(content: string): SongLine[] {
  return content
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => {
      if (line.trim() === "") return { type: "blank" };
      if (isSectionLine(line)) return { type: "section", text: line.trim() };
      if (isChordLine(line)) return { type: "chords", text: line };
      return { type: "lyrics", text: line };
    });
}

export function transposeContent(content: string, semitones: number): string {
  if (semitones === 0) return content;
  return content
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) =>
      isChordLine(line) ? transposeChordLine(line, semitones) : line,
    )
    .join("\n");
}
