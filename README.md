# Competencies

Interview practice grows one chosen cue at a time. Open **Cues** to find a card by its first letter, **Domains** to browse the teaching domains, or **Posts** to revisit a particular teaching post.

The first card is [How do you avoid bullying?](_data/cards/bullying.yml), under **Safeguarding**.

## Adding a card

Keep one YAML file per chosen question in `_data/cards/`. The filename is its permanent ID. Each card must have exactly one keyword as its `cue` (for example, `Bullying`, not `Preventing bullying`). The complete question belongs in `question`. Recorded answers use that single keyword plus a sequential number, both on screen and in downloaded filenames (for example, `Bullying 1.webm`). The fields follow the original Interview bank, including `cue`, `question`, `domain`, `answer`, `headings`, `longAnswer` and `sourceHref`. Jekyll builds the question bank from these files.

## Adding a teaching post

Each entry in `_data/posts.yml` takes a `title`, a quoted ISO `advertised` date, and optional `preparation` and `asked` lists. Reference existing card IDs. An item in `asked` can also give an `id` and the panel’s `wording`. Posts appear newest advertised first, and questions asked retain their interview order.
