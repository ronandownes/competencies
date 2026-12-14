# Competencies

Interview practice grows one chosen cue at a time. Open **Cues** to find a card by its first letter, **Domains** to browse the teaching domains, or **Domains → Posts** to revisit a particular teaching post.

The first card is [How do you avoid bullying?](_data/cards/bullying.yml), under **Safeguarding**.

## Interview answers

Write for a panel of practising principals and teachers. Use concise, spoken professional English and established Irish educational terminology. Lead with the professional judgement or action. Name the practice precisely, then give one telling classroom detail and the observed outcome where available.

Use the shortest accurate expression. Keep signposts brief and reserve policy detail for the reading notes. Preserve statutory distinctions, direct quotations and the difference between personal experience and a hypothetical response. Anonymise classroom examples.

## Adding a card

Keep one YAML file per chosen question in `_data/cards/`. The filename is its permanent ID. Each card must have exactly one keyword as its `cue` (for example, `Bullying`, not `Preventing bullying`). The complete question belongs in `question`. Recorded answers use that single keyword plus a sequential number, both on screen and in downloaded filenames (for example, `Bullying 1.webm`). The fields follow the original Interview bank, including `cue`, `question`, `domain`, `answer`, `headings`, `longAnswer` and `sourceHref`. Jekyll builds the question bank from these files.

## Adding a teaching post

Each entry in `_data/posts.yml` takes a `title`, a quoted ISO `advertised` date, and optional `preparation` and `asked` lists. Reference existing card IDs. An item in `asked` can also give an `id` and the panel’s `wording`. Posts appear newest advertised first, and questions asked retain their interview order.

## Domain resources

- **Curriculum and Planning** reads the selected courses from the Learning Outcomes catalogue. Manage the courses there. The direct link remains available when the catalogue cannot be loaded.
- **Maths and Science** at `#/planning/cbas` uses `_data/jc_assessment.yml` for the specifications, CBA page references, teaching examples and planning supports. Check PDF page numbers against the published guidelines when changing editions. Update the cohort rules, annual dates and Senior Cycle links in `_includes/jc-assessment.html`. Examples illustrate evidence and the linked NCCA tables provide the official criteria.
- **Posts**, **Jobs** and **CPD** use dedicated panels. CPD uses the same highlighted documents and saved notes as the question pages. Edit the shared reading notes in `_includes/cpd-notes.html`.
- **Phrase Wall** brings together the current card’s phrases, the prompts in `_data/word_walls.yml`, shared phrases tagged by domain in `_includes/practice-phrases.html` and the other cards in that domain. A shared phrase can use several space-separated route names in `data-domains`. The original Phrase Wall page uses the same list.
- **Definitions** come from `_includes/definitions.html`, the CPD notes and each card’s `glossary` entries. Select a dotted term to see its meaning. Escape returns to the answer.
