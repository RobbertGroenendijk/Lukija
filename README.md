# Lukija – learn Finnish by reading

Read Finnish texts and see the English translation of any word:

- **Touch screen:** a tap opens the translation until the next tap. Pressing and holding shows it only while you
  hold (slide to other words), and letting go hides it again.
- **Mouse:** hovering shows the translation while the pointer is on the word. A click keeps it open until you click
  again, on the word or anywhere else.
- **Keyboard:** the ← → arrow keys step through the words, Escape closes.

## Run it

```bash
npm install
npm run dev            # http://localhost:5173
npm run dev -- --host  # also reachable from your phone on the same Wi-Fi
npm run build          # production build in dist/
```

## Publishing

Every push to `main` checks the texts, builds the app and publishes it on GitHub Pages
(`.github/workflows/deploy.yml`). This needs one setting in the repository on GitHub:
**Settings → Pages → Source → GitHub Actions**. If a text contains a mistake, nothing is published and the
previous version stays online.

## How translations work

1. **Glossary**: the sample texts in `content/` have a hand-written glossary with
   the translation, base form and a grammar note for every word form. Instant and offline.
2. **Wiktionary** (for your own pasted texts): recognises inflected forms (`talossa` → inessive singular of
   `talo` → "house") and shows the base word's meaning.
3. **MyMemory machine translation** as a last resort.

Online results are cached in `localStorage`. Your own texts are stored there too; they can be edited and
deleted from the library, or edited from the text's own page.

**Settings → Reading** chooses between the glossary (1) and the online sources (2 and 3) for the sample texts. Most
readers never need to change it, so the **Offline / Online** toggle next to a text's title is only shown when
**Translations switch on texts** is on. An option is greyed out when it isn't available: offline for texts without a glossary, and
online when there is no internet connection.

### Your own translations

For a text you added, you can also type your own translation under each word (**Add your own translations** on the
text's page, or **Save and add translations** when adding it). They are saved as you type, on this device. Words
you left empty are looked up online. With the translations switch on, the toggle reads **My own / Online**. A translation
belongs to a word form, so it applies everywhere that form appears in the text. The **Base form and note** switch
adds two smaller fields under each word, for the dictionary form and a note of your own; both show in the popup.

## Reading offline

The built app saves itself on the device. Sample texts are saved when the reader presses the download arrow (on a
card, or next to the title on the text's page), which then turns green: pressing it again offers to remove the
download again. **Settings → Offline reading** can download all texts automatically; that is off by default. Texts you
added yourself are always on the device. Saving needs https or `localhost`. The code is in
`src/lib/offlineTexts.ts` and `tools/serviceWorker.ts`.

## Written and spoken Finnish

The sample conversations can be switched between written (*kirjakieli*) and spoken (*puhekieli*) Finnish. The
spoken versions are hand-written, in the same file as the text; their glossary entries also give the written
equivalent (`mä` → `minä`). Conversations you add yourself have no spoken version, so they don't show the toggle.

## Game mode

The joystick button next to a text's title shows one word of each sentence in English, highlighted. Clicking it
opens a box to type the Finnish word; a right answer replaces the English in green. Answers are checked while
typing (capitals don't matter, ä and a do). **Hint** gives the base form (or the first letter), and **Show the
word** fills it in, so nobody gets stuck. **New words** picks other words. Only words with a translation are
chosen, never speaker names, words whose English is the same (names) or the first word of the text. The code is in
`src/lib/game.ts`, `src/components/GapBox.tsx` and `src/components/Reader.tsx`.

## Adding sample texts

Each sample text is one file in `content/texts/`. Its file name is its address in the app. To add one, copy an
existing file and change it:

- **At the top:** title, English subtitle, `level` (A1–C2), `type` (`story` or `conversation`) and one or more
  `topics` (see `src/lib/topics.ts`). `cover` is optional: without it, the picture follows from the first topic.
  `written by` and `translated by` are `ai` or `human`; they decide the AI/person badge on the card and the text's
  page.
- **`--- text ---`**, and for a conversation optionally **`--- spoken ---`** with the same turns in spoken Finnish.
- **`--- words ---`** and **`--- spoken words ---`**: one line per word form:
  `form | translation | base form | note`, or `spoken form < written form | translation | base form | note`.

Words that several texts share are in `content/dictionary.txt` and `content/dictionary-spoken.txt`. A text only needs
to list a word that isn't there, or that means something else in that text.

Run `npm run check-texts` afterwards. It reports words without a translation (these also stop `npm run build`) and
gives tips, such as words that can move to the dictionary.

The app only loads the list of texts at startup, and each text when it is opened or downloaded.

## Project layout

- `content/`: the sample texts and shared dictionaries
- `tools/`: checks `content/` and packages it for the app
- `src/config/languages.ts`: reading language and base language (Finnish → English for now)
- `src/components/Reader.tsx`: renders the text, handles hover / hold / tap / keyboard
- `src/components/Settings.tsx`: the settings page; popup options are defined in `src/lib/popupSettings.ts`
- `src/components/WordPopup.tsx`: the translation bubble
- `src/components/Cover.tsx`: the cover illustration of each text (optional for a new sample text)
- `src/styles.css`: all styling; the colours and font for light and dark mode are at the top
- `src/lib/translate.ts`: the lookup chain and cache
- `src/lib/tokenize.ts`: splits text into words

## Turning it into an app later

The UI is already touch-first and responsive, so the simplest path is [Capacitor](https://capacitorjs.com/),
which wraps this web app as an iOS/Android app. Alternatively, it can be made installable as a PWA.
