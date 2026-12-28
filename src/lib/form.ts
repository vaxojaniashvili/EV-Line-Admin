import type { Position, Texts } from './types';

export type Problem = { error: string; fields: string[] };
export const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  );

function parsePosition(text: string): Position | null {
  const parts = text.split(',').map((part) => (part.trim() ? Number(part) : NaN));
  const [latitude, longitude] = parts;
  const valid = parts.length === 2 && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
  return valid ? { latitude, longitude } : null;
}

export class FormReader {
  private problems: { field: string; error: string }[] = [];

  constructor(private form: FormData) {}

  fail(field: string, error: string) {
    this.problems.push({ field, error });
  }

  get problem(): Problem | null {
    if (!this.problems.length) return null;
    return { error: this.problems[0].error, fields: this.problems.map(({ field }) => field) };
  }

  text(name: string) {
    return String(this.form.get(name) ?? '')
      .replace(/\r\n/g, '\n')
      .trim();
  }

  has(name: string) {
    return this.form.has(name);
  }

  all(name: string) {
    return this.form.getAll(name).map(String);
  }

  optionalNumber(name: string) {
    const text = this.text(name).replace(',', '.');
    return text ? Number(text) : null;
  }

  number(name: string) {
    return this.optionalNumber(name) ?? NaN;
  }

  anyTexts(name: string): Texts {
    return {
      ka: this.text(`${name}-ka`),
      en: this.text(`${name}-en`),
      ru: this.text(`${name}-ru`),
    };
  }

  texts(name: string): Texts {
    const texts = this.anyTexts(name);
    if (!texts.ka || !texts.en || !texts.ru) this.fail(name, 'ტექსტი სამივე ენაზე შეავსე.');
    return texts;
  }

  optionalTexts(name: string): Texts {
    const texts = this.anyTexts(name);
    const filled = Object.values(texts).filter(Boolean).length;
    if (filled === 1 || filled === 2) this.fail(name, 'ტექსტი სამივე ენაზე შეავსე ან სამივე ცარიელი დატოვე.');
    return texts;
  }

  optionalPosition(name: string) {
    const text = this.text(name);
    const position = parsePosition(text);
    if (text && !position) this.fail(name, 'კოორდინატები ასე ჩაწერე: 41.7151, 44.8271');
    return position;
  }

  position(name: string): Position {
    const position = this.optionalPosition(name);
    if (!position && !this.text(name)) this.fail(name, 'ჩაწერე კოორდინატები.');
    return position ?? { latitude: NaN, longitude: NaN };
  }

  list<T>(name: string, read: (name: string, key: string) => T) {
    return this.all(name).map((key) => read(`${name}-${key}`, key));
  }
}
