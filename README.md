# Verse Reader

A mobile-first reader for going through a book verse by verse. Only one verse
is on screen at a time, so you can focus on it; swipe up to move to the next
verse, swipe down to go back. Footnotes for the current verse sit in a panel
at the bottom, and a home button in the top corner takes you back to the
book/chapter picker.

## Running it

```bash
npm install
npm run dev
```

Open the printed local URL on your phone (or resize your browser to a phone
width) to try the swipe gestures. `npm run build` produces a static
`dist/` folder you can host anywhere or wrap into a PWA/app shell.

## Book text

The app ships with the full Book of Mormon text by default (public domain
edition from [bcbooks/scriptures-json](https://github.com/bcbooks/scriptures-json),
footnotes/chapter summaries excluded — see `src/data/README.md`). Use the
"Import library (JSON)" button on the home screen to load a different
edition instead; imported text is saved to the browser's local storage, and
"Reset to default" brings back the bundled text.

## Controls

- **Swipe up / down** on the verse: next / previous verse (continues across
  chapter and book boundaries).
- **Mouse wheel** or **arrow keys** work the same way on desktop, for testing.
- **Home icon** (top-left in the reader): back to the chapter picker.
- **Tap a footnote marker** in the verse, or a note at the bottom, to
  highlight the matching note.
- **Select text** in a verse to highlight it — a "+ Highlight" button
  appears; tap it, then optionally add a note and `#tags` in the panel
  that opens below the verse.
- **Pencil icon** (top-right in the reader), or "Highlights & notes" on the
  home screen: opens every saved highlight/note, filterable by tag. Tap an
  entry to jump straight to that verse.

## Reading progress

Your position is saved automatically as you read (in the browser's local
storage) and offered as "Continue reading" on the home screen — no explicit
save step needed.

## Presente progresivo (Spanish practice app)

`presente-progresivo/index.html` is a separate, self-contained page with no
build step. Open it in any browser to use it. Students look at lotería-style
picture cards and drag tiles (or tap a tile, then tap a slot) to practice
`estar + gerundio`. The page has three activities:

1. **Arma la oración**: Students complete a sentence with the right form of
   estar and the gerund. Distractor tiles target common mistakes, such as
   using ser instead of estar, the wrong ending (*comando*), regularized
   irregular forms (*leiendo*, *dormiendo*) and the infinitive.
2. **Forma el gerundio**: Students build the gerund from a stem and an ending
   (-ando / -iendo / -yendo), including e→i and o→u stem changes.
3. **¿Qué están haciendo?**: Students match four sentences to four picture
   cards.

A settings bar lets the clinician choose:

- **Fichas**: *Solo estar* (students drag only the estar form, and the gerund
  is already filled in) or *Estar + gerundio*.
- **Opciones**: 2, 3 or 4 choices per slot. In activity 3 this sets how many
  cards appear in each round. The app saves the choice in the browser.

Wrong estar choices come from the forms students most often confuse with the
right one, for example *está* with *están*.

The 70 picture cards use royalty-free Pexels photos, stored in
`presente-progresivo/img/` as 640×640 JPEGs. The `S` array in `index.html`
holds each card's Spanish sentence (subject, verb, stem, ending and the rest
of the sentence). Photo credits appear at the bottom of the page. Activity 3
never puts look-alike photos in the same round, such as the two
block-building photos or the soccer photos.

Students get two tries per card. A wrong answer explains the rule that
applies. Only first-try answers count toward the score.

### Downloadable copies

Run `python3 presente-progresivo/build.py` (needs Pillow) to create
`presente-progresivo/dist/`:

- **`presente-progresivo-offline.html`**: a single file with the photos and
  fonts inside. Double-click it on a computer or Chromebook. It runs with no
  internet.
- **`presente-progresivo-app/`** (also zipped): an installable web app. Upload
  the folder to a web host that serves files over HTTPS, such as GitHub Pages
  or a district web server. Google Sites can't host it. Open it once on an iPad in Safari, then choose
  Share > Add to Home Screen. It caches every file on first visit, so it keeps
  working offline. Change `VERSION` in `build.py` after editing the app so
  iPads pick up the new copy.

The fonts in `presente-progresivo/fonts/` (Rubik and Nunito) use the SIL Open
Font License.

