# Elements content provenance

## Pilot scope

The interactive edition currently covers Book I, Propositions 1–3, plus Casey's complete primary-text sets of 34 definitions, 3 postulates, and 12 axioms. The book map acknowledges all 48 propositions but does not claim that their lessons are available.

Casey's numbering is intentionally preserved rather than mixed with Heath or Joyce. Foundations contain the primary historical entries; Casey's annotations and examination questions are not currently reproduced.

## Historical text

- Work: *The First Six Books of the Elements of Euclid*.
- Author/editor: Euclid; John Casey (1820–1891).
- Edition: third edition, revised and enlarged, 1885.
- Source transcription: Project Gutenberg eBook #21076.
- Source page: https://www.gutenberg.org/ebooks/21076
- Source reading copy: https://www.gutenberg.org/cache/epub/21076/pg21076-images.html
- The source page marks the work as “Public domain in the USA”.

`bookOne.ts` stores the statement, solution, and demonstration separately from the modern guided instructions. Historical wording is retained; whitespace, typography, and an obvious “out off” typo in Proposition III are normalized for web presentation.

No text or commentary is copied from David E. Joyce's online edition. Its copyright page states that all rights are reserved.

## Lesson data

- `initialBoard` contains only the given elements.
- `finalBoard` is the canonical construction used by the static SVG and Explore mode.
- `steps` contains modern instructions and geometry validators.
- Proposition II can apply Proposition I as a learned construction; Proposition III can apply Proposition II.
- Lesson sessions use a dedicated localStorage key and are validated before recovery.
- `foundations.ts` stores canonical definition, postulate, and axiom entries.
- `references.ts` resolves citations into proposition routes or foundation deep links and preview text.

When adding propositions, extend this data-driven structure rather than creating proposition-specific page components.
