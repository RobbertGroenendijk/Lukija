import { useState } from 'react';
import { useTextContent } from '../lib/library';
import { countTranslated } from '../lib/ownTranslations';
import type { PopupParts } from '../lib/popupSettings';
import { TOPICS } from '../lib/topics';
import { CATEGORIES } from '../types';
import type { ReadingText, Register, TextMeta } from '../types';
import { BackBar } from './BackBar';
import { Cover } from './Cover';
import { EditLink } from './EditLink';
import { gameIcon, settingsIcon } from './icons';
import { LevelBadges } from './LevelBadges';
import { MadeByBadge } from './MadeByBadge';
import { OfflineButton } from './OfflineButton';
import { Reader } from './Reader';
import { RegisterToggle } from './RegisterToggle';
import { SourceToggle, unavailableMessage } from './SourceToggle';

interface Props {
  /** Undefined when there is no text with this address. */
  meta: TextMeta | undefined;
  /** The text itself, if the user added it. Sample texts are loaded. */
  own: ReadingText | undefined;
  backHref: string;
  popupParts: PopupParts;
  onlineOnly: boolean;
  onOnlineOnly: (online: boolean) => void;
  /** Show the switch between offline and online translations (a setting, off by default). */
  sourceSwitch: boolean;
  connected: boolean;
  register: Register;
  onRegister: (register: Register) => void;
  read: boolean;
  onRead: (read: boolean) => void;
}

export function TextNotFound({ backHref }: { backHref: string }) {
  return (
    <main className="page sheet">
      <BackBar href={backHref} title="Text not found" />
      <p>This text could not be found. It may have been deleted.</p>
    </main>
  );
}

export function ReaderPage(props: Props) {
  const { meta, own, backHref, connected, register } = props;
  const state = useTextContent(meta?.id, own);
  // Game mode is per visit: opening another text starts it switched off.
  const [gameFor, setGameFor] = useState<string | null>(null);
  const game = !!meta && gameFor === meta.id;

  if (!meta) {
    return <TextNotFound backHref={backHref} />;
  }

  const content = state.status === 'ready' ? state.content : undefined;
  // The reader's choice, unless only the other source is available. The choice
  // itself is kept, so it applies again once its source is back.
  const ownWords = own && countTranslated(own.body, meta.category, own.glossary);
  const hasGlossary = ownWords ? ownWords.done > 0 : !!content?.glossary;
  const useOnline = !hasGlossary || (props.onlineOnly && connected);
  // Without the switch, only say something when there are no translations at all.
  const message = props.sourceSwitch || (!hasGlossary && !connected) ? unavailableMessage(!!own, hasGlossary, connected) : null;
  const showToggles = !!content && (!!content.spoken || props.sourceSwitch);

  return (
    <main className="page sheet">
      <BackBar href={backHref} title={CATEGORIES[meta.category].label}>
        {own && <EditLink id={own.id} title={own.title} />}
        <a className="icon-button" href="#/settings" aria-label="Settings" title="Settings">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">{settingsIcon}</svg>
        </a>
      </BackBar>
      <header className="reader-head">
        <div className="reader-cover"><Cover text={meta} /></div>
        {/* A grid: the switches sit next to the title, or on a phone below the badges (see .reader-head). */}
        <h1 lang={meta.language}>{meta.title}</h1>
        <div className="reader-actions">
          {content && (
            <button
              type="button"
              className={game ? 'icon-button game-button on' : 'icon-button game-button'}
              aria-pressed={game}
              aria-label="Game mode: fill in the missing words"
              title={game ? 'Game mode on' : 'Game mode: fill in the missing words'}
              onClick={() => setGameFor(game ? null : meta.id)}
            >
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">{gameIcon}</svg>
            </button>
          )}
          {!own && <OfflineButton id={meta.id} title={meta.title} compact />}
        </div>
        {content && showToggles && (
          <div className="reader-toggles">
            {content.spoken && <RegisterToggle value={register} onChange={props.onRegister} />}
            {props.sourceSwitch && (
              <SourceToggle
                own={!!own}
                online={useOnline}
                onChange={props.onOnlineOnly}
                offlineAvailable={hasGlossary}
                onlineAvailable={connected}
              />
            )}
          </div>
        )}
        {meta.subtitle && <p className="reader-subtitle">{meta.subtitle}</p>}
        <p className="reader-level">
          <MadeByBadge text={meta} />
          <LevelBadges text={meta} />
          {meta.topics.length > 0 && <span className="reader-topics">{meta.topics.map((t) => TOPICS[t]).join(' · ')}</span>}
        </p>
        {content && <p className="source-message" role="status">{message}</p>}
        {own && ownWords && (
          <a className="button reader-own-words" href={`#/words/${encodeURIComponent(own.id)}`}>
            {ownWords.done ? `Edit translations (${ownWords.done}\u00a0of\u00a0${ownWords.total})` : 'Add your own translations'}
          </a>
        )}
      </header>

      {state.status === 'loading' && <p className="muted" role="status">Loading text…</p>}
      {state.status === 'error' && (
        <div role="alert">
          <p>
            {connected
              ? "This text couldn't be loaded. Check your internet connection and try again."
              : "You're not connected to the internet, and this text hasn't been downloaded to this device."}
          </p>
          <button type="button" className="button" onClick={state.retry}>Try again</button>
        </div>
      )}
      {content && (
        <>
          {/* The key resets the highlighted word when the text or its version changes. */}
          <Reader
            key={`${meta.id}:${content.spoken ? register : 'written'}:${game ? 'game' : 'read'}`}
            text={{ ...content, language: meta.language, category: meta.category, custom: meta.custom }}
            popupParts={props.popupParts}
            onlineOnly={useOnline}
            connected={connected}
            spoken={register === 'spoken'}
            game={game}
          />
          <div className="reader-end">
            <button
              type="button"
              className={props.read ? 'button read-button done' : 'button primary read-button'}
              aria-pressed={props.read}
              onClick={() => props.onRead(!props.read)}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="m5 12.500 4.500 4.500L19 7.500" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {props.read ? 'Read' : 'Mark as read'}
            </button>
            {props.read && <a className="button" href={backHref}>Back to the texts</a>}
          </div>
        </>
      )}
    </main>
  );
}
