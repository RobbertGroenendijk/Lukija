import type { Glossary } from '../types';

/**
 * Reads glossary lines, as used in content/:
 *
 *   form | translation | base form | note
 *   spoken form < written form | translation | base form | note
 *
 * The base form can be left empty when it is the same as the word itself.
 * Empty lines and lines starting with # are skipped.
 */
export function parseGlossary(source: string, where = 'glossary'): Glossary {
  const glossary: Glossary = {};
  for (const raw of source.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const [forms, translation, lemma, note, ...rest] = line.split('|').map((part) => part.trim());
    const [form, written] = forms.split('<').map((part) => part.trim());
    if (!form || !translation || rest.length) throw new Error(`${where}: can't read this line: "${line}"`);
    if (glossary[form]) throw new Error(`${where}: "${form}" is listed twice`);
    glossary[form] = {
      translation,
      ...(lemma && { lemma }),
      ...(written && { written }),
      ...(note && { note }),
    };
  }
  return glossary;
}

const SECTIONS = ['text', 'spoken', 'words', 'spoken words'] as const;
type Section = (typeof SECTIONS)[number];

export interface TextFile {
  /** The "name: value" lines at the top. */
  header: Record<string, string>;
  body: string;
  spoken?: string;
  words: Glossary;
  spokenWords: Glossary;
}

/** Reads a file from content/texts/: a header, then sections that each start with a line like "--- text ---". */
export function parseTextFile(source: string, where: string): TextFile {
  const [head, ...parts] = source.replace(/\r\n/g, '\n').split(/^--- (.+) ---$/m);

  const header: Record<string, string> = {};
  for (const line of head.split('\n')) {
    if (!line.trim()) continue;
    const colon = line.indexOf(':');
    if (colon < 1) throw new Error(`${where}: expected "name: value" at the top, but found "${line}"`);
    header[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }

  const sections: Partial<Record<Section, string>> = {};
  for (let i = 0; i < parts.length; i += 2) {
    const name = parts[i] as Section;
    if (!SECTIONS.includes(name)) throw new Error(`${where}: unknown section "${name}"`);
    if (sections[name] !== undefined) throw new Error(`${where}: section "${name}" appears twice`);
    sections[name] = parts[i + 1].trim();
  }
  if (!sections.text) throw new Error(`${where}: the "--- text ---" section is missing`);

  return {
    header,
    body: sections.text,
    spoken: sections.spoken,
    words: parseGlossary(sections.words ?? '', where),
    spokenWords: parseGlossary(sections['spoken words'] ?? '', `${where} (spoken words)`),
  };
}
