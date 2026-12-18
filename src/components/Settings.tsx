import type { Register } from '../types';
import type { LookupState } from '../lib/useLookup';
import type { ThemeChoice } from '../lib/useTheme';
import { POPUP_PART_INFO } from '../lib/popupSettings';
import type { PopupParts } from '../lib/popupSettings';
import { SAMPLES } from '../lib/library';
import { canSaveOffline, removeOffline, useOfflineTexts } from '../lib/offlineTexts';
import { BackBar } from './BackBar';
import { PopupContent } from './PopupContent';
import { SegmentedToggle } from './SegmentedToggle';

/** Has every part, so each switch visibly changes the preview. */
const EXAMPLE: LookupState = {
  status: 'done',
  result: {
    word: 'Ooks',
    translation: 'are you',
    written: 'oletko',
    lemma: 'olla',
    note: 'Spoken short form with the question ending -ks',
    source: 'glossary',
  },
};

interface Props {
  /** The text it was opened from, if any. */
  backHref?: string;
  popupParts: PopupParts;
  onPopupParts: (parts: PopupParts) => void;
  theme: ThemeChoice;
  onTheme: (theme: ThemeChoice) => void;
  autoDownload: boolean;
  onAutoDownload: (auto: boolean) => void;
  online: boolean;
  onOnline: (online: boolean) => void;
  sourceSwitch: boolean;
  onSourceSwitch: (show: boolean) => void;
  register: Register;
  onRegister: (register: Register) => void;
}

function OfflineSettings({ auto, onAuto }: { auto: boolean; onAuto: (auto: boolean) => void }) {
  const statuses = useOfflineTexts();
  const saved = SAMPLES.filter((t) => statuses.get(t.id) === 'saved').map((t) => t.id);
  return (
    <section className="settings-section">
      <h2>Offline reading</h2>
      <p className="muted">
        {canSaveOffline
          ? 'Downloaded texts open without internet. Texts you added yourself are always on this device.'
          : 'Downloading is not possible here: it needs a secure (https) address.'}
      </p>
      <label className="switch-row">
        <span>
          <span className="switch-label">Download all texts automatically</span>
          <span className="field-help">When this is off, only the texts you download yourself are saved</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          className="switch"
          checked={auto && canSaveOffline}
          disabled={!canSaveOffline}
          onChange={(e) => onAuto(e.target.checked)}
        />
      </label>
      <div className="offline-summary">
        <span role="status">{saved.length} of {SAMPLES.length} texts available offline</span>
        {!auto && saved.length > 0 && (
          <button type="button" className="button" onClick={() => removeOffline(saved)}>Remove all</button>
        )}
      </div>
    </section>
  );
}

export function Settings(props: Props) {
  const { popupParts } = props;
  return (
    <main className="page sheet">
      {props.backHref && <BackBar href={props.backHref} title="Back to the text" />}
      <h1>Settings</h1>
      <p className="muted settings-intro">Changes are saved automatically on this device.</p>

      <section className="settings-section">
        <h2>Appearance</h2>
        <SegmentedToggle
          label="Colours"
          value={props.theme}
          onChange={props.onTheme}
          options={[
            { value: 'system', label: 'Automatic', title: 'Same as your device' },
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]}
        />
      </section>

      <OfflineSettings auto={props.autoDownload} onAuto={props.onAutoDownload} />

      <section className="settings-section">
        <h2>Translation popup</h2>
        <p className="muted">Choose what you see when you point at a word. The translation is always shown.</p>
        <div className="popup-preview">
          <span className="segmented-label">Preview</span>
          <div className="popup popup-static">
            <PopupContent word="Ooks" state={EXAMPLE} parts={popupParts} />
          </div>
        </div>
        {(Object.keys(POPUP_PART_INFO) as (keyof PopupParts)[]).map((part) => (
          <label key={part} className="switch-row">
            <span>
              <span className="switch-label">{POPUP_PART_INFO[part].label}</span>
              <span className="field-help">{POPUP_PART_INFO[part].description}</span>
            </span>
            <input
              type="checkbox"
              role="switch"
              className="switch"
              checked={popupParts[part]}
              onChange={(e) => props.onPopupParts({ ...popupParts, [part]: e.target.checked })}
            />
          </label>
        ))}
      </section>

      <section className="settings-section">
        <h2>Reading</h2>
        <p className="muted">The language style can also be changed while reading a conversation.</p>
        <SegmentedToggle
          label="Language style in conversations"
          value={props.register}
          onChange={props.onRegister}
          options={[{ value: 'written', label: 'Written' }, { value: 'spoken', label: 'Spoken' }]}
        />
        <SegmentedToggle
          label="Translations in the sample texts"
          value={props.online ? 'online' : 'offline'}
          onChange={(v) => props.onOnline(v === 'online')}
          options={[
            { value: 'offline', label: 'Offline', title: "Each text's built-in glossary. Works without internet" },
            { value: 'online', label: 'Online', title: 'Wiktionary, or machine translation for words it lacks. Needs internet' },
          ]}
        />
        <label className="switch-row">
          <span>
            <span className="switch-label">Translations switch on texts</span>
            <span className="field-help">Switch between offline and online translations while reading, next to the title</span>
          </span>
          <input
            type="checkbox"
            role="switch"
            className="switch"
            checked={props.sourceSwitch}
            onChange={(e) => props.onSourceSwitch(e.target.checked)}
          />
        </label>
      </section>

    </main>
  );
}
