import { SegmentedToggle } from './SegmentedToggle';

interface Props {
  /** A text the user added: the glossary holds their own translations. */
  own: boolean;
  /** True when online translations are in use. */
  online: boolean;
  onChange: (online: boolean) => void;
  /** The text has a glossary. */
  offlineAvailable: boolean;
  /** The browser has a network connection. */
  onlineAvailable: boolean;
}

function unavailableMessage(own: boolean, offlineAvailable: boolean, onlineAvailable: boolean): string | null {
  if (!offlineAvailable && !onlineAvailable) {
    return `Translations are currently not available: this text has no ${own ? 'translations of your own' : 'offline translations'}, and you're not connected to the internet. Words you looked up before still work.`;
  }
  // For own texts, the button next to the toggle already says what to do.
  if (!offlineAvailable && own) return null;
  if (!offlineAvailable) return 'Offline translations are currently not available for this text.';
  if (!onlineAvailable) return "Online translations are currently not available: you're not connected to the internet.";
  return null;
}

/** Switches between the text's built-in glossary and online dictionaries. */
export function SourceToggle({ own, online, onChange, offlineAvailable, onlineAvailable }: Props) {
  const message = unavailableMessage(own, offlineAvailable, onlineAvailable);
  return (
    <>
      <SegmentedToggle
        label="Translations"
        value={online ? 'online' : 'offline'}
        onChange={(v) => onChange(v === 'online')}
        options={[
          {
            value: 'offline',
            label: own ? 'My own' : 'Offline',
            title: own
              ? 'Your own translations. Words without one are looked up online'
              : "This text's built-in glossary. Works without internet",
            disabled: !offlineAvailable,
          },
          {
            value: 'online',
            label: 'Online',
            title: 'Wiktionary, or machine translation for words it lacks. Needs internet',
            disabled: !onlineAvailable,
          },
        ]}
      />
      <p className="source-message" role="status">{message}</p>
    </>
  );
}
