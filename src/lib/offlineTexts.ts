import { useSyncExternalStore } from 'react';
import type { TextContent } from '../types';

/**
 * Sample texts that are saved on the device, so they open without internet.
 * Texts the user added are always on the device and have nothing to do with this.
 *
 * The service worker saves the app itself, not the texts. Their addresses stay
 * the same between versions of the app, so a download survives an update.
 */

/** The service worker leaves this one alone when it clears out old versions. */
const CACHE = 'lukija-texts';
/** Texts the user removed while everything is downloaded automatically: don't fetch them again. */
const SKIP_KEY = 'lukija.notOffline';

export type OfflineStatus = 'none' | 'saving' | 'saved' | 'failed';

/** Browsers only allow saving on a secure (https) address or localhost. */
export const canSaveOffline = 'caches' in window;

let statuses: ReadonlyMap<string, OfflineStatus> = new Map();
const listeners = new Set<() => void>();

function setStatus(changes: [string, OfflineStatus][]) {
  const next = new Map(statuses);
  for (const [id, status] of changes) next.set(id, status);
  statuses = next;
  listeners.forEach((l) => l());
}

const urlOf = (id: string) => new URL(`${import.meta.env.BASE_URL}texts/${encodeURIComponent(id)}.json`, document.baseURI).href;
const idOf = (url: string) => decodeURIComponent(new URL(url).pathname.replace(/^.*\/|\.json$/g, ''));

/** What is on the device when the app starts. */
const ready: Promise<void> = canSaveOffline
  ? caches
      .open(CACHE)
      .then((cache) => cache.keys())
      .then((requests) => setStatus(requests.map((r) => [idOf(r.url), 'saved'])))
      .catch(() => undefined)
  : Promise.resolve();

// ---- Loading ----------------------------------------------------------------

async function download(id: string): Promise<Response> {
  // Always ask for the latest version; an unchanged text is not sent again.
  const response = await fetch(urlOf(id), { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Text ${id}: ${response.status}`);
  return response;
}

/** The contents of a text: from the device if it was downloaded, else from the internet. */
export async function loadText(id: string): Promise<TextContent> {
  await ready;
  if (statuses.get(id) === 'saved') {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(urlOf(id));
    if (saved) {
      // Pick up corrections for the next time, unless it has been removed by then.
      download(id)
        .then((latest) => (statuses.get(id) === 'saved' ? cache.put(urlOf(id), latest) : undefined))
        .catch(() => undefined);
      return saved.json();
    }
    setStatus([[id, 'none']]); // the browser cleared it
  }
  return (await download(id)).json();
}

// ---- Saving and removing ----------------------------------------------------

function skipped(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem(SKIP_KEY) ?? '[]');
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

function setSkipped(ids: string[]) {
  try {
    localStorage.setItem(SKIP_KEY, JSON.stringify(ids));
  } catch {
    /* storage unavailable */
  }
}

async function save(id: string) {
  await ready;
  const status = statuses.get(id);
  if (!canSaveOffline || status === 'saved' || status === 'saving') return;
  setStatus([[id, 'saving']]);
  try {
    const response = await download(id);
    await (await caches.open(CACHE)).put(urlOf(id), response);
    setStatus([[id, 'saved']]);
  } catch {
    setStatus([[id, 'failed']]);
  }
}

/** Downloads one text, because the user asked for it. */
export function saveOffline(id: string) {
  setSkipped(skipped().filter((x) => x !== id));
  // Asks the browser not to clear the downloads when it runs low on space.
  navigator.storage?.persist?.().catch(() => undefined);
  return save(id);
}

export async function removeOffline(ids: string[]) {
  const cache = await caches.open(CACHE);
  await Promise.all(ids.map((id) => cache.delete(urlOf(id))));
  setSkipped([...new Set([...skipped(), ...ids])]);
  setStatus(ids.map((id) => [id, 'none']));
}

/** Downloads every text that isn't on the device yet, except the ones the user removed. */
export async function saveAllOffline(ids: string[], signal: AbortSignal) {
  await ready;
  const skip = new Set(skipped());
  const queue = ids.filter((id) => !skip.has(id) && statuses.get(id) !== 'saved');
  const worker = async () => {
    for (let id = queue.shift(); id && !signal.aborted; id = queue.shift()) await save(id);
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
}

/** For switching automatic downloads on: everything means everything. */
export const forgetRemoved = () => setSkipped([]);

// ---- For components ---------------------------------------------------------

/** The status of every text that has one. */
export function useOfflineTexts(): ReadonlyMap<string, OfflineStatus> {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => statuses,
  );
}
