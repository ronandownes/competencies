"use strict";

const area = document.getElementById("question-area");
const search = document.getElementById("practice-search");
const alphabet = document.getElementById("alphabet");
const domains = document.getElementById("domain-picker");
const postsPanel = document.getElementById("posts-panel");
const applicationsPanel = document.createElement("section");
applicationsPanel.id = "applications-panel";
applicationsPanel.setAttribute("aria-label", "Jobs");
applicationsPanel.className = "application-documents";
applicationsPanel.hidden = true;
applicationsPanel.innerHTML = `<h2 class="domain-heading">Jobs</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:.8rem">
  <article class="card"><div class="answer" style="padding:1rem"><h2><a href="./science-maths-cv.html">Science and Maths CV</a></h2><p>Teaching experience, subjects and qualifications.</p></div></article>
  <article class="card"><div class="answer" style="padding:1rem"><h2><a href="./science-maths-cover-letter.html">Science and Maths Cover Letter</a></h2><p>A letter tailored to a Science and Maths teaching post.</p></div></article>
  <article class="card"><div class="answer" style="padding:1rem"><h2><a href="./science-maths-cv.html#qualifications">Qualifications and Registration</a></h2><p>What each qualification brings to teaching and what Teaching Council registration confirms.</p></div></article>
</div>`;
postsPanel.after(applicationsPanel);
const toolsMenu = document.getElementById("lookup-tools");
const sort = document.getElementById("sort-cues");
// Show frequently used settings directly on wide screens; retain the compact More menu on smaller screens.
const wideSettings=window.matchMedia("(min-width: 1200px)");
const visibleSettings=document.getElementById("visible-settings");
const settingsLabels=[document.getElementById("sort-label"),document.getElementById("default-mode-label")];
function arrangeHeaderSettings(){
  const showDirect=wideSettings.matches;
  const destination=showDirect?visibleSettings:toolsMenu.querySelector(".lookup-menu");
  for(const label of settingsLabels)destination.append(label);
  visibleSettings.hidden=!showDirect;
  toolsMenu.hidden=showDirect;
  toolsMenu.open=false;
}
if(wideSettings.addEventListener)wideSettings.addEventListener("change",arrangeHeaderSettings);
else wideSettings.addListener(arrangeHeaderSettings);
arrangeHeaderSettings();

const domainNames = new Map([
  ["Teaching and Learning", "Teaching and Learning"],
  ["Inclusion and Student Support", "Inclusive Education and Additional Educational Needs"],
  ["Assessment, Reporting and Feedback", "Assessment, Reporting and Feedback"],
  ["Classroom Management and Relationships", "Classroom Management and Relationships"],
  ["Community and Wider School Contribution", "Whole-School Contribution and Leadership"],
  ["Curriculum and Planning", "Curriculum Development and Planning"],
  ["Ethos and School Community", "School Ethos, Culture and Values"],
  ["Professional Responsibilities and Reflective Practice", "Professional Experience and Reflective Practice"],
  ["Safeguarding and Child Protection", "Safeguarding, Anti-Bullying and Data Protection"],
  ["Applications", "Jobs"],
]);

// Compact question-card labels; retain full names for headings and breadcrumbs.
const domainShortNames = new Map([
  ["Teaching and Learning", "TL"],
  ["Inclusion and Student Support", "INC"],
  ["Assessment, Reporting and Feedback", "ASS"],
  ["Classroom Management and Relationships", "CM"],
  ["Community and Wider School Contribution", "WS"],
  ["Curriculum and Planning", "CP"],
  ["Ethos and School Community", "ECV"],
  ["Professional Responsibilities and Reflective Practice", "PERP"],
  ["Safeguarding and Child Protection", "SG"],
  ["Applications", "Jobs"],
]);

// Navigation labels are independent of the question-card abbreviations.
const domainNavNames = new Map([
  ["Teaching and Learning", "Teaching"],
  ["Inclusion and Student Support", "Inclusion"],
  ["Assessment, Reporting and Feedback", "Assessment"],
  ["Classroom Management and Relationships", "Classroom"],
  ["Community and Wider School Contribution", "Whole School"],
  ["Curriculum and Planning", "Curriculum"],
  ["Ethos and School Community", "Ethos"],
  ["Professional Responsibilities and Reflective Practice", "Reflection"],
  ["Safeguarding and Child Protection", "Safeguarding"],
  ["Applications", "Jobs"],
]);

// Stable route identifiers: keep existing bookmarks and question links working
// independently of the visible domain names.
const domainSlugs = new Map([
  ["Teaching and Learning", "teaching"],
  ["Inclusion and Student Support", "inclusion"],
  ["Assessment, Reporting and Feedback", "assessment"],
  ["Classroom Management and Relationships", "classroom"],
  ["Community and Wider School Contribution", "contribution"],
  ["Curriculum and Planning", "planning"],
  ["Ethos and School Community", "ethos"],
  ["Professional Responsibilities and Reflective Practice", "experience"],
  ["Applications", "applications"],
  ["Safeguarding and Child Protection", "safeguarding"],
]);

const cueKey = text => text.trim().normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("en-IE");
const entries = questions.map(question => ({
  question, key: cueKey(question.cue), card: makeQuestionCard(question)
})).sort((a, b) => a.key.localeCompare(b.key, "en-IE") || a.question.question.localeCompare(b.question.question, "en-IE"));
const domainGroups = new Map();
let view = "cues";
let selectedDomain = "";
let selectedTopic = "";
const autismTopic = "autism";
const inclusionDomain = "Inclusion and Student Support";

let readingRoute = false;
const domainSlug = domain => domainSlugs.get(domain) || cueKey(domainNames.get(domain) || domain).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function syncRoute(question, domain) {
  if (readingRoute) return;
  const topic = domain === inclusionDomain && (question?.topic === autismTopic || (!question && selectedTopic === autismTopic)) ? [autismTopic] : [];
  const parts = question?.id
    ? [domain ? domainSlug(domain) : "cues", ...topic, question.id]
    : domain ? [domainSlug(domain), ...topic] : view === "domains" ? [] : [view];
  const hash = parts.length ? "#/" + parts.map(encodeURIComponent).join("/") : "";
  if (location.hash !== hash) history.replaceState(history.state, "", location.pathname + location.search + hash);
}

function collapseCard() {
  area.querySelector('.question-toggle[aria-expanded="true"]')?.click();
}

function focusCard(card) {
  const toggle = card.querySelector(".question-toggle");
  toggle.focus({preventScroll: true});
  if (openCardPosition?.card === card) showCueList(openCardPosition.heading);
  else card.scrollIntoView({block: "nearest"});
}

let openCardPosition = null;
function restoreCardPosition() {
  if (!openCardPosition) return;
  const {card, marker} = openCardPosition;
  const focused = card.contains(document.activeElement) ? document.activeElement : null;
  if (marker.parentNode === area) marker.replaceWith(card);
  focused?.focus({preventScroll: true});
  openCardPosition = null;
}
function showCueList(heading) {
  heading.style.scrollMarginTop = "var(--lookup-offset, 0px)";
  heading.scrollIntoView({block: "start"});
}
function putOpenCardBelowCues(entry) {
  if (openCardPosition && openCardPosition.card !== entry?.card) restoreCardPosition();
  if (!entry || view !== "domains" || openCardPosition) return;
  const {card, question} = entry;
  const heading = domainGroups.get(question.domain);
  if (!heading) return;
  let last = heading;
  while (last.nextElementSibling?.classList.contains("card")) last = last.nextElementSibling;
  const marker = document.createComment("open card original position");
  const focused = card.contains(document.activeElement) ? document.activeElement : null;
  card.before(marker);
  if (last !== card) last.after(card);
  openCardPosition = {card, marker, heading};
  focused?.focus({preventScroll: true});
  if (focused && !readingRoute) showCueList(heading);
}

function updateLocationTrail() {
  const trail = document.getElementById("location-trail");
  const entry = entries.find(({card}) => !card.hidden && card.querySelector('.question-toggle[aria-expanded="true"]'));
  putOpenCardBelowCues(entry);
  const question = view === "posts" ? null : entry?.question;
  const domain = question?.domain || (view === "domains" ? selectedDomain : "");
  const sectionName = domainNames.get(domain) || domain || (view === "posts" ? "Posts" : view === "cues" ? "Cues" : "Domains");
  const cardName = question?.cardTitle || question?.cue;
  const inAutism = domain === inclusionDomain && (question?.topic === autismTopic || (!question && selectedTopic === autismTopic));
  const text = (value, className = "") => {
    const span = document.createElement("span");
    span.textContent = value;
    span.className = className;
    return span;
  };
  const divider = () => {
    const span = text("›", "location-divider");
    span.setAttribute("aria-hidden", "true");
    return span;
  };
  let section = text(sectionName);
  if (domain && (cardName || inAutism)) {
    section = document.createElement("button");
    section.type = "button";
    section.textContent = sectionName;
    section.title = "Return to the " + sectionName + " questions";
    section.addEventListener("click", () => {
      if (view !== "domains") selectView("domains");
      showDomain(domain);
      trail.lastElementChild?.focus({preventScroll:true});
    });
  } else {
    section.setAttribute("aria-current", "location");
    section.tabIndex = -1;
  }
  trail.replaceChildren(text("Competencies"), divider(), section);
  if (inAutism) {
    const topic = cardName ? document.createElement("button") : text("Autism", "location-current");
    if (cardName) {
      topic.type = "button";
      topic.textContent = "Autism";
      topic.addEventListener("click", () => { if (view !== "domains") selectView("domains"); showDomain(inclusionDomain, autismTopic); });
    } else topic.setAttribute("aria-current", "location");
    trail.append(divider(), topic);
  }
  if (cardName) {
    const card = text(cardName, "location-current");
    card.setAttribute("aria-current", "location");
    trail.append(divider(), card);
  }
  document.title = (cardName ? cardName + " · " : "") + (domain ? sectionName + " · " : "") + "Competencies · Well Connected";
  syncRoute(question, domain);
}

function filterCues() {
  const waitingForDomain = view === "domains" && !selectedDomain;
  const showingApplications = view === "domains" && selectedDomain === "Applications";
  applicationsPanel.hidden = !showingApplications;
  area.hidden = view === "posts" || showingApplications;
  search.hidden = document.getElementById("search-label").hidden = view === "posts" || waitingForDomain || showingApplications;
  const prefix = cueKey(search.value);
  const showingAutism = view === "domains" && selectedDomain === inclusionDomain && selectedTopic === autismTopic;
  const topicButton = document.getElementById("autism-topic-button");
  if (topicButton) topicButton.hidden = showingAutism;
  const topicTitle = document.getElementById("autism-topic-title");
  if (topicTitle) topicTitle.hidden = !showingAutism;
  let count = 0;
  const visibleDomains = new Set();
  for (const {key, question, card} of entries) {
    const topicMatch = view !== "domains" || selectedDomain !== inclusionDomain || (showingAutism ? question.topic === autismTopic : question.topic !== autismTopic);
    const show = !waitingForDomain && !showingApplications && key.startsWith(prefix) && (view !== "domains" || question.domain === selectedDomain) && topicMatch;
    if (!show && !card.hidden) card.querySelector('.question-toggle[aria-expanded="true"]')?.click();
    card.hidden = !show;
    if (show) {
      count++;
      visibleDomains.add(question.domain);
    }
  }
  for (const [domain, heading] of domainGroups) heading.hidden = !visibleDomains.has(domain) && !(view === "domains" && selectedDomain === inclusionDomain && domain === inclusionDomain);
  document.getElementById("no-matches").hidden = view === "posts" || waitingForDomain || showingApplications || count > 0;
  document.getElementById("empty-label").textContent = prefix ? "No matching cues." : "No cues in this selection yet.";
  if (view !== "posts") document.getElementById("result-count").textContent = showingApplications ? "2 documents" : waitingForDomain ? "" : count + (count === 1 ? " cue" : " cues");
  updateLocationTrail();
}

function arrangeCards() {
  restoreCardPosition();
  for (const heading of domainGroups.values()) heading.remove();
  domainGroups.clear();
  if (view === "domains") {
    for (const [domain, label] of domainNames) {
      const members = entries.filter(entry => entry.question.domain === domain);
      if (members.some(({question})=>Number.isFinite(question.practice_order))) {
        const order=({question})=>Number.isFinite(question.practice_order)?question.practice_order:Infinity;
        members.sort((a,b)=>order(a)-order(b)||a.key.localeCompare(b.key,"en-IE"));
      }
      if (!members.length) continue;
      const heading = document.createElement("h2");
      heading.className = "domain-heading";
      const backToDomain = document.createElement("button");
      backToDomain.type = "button";
      backToDomain.className = "domain-heading-button";
      backToDomain.textContent = label;
      backToDomain.title = "Return to the " + label + " questions";
      backToDomain.addEventListener("click", () => showDomain(domain));
      heading.append(backToDomain);
      if (domain === inclusionDomain) {
        const topic = document.createElement("button");
        topic.id = "autism-topic-button";
        topic.type = "button";
        topic.textContent = "Autism · " + members.filter(({question}) => question.topic === autismTopic).length + " questions";
        topic.style.cssText = "display:block;margin:.5rem 0;padding:.6rem .9rem;border:1px solid var(--line);border-radius:7px;background:white;color:var(--blue);font:inherit;cursor:pointer";
        topic.addEventListener("click", () => showDomain(inclusionDomain, autismTopic));
        const title = document.createElement("span");
        title.id = "autism-topic-title";
        title.textContent = "Autism";
        title.style.cssText = "display:block;font-size:.95rem;margin:.5rem 0";
        title.hidden = true;
        heading.append(topic, title);
      }
      if (domain === "Assessment, Reporting and Feedback") {
        const library = document.createElement("a");
        library.href = "./assessment-resources.html";
        library.textContent = "Official documents & resources";
        library.style.cssText = "display:block;font-size:.8rem;margin:.5rem 0;text-decoration:underline";
        heading.append(library);
      }
      domainGroups.set(domain, heading);
      area.append(heading, ...members.map(entry => entry.card));
    }
  } else {
    const added = question => Date.parse(question.created_at || question.created || "") || 0;
    const ordered = sort.value === "recent"
      ? [...entries].sort((a, b) => added(b.question) - added(a.question))
      : entries;
    area.append(...ordered.map(entry => entry.card));
  }
  filterCues();
}

function setDomain(name, topic = "") {
  selectedDomain = name;
  selectedTopic = name === inclusionDomain && topic === autismTopic ? autismTopic : "";
  for (const button of domains.children) button.setAttribute("aria-current", String(button.dataset.domain === name));
}

function showDomain(domain, topic = "") {
  collapseCard();
  setDomain(domain, topic);
  search.value = "";
  applySearch();
}

function selectView(next) {
  collapseCard();
  view = next;
  search.value = "";
  setDomain("");
  alphabet.querySelector("[aria-current]")?.removeAttribute("aria-current");
  for (const button of document.getElementById("views").children) {
    button.setAttribute("aria-pressed", String(button.dataset.view === next));
  }
  alphabet.hidden = next !== "cues";
  domains.hidden = next !== "domains";
  document.getElementById("sort-label").hidden = next !== "cues";
  area.hidden = search.hidden = document.getElementById("search-label").hidden = next === "posts";
  postsPanel.hidden = next !== "posts";
  applicationsPanel.hidden = true;
  toolsMenu.open = false;
  if (next === "posts") {
    document.getElementById("no-matches").hidden = true;
    const count = postData.length;
    document.getElementById("result-count").textContent = count + (count === 1 ? " post" : " posts");
    updateLocationTrail();
  } else {
    arrangeCards();
  }
  window.scrollTo(0, 0);
}

function applySearch() {
  toolsMenu.open = false;
  alphabet.querySelector("[aria-current]")?.removeAttribute("aria-current");
  filterCues();
  window.scrollTo(0, 0);
}

function openLinkedQuestion() {
  const hash = location.hash;
  const path = hash.startsWith("#/") ? hash.slice(2).split("/").filter(Boolean) : [];
  let section = "", id = "", topic = "";
  try {
    section = decodeURIComponent(path[0] || "");
    if (section === "practice") section = "experience";
    topic = section === "inclusion" && path[1] === autismTopic ? autismTopic : "";
    id = decodeURIComponent(path.length ? path[topic ? 2 : 1] || "" : hash.slice(1));
  } catch {
    return;
  }
  const entry = entries.find(item => item.question.id === id);
  const domain = entry?.question.domain || [...domainNames.keys()].find(name => domainSlug(name) === section);
  if (!entry && !domain && hash && section !== "cues" && section !== "posts") return;
  readingRoute = true;
  try {
    selectView(domain ? "domains" : ["cues", "posts"].includes(section) ? section : "domains");
    if (domain) showDomain(domain, entry?.question.topic === autismTopic || topic === autismTopic ? autismTopic : "");
    if (entry) {
      entry.card.querySelector(".question-toggle").click();
      focusCard(entry.card);
    }
  } finally {
    readingRoute = false;
  }
  updateLocationTrail();
}

function appendPostQuestions(group, title, references) {
  if (!references?.length) return;
  const heading = document.createElement("h3");
  heading.textContent = title;
  const list = document.createElement("ol");
  for (const reference of references) {
    const id = typeof reference === "string" ? reference : reference.id;
    const question = questionById.get(id);
    const wording = reference.wording || question?.question;
    if (!wording) continue;
    const item = document.createElement("li");
    if (question) {
      const link = document.createElement("a");
      link.href = "#" + id;
      link.textContent = wording;
      item.append(link);
    } else {
      item.textContent = wording;
    }
    list.append(item);
  }
  if (list.childElementCount) group.append(heading, list);
}

function appendPostChecklists(group, post) {
  for (const section of post.checklists || []) {
    const heading = document.createElement("h3");
    heading.textContent = section.title;
    const list = document.createElement("div");
    for (const [index, wording] of section.items.entries()) {
      const row = document.createElement("label");
      row.style.cssText = "display:flex;align-items:flex-start;gap:.6rem;margin:.5rem 0";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.style.cssText = "flex:none;margin-top:.25em";
      const key = "competencies-post-check-v1:" + post.title + ":" + section.id + ":" + index;
      try { checkbox.checked = localStorage.getItem(key) === "1"; } catch {}
      checkbox.addEventListener("change", () => { try { localStorage.setItem(key, checkbox.checked ? "1" : "0"); } catch {} });
      const text = document.createElement("span");
      text.textContent = wording;
      row.append(checkbox, text);
      list.append(row);
    }
    group.append(heading, list);
  }
}

function renderPosts() {
  if (!postData.length) {
    const empty = document.createElement("p");
    empty.className = "empty-posts";
    empty.textContent = "No teaching posts added yet.";
    postsPanel.append(empty);
    return;
  }
  const dates = new Intl.DateTimeFormat("en-IE", {dateStyle: "long", timeZone: "UTC"});
  const ordered = [...postData].sort((a, b) => (b.advertised || "").localeCompare(a.advertised || ""));
  for (const post of ordered) {
    const group = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = post.title;
    if (post.advertised) {
      const date = document.createElement("time");
      date.dateTime = post.advertised;
      date.textContent = dates.format(new Date(post.advertised));
      summary.append(" · ", date);
    }
    group.append(summary);
    if (Array.isArray(post.specification) && post.specification.length) {
      const heading = document.createElement("h3");
      heading.textContent = "Job specification";
      const list = document.createElement("dl");
      for (const {label, detail} of post.specification) {
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = detail;
        list.append(term, description);
      }
      group.append(heading, list);
    }
    appendPostChecklists(group, post);
    appendPostQuestions(group, "Preparation", post.preparation);
    appendPostQuestions(group, "Questions asked", post.asked);
    postsPanel.append(group);
  }
}

for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
  const first = entries.find(entry => entry.key.startsWith(letter.toLowerCase()));
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = letter;
  button.disabled = !first;
  button.setAttribute("aria-label", "Show cues starting with " + letter);
  button.addEventListener("click", () => {
    search.value = letter;
    applySearch();
    collapseCard();
    button.setAttribute("aria-current", "location");
    focusCard(first.card);
  });
  alphabet.append(button);
}

for (const question of questions) {
  if (question.domain && !domainNames.has(question.domain)) domainNames.set(question.domain, question.domain);
}
for (const [domain, label] of domainNames) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "domain";
  button.textContent = domainNavNames.get(domain) || label;
  button.title = label;
  button.setAttribute("aria-label", label);
  button.dataset.domain = domain;
  button.addEventListener("click", () => showDomain(domain));
  domains.append(button);
}
for (const button of document.getElementById("views").children) {
  button.addEventListener("click", () => selectView(button.dataset.view));
}
sort.addEventListener("change", arrangeCards);
search.addEventListener("input", applySearch);
document.getElementById("clear-search").addEventListener("click", () => {
  search.value = "";
  applySearch();
  search.focus();
});
search.addEventListener("keydown", event => {
  if (event.isComposing) return;
  if (event.key === "Escape") {
    search.value = "";
    applySearch();
  } else if (event.key === "ArrowDown" || event.key === "Enter") {
    const first = area.querySelector(".card:not([hidden])");
    if (!first) return;
    event.preventDefault();
    const toggle = first.querySelector(".question-toggle");
    if (event.key === "Enter" && toggle.getAttribute("aria-expanded") !== "true") toggle.click();
    focusCard(first);
  }
});
document.addEventListener("keydown", event => {
  if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.key === "Escape" && toolsMenu.open) {
    toolsMenu.open = false;
    toolsMenu.querySelector("summary").focus();
    return;
  }
  if (search.hidden || questionScreen || event.target.closest('input,textarea,select,dialog,[contenteditable="true"]')) return;
  if (event.key === "/" || /^\p{L}$/u.test(event.key)) {
    event.preventDefault();
    search.focus({preventScroll: true});
    search.value = event.key === "/" ? "" : event.key;
    applySearch();
  }
});
document.addEventListener("click", event => {
  if (!toolsMenu.contains(event.target)) toolsMenu.open = false;
});

const header = document.getElementById("lookup-bar");
new ResizeObserver(() => {
  document.documentElement.style.setProperty("--lookup-offset", (header.offsetHeight + 6) + "px");
}).observe(header);
bindAudioControls(document.getElementById("audio-dock"));
renderPosts();
for (const {card} of entries) card.querySelector(".question-toggle").addEventListener("click", updateLocationTrail);
openLinkedQuestion();
window.addEventListener("hashchange", openLinkedQuestion);
window.addEventListener("pagehide", () => {
  if (activePlayback) savePausedAudio(playbackPoint(activePlayback));
});
syncAudioControls();
loadStoredTakes().catch(() => {});
