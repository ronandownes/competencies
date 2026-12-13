"use strict";

const resources = (() => {
  const subjects = document.getElementById("subjects-panel");
  const links = subjects.querySelector("nav");
  const catalogue = new URL(subjects.querySelector("a").href);
  let loading = false;

  // The TY catalogue derives these page links from the one annotated PDF.
  const portfolio = document.querySelector("#ty-reading .ty-portfolio");
  let fetchingPortfolio = false;
  async function loadPortfolio() {
    const pages = portfolio.querySelector(".ty-pages");
    if (fetchingPortfolio || pages.childElementCount) return;
    fetchingPortfolio = true;
    try {
      const response = await fetch("/ty/documents/manifest.json", {cache: "no-cache"});
      if (!response.ok) return;
      const item = (await response.json()).portfolio;
      if (!item?.highlights) return;
      const {start, version, quick} = item.highlights;
      const url = new URL("/ty/" + item.path, location.href);
      url.searchParams.set("v", version);
      url.hash = "page=" + start;
      const first = portfolio.querySelector(".ty-start");
      first.href = portfolio.querySelector(".ty-cover").href = url.href;
      first.textContent = item.title + " · " + version;
      for (const [page, prompt] of Object.entries(quick)) {
        const link = document.createElement("a");
        url.hash = "page=" + page;
        link.href = url.href;
        link.target = "_blank";
        link.rel = "noopener";
        const number = document.createElement("span");
        number.textContent = "PDF p. " + page;
        link.append(number, prompt);
        pages.append(link);
      }
    } catch { /* The cover and title work even if the manifest is unavailable. */ }
    finally { fetchingPortfolio = false; }
  }

  function markSubject() {
    let active;
    try { active = sessionStorage.getItem("wc.subject"); } catch {}
    for (const link of links.querySelectorAll("a[data-key]")) {
      if (link.dataset.key === active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  }

  async function loadSubjects() {
    if (loading || links.childElementCount) return;
    loading = true;
    try {
      // The Learning Outcomes catalogue owns the subjects, groupings and labels.
      const response = await fetch(catalogue.pathname, {cache: "no-cache"});
      if (!response.ok) return;
      const doc = new DOMParser().parseFromString(await response.text(), "text/html");
      const groups = new Map();
      for (const entry of doc.querySelectorAll("#courses [data-key][data-menu]")) {
        const {key, menu, quick, label} = entry.dataset;
        if (!groups.has(menu)) {
          const group = document.createElement("div");
          const heading = document.createElement("h3");
          heading.textContent = menu;
          group.append(heading);
          groups.set(menu, group);
        }
        const link = document.createElement("a");
        const url = new URL(catalogue);
        url.searchParams.set("subject", key);
        link.href = url.href;
        link.dataset.key = key;
        link.textContent = quick || label;
        link.title = label || quick;
        groups.get(menu).append(link);
      }
      links.replaceChildren(...groups.values());
      markSubject();
      if (document.activeElement === document.getElementById("ty-title")) {
        document.getElementById("ty-reading").scrollIntoView({block:"start"});
      }
    } catch { /* The direct learning outcomes link is always available. */ }
    finally { loading = false; }
  }

  window.addEventListener("pageshow", markSubject);
  subjects.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    try {
      sessionStorage.setItem("wc.competencies.route", location.hash);
      if (link.dataset.key) sessionStorage.setItem("wc.subject", link.dataset.key);
    } catch {}
  });

  // Preserve the words in the answer and offer definitions in place, including in full screen.
  const keyOf = value => value.trim().toLocaleLowerCase("en-IE");
  const meanings = new Map();
  function addTerm(term, meaning) {
    if (term && typeof meaning === "string" && !meanings.has(keyOf(term))) {
      meanings.set(keyOf(term), {term, meaning});
    }
  }
  for (const dt of document.getElementById("term-bank").content.querySelectorAll("dt")) {
    addTerm(dt.textContent, dt.nextElementSibling.textContent);
  }
  for (const dt of document.querySelectorAll("#cpd-notes dt")) {
    if (dt.textContent !== "SSE and TPL") addTerm(dt.textContent, dt.nextElementSibling.textContent);
  }
  for (const question of questions) {
    for (const [term, meaning] of Object.entries(question.glossary || {})) addTerm(term, meaning);
  }
  const names = [...meanings.keys()].sort((a,b) => b.length - a.length);
  const escaped = names.map(name => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp("(?<![\\p{L}\\p{N}])(" + escaped.join("|") + ")(?![\\p{L}\\p{N}])", "giu");
  const termView = document.getElementById("term-view");
  const meaning = termView.querySelector("#term-meaning");
  const hear = termView.querySelector(".hear-term");
  const synth = window.speechSynthesis;
  let readingTerm = false;

  function localVoice() {
    const voices = synth?.getVoices().filter(v => v.localService && /^en(?:[-_]|$)/i.test(v.lang)) || [];
    return voices.find(v => v.lang === "en-IE") || voices[0];
  }
  synth?.addEventListener("voiceschanged", () => { hear.hidden = !localVoice(); });
  hear.onclick = () => {
    const voice = localVoice();
    if (!voice) return;
    pauseListening();
    synth.cancel();
    const speech = new SpeechSynthesisUtterance(meaning.textContent);
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.rate = .88 * playbackSpeed;
    readingTerm = true;
    speech.onend = speech.onerror = () => { readingTerm = false; };
    synth.speak(speech);
  };
  termView.onclose = () => { if (readingTerm) synth.cancel(); };
  termView.querySelector("[autofocus]").onclick = () => termView.close();
  function termButton(text, question) {
    const entry = meanings.get(keyOf(text));
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-label", text + " · Show definition");
    button.onclick = () => {
      termView.querySelector("h2").textContent = entry.term;
      meaning.textContent = question?.glossary?.[entry.term] || entry.meaning;
      hear.hidden = !localVoice();
      termView.showModal();
    };
    return button;
  }
  function linkTerms(container, question) {
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement.closest("a, button, summary, label, input, select, textarea, svg, code, .phrase-wall, .sheet-kicker, .sheet-title, .sources, [contenteditable]")) nodes.push(node);
    }
    for (const node of nodes) {
      const text = node.nodeValue;
      let start = 0;
      const fragment = document.createDocumentFragment();
      for (const match of text.matchAll(pattern)) {
        const term = meanings.get(keyOf(match[0])).term;
        // The safeguarding definition of baseline does not apply to assessment data.
        if (term === "Baseline" && !question?.glossary?.Baseline) continue;
        // Don't mark ordinary words that happen to spell an abbreviation.
        if (/^[A-Z]+$/.test(term) && term !== match[0]) continue;
        const button = termButton(match[0], question);
        button.className = "inline-term";
        fragment.append(text.slice(start, match.index), button);
        start = match.index + match[0].length;
      }
      if (start) {
        fragment.append(text.slice(start));
        node.replaceWith(fragment);
      }
    }
  }

  linkTerms(document.getElementById("cpd-notes"));
  const wall = document.getElementById("domain-phrases");
  const details = wall.querySelector("details");
  const list = wall.querySelector(".phrase-list");
  const bank = document.getElementById("phrase-bank").content;
  const slide = document.getElementById("practice-slide");
  const slideText = document.getElementById("slide-text");
  const [previous, next] = slide.querySelectorAll(".slide-controls button");
  const supportPhrase = bank.querySelector("#support li button").textContent;
  let phrases = [], current = 0, lastTopic, lastQuestion;

  function display(index) {
    if (!phrases.length) return;
    current = (index + phrases.length) % phrases.length;
    slideText.textContent = phrases[current];
    linkTerms(slideText, lastQuestion);
    slideText.scrollTop = 0;
    slide.querySelector(".slide-controls span").textContent = (current + 1) + " / " + phrases.length;
    if (!slide.open) slide.showModal();
  }
  slide.querySelector("[autofocus]").onclick = () => slide.close();
  previous.onclick = () => display(current - 1);
  next.onclick = () => display(current + 1);
  slide.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const forward = ["PageDown","ArrowRight","ArrowDown"].includes(event.key);
    const backward = ["PageUp","ArrowLeft","ArrowUp"].includes(event.key);
    if (forward || backward) {
      event.preventDefault();
      display(current + (forward ? 1 : -1));
    }
  });
  for (const dialog of [slide, termView]) {
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }
  wall.querySelector(".start-phrases").onclick = () => display(0);
  document.getElementById("practise-support").onclick = () => display(Math.max(0, phrases.indexOf(supportPhrase)));

  function show(topic, label, question) {
    subjects.hidden = topic !== "planning";
    if (!subjects.hidden) { loadSubjects(); markSubject(); loadPortfolio(); }
    if (topic === lastTopic && question === lastQuestion) return;
    if (topic !== lastTopic) details.open = false;
    if (slide.open) slide.close();
    lastTopic = topic;
    lastQuestion = question;
    list.replaceChildren();
    wall.hidden = !topic;
    if (!topic) return;
    const selected = new Map();
    function add(phrase) {
      if (typeof phrase !== "string" || !phrase.trim()) return;
      const key = keyOf(phrase).replace(/[.?!]$/, "");
      if (!selected.has(key)) selected.set(key, phrase.trim());
    }
    // Start with the open card, then the domain's shared phrases and other cards.
    function fromCard(card) {
      if (Array.isArray(card?.phraseWall)) card.phraseWall.forEach(add);
    }
    fromCard(question);
    if (topic === "inclusion") add(supportPhrase);
    Object.values(domainWordWalls[topic] || {}).forEach(add);
    for (const card of bank.querySelectorAll("li[data-domains]")) {
      if (card.dataset.domains.split(" ").includes(topic)) add(card.textContent);
    }
    for (const card of questions) {
      if (card.domain && domainSlug(card.domain) === topic) fromCard(card);
    }
    phrases = [...selected.values()];
    wall.hidden = !phrases.length;
    wall.querySelector("summary span").textContent = label + " · " + phrases.length;
    slide.querySelector(".slide-heading span").textContent = label + " · Phrase Wall";
    phrases.forEach((text, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = text;
      button.setAttribute("aria-haspopup", "dialog");
      button.onclick = () => display(index);
      list.append(button);
    });
  }

  function explainWallTerm(prompt, term, phrase) {
    const entry = meanings.get(keyOf(term));
    if (!entry || phrase.startsWith(entry.meaning)) return;
    const hint = document.createElement("span");
    hint.className = "term-hint";
    hint.textContent = entry.meaning;
    prompt.prepend(hint);
  }

  return {show, linkTerms, termButton, explainWallTerm};
})();
