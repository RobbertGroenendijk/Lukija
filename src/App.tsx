import { useEffect, useMemo, useRef, useState } from 'react';
import { useCustomTexts } from './lib/customTexts';
import { NO_FILTERS } from './lib/filters';
import { SAMPLES, metaOf } from './lib/library';
import { forgetRemoved, saveAllOffline } from './lib/offlineTexts';
import { useHashRoute } from './lib/useHashRoute';
import { useOnlineStatus } from './lib/useOnlineStatus';
import { usePopupParts } from './lib/popupSettings';
import { useReadTexts } from './lib/useReadTexts';
import { useScrollMemory } from './lib/useScrollMemory';
import { useTheme } from './lib/useTheme';
import { useStoredState } from './lib/useStoredState';
import { Library } from './components/Library';
import { NavBar } from './components/NavBar';
import { ReaderPage, TextNotFound } from './components/ReaderPage';
import { Settings } from './components/Settings';
import { TextForm } from './components/TextForm';
import { WordTranslations } from './components/WordTranslations';
import type { Register } from './types';

export default function App() {
  const [route, navigate] = useHashRoute();
  const custom = useCustomTexts();
  const [onlineOnly, setOnlineOnly] = useStoredState('lukija.onlineOnly', false);
  // Own texts remember their choice separately: there it is between the user's translations and online ones.
  const [ownOnline, setOwnOnline] = useStoredState('lukija.ownTextsOnline', false);
  // Most readers never need to switch between offline and online translations: the switch is shown on request.
  const [sourceSwitch, setSourceSwitch] = useStoredState('lukija.sourceSwitch', false);
  const connected = useOnlineStatus();
  const [autoDownload, setAutoDownload] = useStoredState('lukija.autoDownload', false);
  useEffect(() => {
    if (!autoDownload || !connected) return;
    const controller = new AbortController();
    saveAllOffline(SAMPLES.map((t) => t.id), controller.signal);
    return () => controller.abort();
  }, [autoDownload, connected]);
  const [register, setRegister] = useStoredState<Register>('lukija.register', 'written');

  const [popupParts, setPopupParts] = usePopupParts();
  const { choice: themeChoice, setChoice: setThemeChoice } = useTheme();

  // Going back from a text returns to the list it was opened from.
  const libraryHash = useRef('#/');
  if (route.name === 'library') libraryHash.current = window.location.hash || '#/';
  // Settings is a tab, but when opened from a text it leads back to that text.
  const beforeSettings = useRef<string>();
  if (route.name !== 'settings') beforeSettings.current = route.name === 'read' ? window.location.hash : undefined;

  // A text can be edited from a list or from its own page: saving or cancelling goes back to there.
  const beforeEdit = useRef<string>();
  if (route.name === 'library' || route.name === 'read') beforeEdit.current = window.location.hash || '#/';

  const read = useReadTexts();
  const [filters, setFilters] = useState(NO_FILTERS);
  const ownTexts = useMemo(() => custom.texts.map(metaOf), [custom.texts]);
  useScrollMemory(window.location.hash || '#/', route.name === 'library');

  let content;
  if (route.name === 'add') {
    content = <TextForm key="add" backHref={libraryHash.current} onSave={(input, translate) => navigate(`#/${translate ? 'words' : 'read'}/${custom.add(input).id}`)} />;
  } else if (route.name === 'edit') {
    const { id } = route;
    const text = custom.texts.find((t) => t.id === id);
    const backHref = beforeEdit.current ?? `#/read/${encodeURIComponent(id)}`;
    content = text ? (
      <TextForm
        key={id}
        text={text}
        backHref={backHref}
        onSave={(input, translate) => {
          custom.update(id, input);
          navigate(translate ? `#/words/${encodeURIComponent(id)}` : backHref);
        }}
      />
    ) : (
      <TextNotFound backHref={libraryHash.current} />
    );
  } else if (route.name === 'words') {
    const { id } = route;
    const text = custom.texts.find((t) => t.id === id);
    content = text ? (
      <WordTranslations key={id} text={text} onSave={(glossary) => custom.setGlossary(id, glossary)} />
    ) : (
      <TextNotFound backHref={libraryHash.current} />
    );
  } else if (route.name === 'settings') {
    content = (
      <Settings
        backHref={beforeSettings.current}
        popupParts={popupParts}
        onPopupParts={setPopupParts}
        theme={themeChoice}
        onTheme={setThemeChoice}
        autoDownload={autoDownload}
        onAutoDownload={(auto) => {
          if (auto) forgetRemoved();
          setAutoDownload(auto);
        }}
        online={onlineOnly}
        onOnline={setOnlineOnly}
        sourceSwitch={sourceSwitch}
        onSourceSwitch={setSourceSwitch}
        register={register}
        onRegister={setRegister}
      />
    );
  } else if (route.name === 'read') {
    const own = custom.texts.find((t) => t.id === route.id);
    content = (
      <ReaderPage
        meta={[...ownTexts, ...SAMPLES].find((t) => t.id === route.id)}
        own={own}
        backHref={libraryHash.current}
        popupParts={popupParts}
        // Without the switch, own texts always start from the reader's own translations.
        onlineOnly={own ? sourceSwitch && ownOnline : onlineOnly}
        onOnlineOnly={own ? setOwnOnline : setOnlineOnly}
        sourceSwitch={sourceSwitch}
        connected={connected}
        register={register}
        onRegister={setRegister}
        read={read.has(route.id)}
        onRead={(isRead) => read.mark(route.id, isRead)}
      />
    );
  } else {
    content = (
      <Library
        category={route.category}
        samples={SAMPLES}
        custom={ownTexts}
        filters={filters}
        onFilters={setFilters}
        readIds={read.ids}
        isRead={read.has}
        onDelete={(id) => {
          custom.remove(id);
          read.mark(id, false);
        }}
      />
    );
  }

  // These open on top of the tabs: their own bar at the top leads back.
  const fullScreen = route.name === 'read' || route.name === 'words' || route.name === 'edit';

  return (
    <div className={fullScreen ? 'app' : 'app has-tabs'}>
      {content}
      {!fullScreen && <NavBar route={route} />}
    </div>
  );
}
