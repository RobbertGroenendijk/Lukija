import type { Glossary, LookupResult } from '../types';
import type { LanguageCode } from '../config/languages';
import { LANGUAGES } from '../config/languages';
import { normalizeWord } from './tokenize';

/**
 * Word lookup, in order:
 *  1. the text's own glossary: curated, or the user's translations (instant, offline, most accurate)
 *  2. English Wiktionary: recognises inflected forms ("talossa" -> inessive of "talo")
 *     and gives the base word's meaning
 *  3. machine translation (MyMemory) as a last resort
 * Online results are cached in localStorage.
 */

export class NotFoundError extends Error {}
class RateLimitError extends Error {}

/** 'high' for a word the reader is looking at right now, 'low' for the background prefetch. */
export type Priority = 'high' | 'low';

export function lookupGlossary(word: string, glossary?: Glossary, source: 'glossary' | 'own' = 'glossary'): LookupResult | null {
  const entry = glossary?.[normalizeWord(word)];
  // An own translation can hold only a base form or a note so far: without a translation it isn't used yet.
  return entry?.translation ? { word, ...entry, source } : null;
}

// ---- Cache --------------------------------------------------------------

const CACHE_KEY = 'lukija.lookupCache.v3';
const cache: Record<string, Omit<LookupResult, 'word'>> = loadCache();

function loadCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

function saveCache() {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* storage full or unavailable: keep the in-memory cache only */
  }
}

/** Saving the whole cache on every word is wasteful during a prefetch, so batch the writes. */
let saveTimer: ReturnType<typeof setTimeout> | undefined;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveCache, 500);
}

const cacheKey = (word: string, from: LanguageCode, to: LanguageCode) => `${from}|${to}|${normalizeWord(word)}`;

/** Words no source could translate (this session only, so they are retried after a reload). */
const notFound = new Set<string>();

export function getCachedOnline(word: string, from: LanguageCode, to: LanguageCode): LookupResult | null {
  const hit = cache[cacheKey(word, from, to)];
  return hit ? { word, ...hit } : null;
}

export function isKnownMissing(word: string, from: LanguageCode, to: LanguageCode): boolean {
  return notFound.has(cacheKey(word, from, to));
}

/** True while a lookup for this word is already on its way (e.g. from the prefetch). */
export function isPending(word: string, from: LanguageCode, to: LanguageCode): boolean {
  return inflight.has(cacheKey(word, from, to));
}

// ---- Online lookup --------------------------------------------------------

/** The priority of one word's lookup; promoting it also moves its queued requests forward. */
interface Ctx {
  high: boolean;
}

const inflight = new Map<string, { promise: Promise<Omit<LookupResult, 'word'>>; ctx: Ctx }>();

export async function lookupOnline(
  word: string,
  from: LanguageCode,
  to: LanguageCode,
  priority: Priority = 'high',
): Promise<LookupResult> {
  const key = cacheKey(word, from, to);
  if (cache[key]) return { word, ...cache[key] };
  if (notFound.has(key)) throw new NotFoundError(`No ${LANGUAGES[to].name} translation found`);

  const running = inflight.get(key);
  if (running) {
    // The reader hovers a word the prefetch is still waiting on: move it to the front.
    if (priority === 'high') promote(running.ctx);
    return { word, ...(await running.promise) };
  }

  const ctx: Ctx = { high: priority === 'high' };
  const promise = (async () => {
    // Wiktionary's definitions are in English, so only use it for English as base language.
    let wiktionary: Omit<LookupResult, 'word'> | null = null;
    let wiktionaryFailed = false;
    if (to === 'en') {
      try {
        wiktionary = await lookupWiktionary(word, from, ctx);
      } catch {
        wiktionaryFailed = true; // busy or offline, not "unknown word"
      }
    }

    try {
      const result = wiktionary ?? (await lookupMyMemory(word, from, to));
      // Only remember a fallback result if Wiktionary really had no entry;
      // otherwise try Wiktionary again next time.
      if (!wiktionaryFailed) {
        cache[key] = result;
        scheduleSave();
      }
      return result;
    } catch (e) {
      if (e instanceof NotFoundError && !wiktionaryFailed) notFound.add(key);
      throw e;
    }
  })().finally(() => inflight.delete(key));

  inflight.set(key, { promise, ctx });
  return { word, ...(await promise) };
}

/**
 * Looks up many words in the background, in text order, so their translations
 * are cached before the reader hovers over them. Requests go through the
 * Wiktionary queue at low priority, so hovering always goes first.
 */
export async function prefetchOnline(
  words: string[],
  from: LanguageCode,
  to: LanguageCode,
  opts: { signal: AbortSignal; onProgress?: (done: number, total: number) => void },
): Promise<void> {
  // One lookup per distinct word, skipping what is already known.
  const seen = new Set<string>();
  const queue = words.filter((w) => {
    const key = cacheKey(w, from, to);
    if (seen.has(key) || cache[key] || notFound.has(key)) return false;
    seen.add(key);
    return true;
  });

  const total = queue.length;
  let done = 0;
  opts.onProgress?.(0, total);

  // A few words in flight keep the request queue busy; the queue itself sets the pace.
  const worker = async () => {
    while (queue.length && !opts.signal.aborted) {
      const word = queue.shift()!;
      await lookupOnline(word, from, to, 'low').catch(() => undefined); // hovering will show any error
      done++;
      if (!opts.signal.aborted) opts.onProgress?.(done, total);
    }
  };
  await Promise.all(Array.from({ length: Math.min(3, total) }, worker));
}

// ---- Wiktionary request queue ---------------------------------------------
// Wikimedia allows browsers about 200 requests a minute and asks for at most 3
// at a time. Stay well inside that, and pause the whole queue when it answers
// 429 (Too Many Requests) with a Retry-After.

const MAX_CONCURRENT = 2;
const MIN_INTERVAL_MS = 350; // about 170 requests a minute
const MAX_ATTEMPTS = 4;

interface Job {
  url: string;
  ctx: Ctx;
  attempts: number;
  resolve: (res: Response) => void;
  reject: (e: unknown) => void;
}

const highQueue: Job[] = [];
const lowQueue: Job[] = [];
let activeRequests = 0;
let lastStart = 0;
let pausedUntil = 0;
let pumpTimer: ReturnType<typeof setTimeout> | undefined;

function queuedFetch(url: string, ctx: Ctx): Promise<Response> {
  return new Promise((resolve, reject) => {
    (ctx.high ? highQueue : lowQueue).push({ url, ctx, attempts: 0, resolve, reject });
    pump();
  });
}

function promote(ctx: Ctx) {
  if (ctx.high) return;
  ctx.high = true;
  for (let i = lowQueue.length - 1; i >= 0; i--) {
    if (lowQueue[i].ctx === ctx) highQueue.unshift(...lowQueue.splice(i, 1));
  }
  pump();
}

function pump() {
  clearTimeout(pumpTimer);
  while (activeRequests < MAX_CONCURRENT && (highQueue.length || lowQueue.length)) {
    const wait = Math.max(pausedUntil, lastStart + MIN_INTERVAL_MS) - Date.now();
    if (wait > 0) {
      pumpTimer = setTimeout(pump, wait);
      return;
    }
    const job = highQueue.shift() ?? lowQueue.shift()!;
    lastStart = Date.now();
    activeRequests++;
    runJob(job).finally(() => {
      activeRequests--;
      pump();
    });
  }
}

async function runJob(job: Job) {
  try {
    const res = await fetch(job.url);
    if (res.status === 429 || res.status === 503) {
      const retryAfter = Number(res.headers.get('retry-after'));
      pausedUntil = Date.now() + (retryAfter > 0 ? retryAfter * 1000 : 5000 * 2 ** job.attempts);
      if (++job.attempts < MAX_ATTEMPTS) {
        (job.ctx.high ? highQueue : lowQueue).unshift(job); // retry it first
      } else {
        job.reject(new RateLimitError('Wiktionary is busy'));
      }
      return;
    }
    job.resolve(res);
  } catch (e) {
    job.reject(e);
  }
}

// ---- Wiktionary lookup ----------------------------------------------------

interface WiktEntry {
  partOfSpeech: string;
  definitions: { definition: string }[];
}

/** Pages fetched this session, so a base word shared by several forms is fetched once. */
const pageCache = new Map<string, Promise<WiktEntry[]>>();

function fetchEntries(title: string, lang: LanguageCode, ctx: Ctx): Promise<WiktEntry[]> {
  const key = `${lang}|${title}`;
  let p = pageCache.get(key);
  if (!p) {
    p = (async () => {
      const res = await queuedFetch(
        `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(title)}`,
        ctx,
      );
      if (res.status === 404) return [];
      if (!res.ok) throw new Error(`Wiktionary returned ${res.status}`);
      const data = await res.json();
      return (data?.[lang] as WiktEntry[] | undefined) ?? [];
    })();
    p.catch(() => pageCache.delete(key)); // don't remember failures
    pageCache.set(key, p);
  }
  return p;
}

function parseHtml(html: string): HTMLElement {
  const el = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html').body.firstElementChild as HTMLElement;
  // Inline <style>/<link> tags would otherwise end up in textContent.
  el.querySelectorAll('style, link, script, sup').forEach((n) => n.remove());
  return el;
}

const MAX_SENSE_PARTS = 3;
const MAX_SENSES = 3;
const MAX_LENGTH = 60;

/**
 * First line of a definition, made short:
 * "house (building …)" -> "house"; "to visit, go to, attend [with inessive]" -> "to visit, go to, attend".
 */
function cleanDefinition(html: string): string {
  // Only the first line, up to the first ";" (Wiktionary sometimes packs several senses into one).
  const firstLine = (parseHtml(html).textContent ?? '').trim().split('\n')[0].split(';')[0];
  return firstLine
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s*\[[^\]]*\]/g, '')
    .replace(/[.:;]$/, '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, MAX_SENSE_PARTS)
    .join(', ');
}

/** A few short senses of the first entry, e.g. "house; building; farm, homestead". */
function summarize(entries: WiktEntry[]): string | null {
  const senses = [...new Set((entries[0]?.definitions ?? []).map((d) => cleanDefinition(d.definition)).filter(Boolean))];
  let out = '';
  for (const sense of senses.slice(0, MAX_SENSES)) {
    const next = out ? `${out}; ${sense}` : sense;
    if (out && next.length > MAX_LENGTH) break;
    out = next;
  }
  return out || null;
}

async function lookupWiktionary(word: string, lang: LanguageCode, ctx: Ctx): Promise<Omit<LookupResult, 'word'> | null> {
  const lower = normalizeWord(word);
  let entries = await fetchEntries(lower, lang, ctx);
  // Proper nouns live on capitalised pages ("Helsingissä").
  if (!entries.length && word !== lower) entries = await fetchEntries(word, lang, ctx);
  if (!entries.length) return null;

  const entry = entries[0];
  const el = parseHtml(entry.definitions[0]?.definition ?? '');
  const lemmaLink = el.querySelector('.form-of-definition-link');

  if (!lemmaLink) {
    const translation = summarize(entries);
    return translation ? { translation, lemma: lower, note: entry.partOfSpeech, source: 'wiktionary' } : null;
  }

  // An inflected form: "inessive singular of talo". Look up the base word's meaning.
  const lemma = (lemmaLink.textContent ?? '').trim();
  const formOf = el.querySelector('.form-of-definition');
  let grammar = (formOf?.textContent ?? '').trim();
  if (/^inflection of/i.test(grammar)) grammar = (el.querySelector('li')?.textContent ?? '').trim();
  grammar = grammar.replace(/\s*of\s+\S+\s*:?$/, '').trim();

  const translation = summarize(await fetchEntries(lemma, lang, ctx));
  if (!translation) return null;
  return {
    translation,
    lemma,
    note: [entry.partOfSpeech, grammar].filter(Boolean).join(', '),
    source: 'wiktionary',
  };
}

// ---- MyMemory machine translation ---------------------------------------

async function lookupMyMemory(word: string, from: LanguageCode, to: LanguageCode): Promise<Omit<LookupResult, 'word'>> {
  const q = normalizeWord(word);
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${from}|${to}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Translation service returned ${res.status}`);
  const data = await res.json();
  const text: string | null | undefined = data?.responseData?.translatedText;
  if (/MYMEMORY WARNING/i.test(text ?? '')) throw new Error('Daily translation limit reached');
  if (Number(data?.responseStatus) !== 200) throw new Error('Translation service unavailable');
  // No translation, or the word echoed back untranslated.
  if (!text || normalizeWord(text) === q) {
    throw new NotFoundError(`No ${LANGUAGES[to].name} translation found`);
  }
  // The service tends to capitalise the first letter ("House"); lower-case it
  // unless it looks like an acronym ("EU").
  const isAcronym = text.length > 1 && text.slice(0, 2) === text.slice(0, 2).toUpperCase();
  return { translation: isAcronym ? text : text.charAt(0).toLowerCase() + text.slice(1), source: 'machine' };
}
