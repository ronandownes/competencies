# Competencies

Choose one of eight domains and expand a section to find a question. Linked answers share one menu entry. Open it for **General**, then choose **STAR** or **In Depth**. Each answer retains its own number, bookmark, notes, rehearsal eligibility and reading progress. Search and All questions still list the individual answers. Interview priority is the default. Domain and question numbers follow the priority map. Searching and sorting keep the same reference. Enter a number such as **2.10** to find that question directly. **Read & next** records a review on this device and advances. **Continue** opens the earliest unread question. Opening a card or a rehearsal slide records a study date separately. **More** offers alphabetical and recently studied order. Domain questions always show numbers.

- [Portlaoise CBS rehearsal](https://ronandownes.github.io/competencies/#/rehearsal/portlaoise) opens the school selection. [All domains](https://ronandownes.github.io/competencies/#/rehearsal) starts the full set.
- **Signposts** shows the first phrase. Use **Reveal next** to build the sequence, select a phrase to read its paragraph or use **Show all**. **Start over** returns to the first phrase. On the answer, clear **Bold signposts** to practise without emphasis.
- In rehearsal, use H for signposts or answer, Q for the question, Left and Right for steps, Home to restart the current question, and Escape to close. Advancing past the final answer paragraph marks it read. Revealing signposts leaves reading progress unchanged.
- [Career Documents](https://ronandownes.github.io/competencies/career.html) has anonymised examples, Maths and Science letter guidance and application notes. The Library link opens the signed-in visitor’s own files. Keep personal CVs, private URLs and school-specific letters out of this repository.
- [Applications and Interviews](https://ronandownes.github.io/competencies/#/applications) includes public research and anonymised examples. Sign in to your own Drive to find private records. Keep private links, application documents, results and identifying student details out of Git.

## School reading

[Portlaoise CBS](portlaoise.html) groups the school’s public documents by topic. The dated study notes in the catalogue use the original PDF pagination. The February 2025 evaluation uses the school-linked PDF here for page links because the school links to an Adobe viewer. The cover retains draft wording and the final page records publication. Always check current local arrangements with the school.

The collection superseded on 17 December 2026 is preserved in Git history at `0a641e9bf9968839211e1474333cbf09a5c4d2dd`. Retrieve individual documents from that revision as needed. The existing card identifiers retain earlier bookmarks and device-local notes. Study decks for the CBS documents reuse the summary points and classroom examples.

## Bold words in an answer

Choose **Edit in GitHub** on the question. In the `"answer"` section, put two asterisks on each side of the words, as in `the **mathematical concepts** or key ideas`. Keep the quotation marks and commas in place. Choose **Commit changes** and confirm. Refresh the question once GitHub Pages has published the change. Remove the asterisks to undo your own bold.

This formatting stays visible when **Bold signposts** is off. The tick box controls the automatic bold from [the rehearsal prompts](_data/signposts.yml). Adding asterisks leaves those prompts and their order unchanged.

## Interview answers

Write for a panel of practising principals and teachers. Use concise, spoken professional English and established Irish educational terminology. Lead with the professional judgement or action. Name the practice precisely, then give one telling classroom detail and the observed outcome where available.

Use the shortest accurate expression. Keep signposts brief and reserve policy detail for the reading notes. Preserve statutory distinctions, direct quotations and the difference between personal experience and a hypothetical response. Anonymise classroom examples.

For a new interview topic, put the linked answers in the same section and in this order.

1. **General approach** answers the panel’s question directly in the first sentence.
2. **STAR** gives a specific situation, task, action and result. Use `exampleFor` with the general card ID to share the reading. Clearly label proposed scenarios and describe the result you would look for. Never invent a past result.
3. **In Depth** gives the follow-up question and a short lead. Use `guideFor` with the general card ID to open its full study guide and audio. Keep the guide in one place.

See [ICT in use](_data/cards/digital-tools.yml), [its STAR example](_data/cards/digital-tools-star.yml) and [the study card](_data/cards/digital-tools-study.yml). List all three IDs in the priority map and give them distinct cues.

For a five-row comparison inside a General answer, add a `supports` block between paragraphs as in [Inclusive Practice](_data/cards/aen.yml). Give each row a `barrier`, a short `support` and an `example`. Read it aloud as “If [barrier], I use [support]. [example]” and check that each phrase sounds natural. Keep the table, speech, rehearsal and print versions together in that one block.

A numbered reading such as [ETBI Ethos](_data/cards/etbi-ethos.yml) uses `summarySizes` to keep its answer, key points and full notes under one question. Rehearsal and Signposts use the answer.


## Adding a card

Keep one YAML file per chosen question in `_data/cards/`. The filename is its permanent ID. Use a brief cue and put the complete wording in the question. The fields follow the original Interview bank, including `cue`, `question`, `domain`, `answer`, `headings`, `longAnswer` and `sourceHref`. Jekyll builds the question bank from these files. Assign the ID once in `_data/subdomains.yml` to set its domain, topic and priority. The key on the map overrides historical domain names. Use `parent` to place a section under another section’s navigation tab and `navigationLabel` to name that tab. A topic’s `menu` starts a collapsible section and applies until the next section heading. Keep section slugs stable for bookmarks and reference files. Keep the existing slug for inbound links. Use the same ID for the school selection and cross-links in `interview.js`. Write the answer once. The opening paragraph is available on the Phrase Wall. Keep explanatory headings and recall notes on the card for further study.

For each new or revised answer, check its entry in `_data/signposts.yml`. Use the card ID and an ordered list of short, exact phrases copied from the spoken text. Match case and punctuation. Each phrase must fit inside one paragraph and come after the previous phrase. The same selection drives bold text, Signposts, read-aloud and rehearsal. The site skips phrases it cannot find in order. Check that the number displayed in Signposts matches the list after an edit.

For contextual reading, add one record per source to `_data/sources.yml`. Use a null localPath for externally hosted originals. Reference the source ID and zero-based passage indices under the question ID. Each passage uses the physical PDF page and a brief locator phrase. Use the page number in the linked edition. For a school study copy, retain the original in `url`, point `localPath` to the highlighted edition in `reading/` and provide a matching PNG thumbnail. For a school original, use its URL, a first-page preview and the physical PDF page numbers. Keep the edition visible on the shelf.

The **National sources** row under Reference files ranks the six largest groups in `_data/national.yml`. Browse PDFs opens the full index. Count each national PDF edition once under its issuing body, regardless of where it is hosted. Treat NEPS separately and list jointly produced resources once. Use an existing ID in `sources.yml`, a card field or a highlighted reading key before adding a URL. School originals and other web links stay outside the count.

For each school document, add its ID under `policies` in the same index. Link the national publication by ID, use `schoolPage` for the physical PDF page in the school study copy and `at` for the source PDF page. Where the school does not identify a particular publication or edition, use `related: true` so the link is clearly labelled as further reading.

Keep the chronological list of improvement reports in `sse` and use `domainPdfs` to add relevant reading across a domain. A question’s references also feed its domain automatically. Keep inspection findings separate from current school improvement targets.

### Executive summaries and slide decks

Every reading entry has two actions. Use the same ID across the catalogue, `summaries.js` and `reading-slides.js`. For a standalone PDF use the lowercase filename. TY entries use `ty.` and their catalogue ID in `ty-summaries.js`. Reuse one entry for repeated links to the same edition.

* **Executive summary** uses a lead, three concise takeaways with page numbers and an example. Distinguish proposals and historical guidance from current procedures. For a numbered reading such as `etbi-ethos`, the summary uses the card’s answer and key points.
* **Slide deck** uses rows of the form `[page, quotation, heading, studyNote, sourceLabel, sourceURL]`. Only the first two fields are required for an extract. Use the physical PDF page or zero for an unpaged source. Aim for 15–20 useful selections where available. Leave the quotation empty for a paraphrase and provide a heading and study note. Use a separate label and URL if a passage comes from a related source.
* **Inspection reports** use the selected finding in `inspection.js`, the corresponding classroom question and teaching idea in `inspection-ideas.js`, and the lowercase report filename for slide selections.

Direct links such as `?slides=cbs-wse#/planning/planning-learning` and `?summary=toolkit#/ethos/secure` open the reader. Test source links, document selection and keyboard navigation. Run `python3 _checks/summaries.py` with PyYAML, Node and pdfinfo to check coverage and local page ranges.

## Adding a teaching post

Each entry in `_data/posts.yml` takes a `title`, a quoted ISO `advertised` date, and optional `preparation` and `asked` lists. Reference existing card IDs. An item in `asked` can also give an `id` and the panel’s `wording`. Posts appear below the school preparation panel, newest advertised first, and questions asked retain their interview order.

## Domain resources

- **Curriculum and Examinations** reads the selected courses from the Learning Outcomes catalogue. Manage the courses there. The direct link remains available when the catalogue cannot be loaded.
- **Maths and Science** at `#/planning/cbas` uses `_data/jc_assessment.yml` for the specifications, CBA page references, teaching examples and planning supports. Check PDF page numbers against the published guidelines when changing editions. Update the cohort rules, annual dates and Senior Cycle links in `_includes/jc-assessment.html`. Examples illustrate evidence and the linked NCCA tables provide the official criteria.
- **Posts** and **Jobs** link to **Applications and Interviews**. **Professional Development** includes reflection and CPD. It uses the same highlighted documents and saved notes as the question pages. Edit the shared reading notes in `_includes/cpd-notes.html`.
- **Phrase Wall** brings together the current card’s phrases, the prompts in `_data/word_walls.yml`, shared phrases tagged by domain in `_includes/practice-phrases.html` and the other cards in that domain. A shared phrase can use several space-separated route names in `data-domains`. The original Phrase Wall page uses the same list.
- **Definitions** come from `_includes/definitions.html`, the CPD notes and each card’s `glossary` entries. Select a dotted term to see its meaning. Escape returns to the answer.

## In Depth

Keep the spoken answer on the original card. In `_data/deep_dives.yml`, add a list under `questions` using the same permanent ID. Use plain paragraphs and `heading` entries. Reuse an `example` by its key in the examples collection when it illustrates several questions. Give each question its own lead and follow-up. The player reads the displayed question and guide in order. Separate reference material stays in the expandable study notes. Distinguish an illustrative scenario from something that actually happened and keep students anonymous.

The guide and its audio open with a passage from the current answer. Set `guideParagraph` on the card to choose a different paragraph, counting from zero. The normal curve and adjustable interval are illustrative. Use published norms and the actual report for individual scores.
