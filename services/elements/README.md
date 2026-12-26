# Elements content provenance

## Pilot scope

The interactive edition currently covers Book I, Propositions 1–3, plus Heath's complete primary-text sets of 23 definitions, 5 postulates, and 5 common notions. The book map acknowledges all 48 propositions but does not claim that their lessons are available.

Heath's numbering is intentionally preserved rather than mixed with Casey or Joyce. The foundation pages contain the main translated entries; Heath's introduction, historical notes, commentary, and exercises are excluded.

## Historical text

- Work: *The Thirteen Books of Euclid's Elements*, volume I.
- Translator: Thomas L. Heath (1861–1940).
- Edition: 1908.
- Source scan: https://archive.org/details/EuclidsElementsBooksIIIVolume1Heath
- OCR reading copy: https://archive.org/download/EuclidsElementsBooksIIIVolume1Heath/Euclid%27s_Elements_Books_I-II_Volume_1-Heath_djvu.txt
- The 1908 translation is in the public domain.

`bookOne.ts` stores Heath's statement, solution, and demonstration separately from modern guided instructions. `foundations.ts` stores the canonical foundation entries. No commentary by Heath, Casey, Joyce, or another modern author is presented as part of the reading.

OCR whitespace is normalized for web presentation. The conventional classical closing formula Q.E.F. is retained. Auxiliary letters in the canvas follow Heath: Proposition II constructs AL = BC, and Proposition III constructs AE = C.

## Interactive guide

Instructions, canonical coordinates, validators, previews, and learned-construction actions are product functionality, not historical text. The reading interface labels “Historical text · Heath, 1908”, while the construction workshop is labeled “Modern interactive guide”.

- `initialBoard` contains only the given elements.
- `finalBoard` is the canonical construction used by the static SVG and Explore mode.
- `steps` contains modern instructions and geometry validators.
- Proposition II can apply Proposition I as a learned construction; Proposition III can apply Proposition II.
- Lesson sessions use the dedicated `euclides_elements_book1_heath_v1` localStorage key and are validated before recovery.
- `references.ts` resolves printed citations into proposition routes or foundation deep links and preview text.

When adding propositions, extend this data-driven structure rather than creating proposition-specific page components.
