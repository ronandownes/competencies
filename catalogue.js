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
const cpdPanel = document.getElementById("cpd-panel");
const contentPanels = new Map([
  ["Applications", applicationsPanel], ["Posts", postsPanel], ["CPD", cpdPanel]
]);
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
  ["Inclusion and Student Support", "Support"],
  ["Autism", "Autism"],
  ["Assessment, Reporting and Feedback", "Assessment, Reporting and Feedback"],
  ["Digital Learning Technologies and AI", "Digital Learning Technologies and AI"],
  ["Classroom Management and Relationships", "Classroom Management and Relationships"],
  ["Community and Wider School Contribution", "Whole-School Contribution and Leadership"],
  ["Curriculum and Planning", "Curriculum and Planning"],
  ["Inspection", "Inspection"],
  ["Ethos and School Community", "School Ethos, Culture and Values"],
  ["Professional Responsibilities and Reflective Practice", "Professional Experience and Reflective Practice"],
  ["Safeguarding and Child Protection", "Safeguarding, Anti-Bullying and Data Protection"],
  ["Applications", "Jobs"],
  ["Posts", "Posts"],
  ["CPD", "Continuing professional development"],
]);

// Compact question-card labels; retain full names for headings and breadcrumbs.
const domainShortNames = new Map([
  ["Teaching and Learning", "TL"],
  ["Inclusion and Student Support", "SUP"],
  ["Autism", "AUT"],
  ["Assessment, Reporting and Feedback", "ASS"],
  ["Digital Learning Technologies and AI", "Digital"],
  ["Classroom Management and Relationships", "CM"],
  ["Community and Wider School Contribution", "WS"],
  ["Curriculum and Planning", "CP"],
  ["Inspection", "INSP"],
  ["Ethos and School Community", "ECV"],
  ["Professional Responsibilities and Reflective Practice", "PERP"],
  ["Safeguarding and Child Protection", "SG"],
  ["Applications", "Jobs"],
]);

// Navigation labels are independent of the question-card abbreviations.
const domainNavNames = new Map([
  ["Teaching and Learning", "Teaching"],
  ["Inclusion and Student Support", "Support"],
  ["Autism", "Autism"],
  ["Assessment, Reporting and Feedback", "Assessment"],
  ["Digital Learning Technologies and AI", "Digital"],
  ["Classroom Management and Relationships", "Classroom"],
  ["Community and Wider School Contribution", "Whole School"],
  ["Curriculum and Planning", "Curriculum and Planning"],
  ["Inspection", "Inspection"],
  ["Ethos and School Community", "Ethos"],
  ["Professional Responsibilities and Reflective Practice", "Reflection"],
  ["Safeguarding and Child Protection", "Safeguarding"],
  ["Applications", "Jobs"],
  ["CPD", "CPD"],
]);

// Stable route identifiers: keep existing bookmarks and question links working
// independently of the visible domain names.
const domainSlugs = new Map([
  ["Teaching and Learning", "teaching"],
  ["Inclusion and Student Support", "inclusion"],
  ["Autism", "autism"],
  ["Assessment, Reporting and Feedback", "assessment"],
  ["Digital Learning Technologies and AI", "digital"],
  ["Classroom Management and Relationships", "classroom"],
  ["Community and Wider School Contribution", "contribution"],
  ["Curriculum and Planning", "planning"],
  ["Inspection", "inspection"],
  ["Ethos and School Community", "ethos"],
  ["Professional Responsibilities and Reflective Practice", "experience"],
  ["Applications", "applications"],
  ["Posts", "posts"],
  ["CPD", "cpd"],
  ["Safeguarding and Child Protection", "safeguarding"],
]);

const cueKey = text => text.trim().normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("en-IE");
const entries = questions.map(question => ({
  question, key: cueKey(question.cue), card: makeQuestionCard(question)
})).sort((a, b) => a.key.localeCompare(b.key, "en-IE") || a.question.question.localeCompare(b.question.question, "en-IE"));
function shortCue(question){
  const label=question.cardTitle || question.cue;
  if(label==="Voice")return "Student Voice";
  if(label==="Reluctant")return "Reluctant Learner";
  if(/^visual scaffolding|^visuali[sz]er$/i.test(label))return "Visualiser";
  return label;
}
for(const {card,question} of entries){
  const title=card.querySelector(".question-title");
  title.title=title.textContent;
  title.textContent=shortCue(question);
}
const domainGroups = new Map();
let view = "cues";
let selectedDomain = "";

let readingRoute = false;
const domainSlug = domain => domainSlugs.get(domain) || cueKey(domainNames.get(domain) || domain).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function syncRoute(question, domain) {
  if (readingRoute) return;
  const parts = question?.id
    ? [domain ? domainSlug(domain) : "cues", question.id]
    : domain ? [domainSlug(domain)] : view === "domains" ? [] : [view];
  const hash = parts.length ? "#/" + parts.map(encodeURIComponent).join("/") : "";
  if (location.hash !== hash) history.replaceState(history.state, "", location.pathname + location.search + hash);
}

function collapseCard() {
  area.querySelector('.question-toggle[aria-expanded="true"]')?.click();
}

function focusCard(card) {
  const toggle = card.querySelector(".question-toggle");
  toggle.focus({preventScroll: true});
  if (openCardPosition?.card === card) revealAnswer(card);
  else card.scrollIntoView({block: "nearest"});
}

let openCardPosition = null;
function restoreCardPosition() {
  if (!openCardPosition) return;
  const {card, marker, notes} = openCardPosition;
  for(const [node,place] of openCardPosition.reading) place.replaceWith(node);
  const focused = card.contains(document.activeElement) ? document.activeElement : null;
  if (marker.parentNode === area) marker.replaceWith(card);
  focused?.focus({preventScroll: true});
  openCardPosition = null;
}
function revealAnswer(card) {
  requestAnimationFrame(() => {
    if (openCardPosition?.card !== card) return;
    document.documentElement.style.setProperty("--lookup-offset", (header.offsetHeight + 6) + "px");
    card.scrollIntoView({block: "start", behavior: "instant"});
  });
}
function putAnswerFirst(entry) {
  if (openCardPosition && openCardPosition.card !== entry?.card) {
    restoreCardPosition();
    if (!entry) window.scrollTo(0, 0);
  }
  if (!entry || openCardPosition) return;
  const {card, question} = entry;
  const heading = view === "domains" && domainGroups.get(question.domain);
  const marker = document.createComment("original cue position");
  const focused = card.contains(document.activeElement) ? document.activeElement : null;
  card.before(marker);
  if (heading) heading.after(card);
  else area.prepend(card);
  const reading = [...card.querySelectorAll(".answer-takeaways,.extra-reading")].map(node=>{
    const place=document.createComment("study material");
    node.before(place);
    return [node,place];
  });
  openCardPosition = {card,marker,reading};
  focused?.focus({preventScroll: true});
  revealAnswer(card);
}

const wordWall = document.getElementById("domain-word-wall");
function showWordWall(domain, question) {
  const topic = domainSlug(domain);
  if (wordWall.dataset.topic === topic && wordWall.dataset.card === (question?.id || "")) return;
  wordWall.dataset.card = question?.id || "";
  wordWall.dataset.topic = topic;
  const terms = domainWordWalls[topic];
  wordWall.hidden = !terms;
  if (!terms) return;

  wordWall.querySelector("#wall-heading span").textContent = domainNavNames.get(domain) || domain;
  wordWall.querySelector("#support-quote").hidden = topic !== "inclusion";
  const group = wordWall.querySelector(".wall-terms");
  const prompt = wordWall.querySelector(".wall-prompt");
  group.replaceChildren();
  function selectTerm(button, phrase, clicked = false) {
    for (const term of group.children) term.setAttribute("aria-pressed", String(term === button));
    prompt.textContent = phrase;
    resources.linkTerms(prompt, question);
    if (clicked) resources.explainWallTerm(prompt, button.textContent, phrase);
    if (topic === "inclusion" && ["Gifted and Talented Students", "Appropriate challenge", "Enrichment", "Extension"].includes(button.textContent)) {
      const reading = document.createElement("a");
      reading.href = "./reading/" + studyFiles[5] + "#page=80";
      reading.textContent = "Exceptionally Able Students · PDF p. 80 ↗";
      reading.target = "_blank";
      reading.rel = "noopener";
      prompt.append(" ", reading);
    }
  }
  for (const [term, phrase] of Object.entries(terms)) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = term;
    button.setAttribute("aria-controls", prompt.id);
    button.addEventListener("click", () => selectTerm(button, phrase, true));
    group.append(button);
    if (group.childElementCount === 1) selectTerm(button, phrase);
    else button.setAttribute("aria-pressed", "false");
  }
  // Terms without an occurrence in the answer are still available on request.
  for (const term of Object.keys(question?.glossary || {})) {
    if (Object.hasOwn(terms, term)) continue;
    group.append(resources.termButton(term, question));
  }
}

const study = document.createElement("section");
study.className="domain-study";
document.getElementById("domain-phrases").after(study);
const documentsByTopic = {
 inclusion:[0,9,3,1,6,10,2,12,5,16,13],
 autism:[11,2,13], assessment:[14,8,0,9], teaching:[16,15,7,12,5,10],
 classroom:[16,13,3], planning:[4,7,5], contribution:[10,3], experience:[15,9,13,0,3,1,6,10], ethos:[10], safeguarding:[]
};
let coverSize=112;
const markedPages=[[1, 2, 3, 4, 5], [2, 4, 5, 6, 7, 9, 10, 12, 13, 15, 22, 23, 34, 35, 36, 39, 40, 41, 42, 43, 45, 46, 47, 56, 58, 60, 61, 62, 64, 65], [4, 5, 6, 7, 8, 10, 11, 12, 14, 15, 16, 17, 18, 19], [6, 9, 11, 12, 13, 14, 15, 16, 17, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 32, 33, 34, 37, 38, 39, 40, 45, 46, 47, 48, 49, 50, 51, 57, 58, 59, 60, 62, 64, 65, 66, 72, 76, 79, 80], [6, 7, 8, 9, 12, 13, 15, 26, 30, 32, 33, 35, 37, 38, 40, 42, 43, 44, 46, 48, 50, 51, 53, 56, 57, 58, 60, 61, 62, 64, 68, 72, 73, 79, 80, 83, 87, 89, 91], [7, 8, 9, 10, 11, 13, 14, 15, 17, 18, 19, 25, 40, 42, 43, 48, 54, 57, 59, 61, 62, 64, 65, 66, 68, 69, 70, 71, 75, 80, 82, 85, 86, 93, 94, 96, 99, 101, 105, 113, 114, 115, 117, 118, 124, 127, 128, 134], [4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 50, 51, 56, 57, 58, 59], [4, 7, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 24, 25, 26, 28, 30, 31, 35, 36, 38, 39, 40, 42, 43, 45, 46, 47, 48, 49, 52, 55, 56, 57, 58, 59, 60, 62, 64, 65, 66, 69, 70, 75], [2, 5, 8, 20, 21, 24, 26, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 40, 41, 44, 47, 50, 51, 52, 53, 54, 55, 57, 59, 60, 61, 62, 63, 64, 65, 66, 70, 73, 74, 80, 86, 88, 89, 90], [2, 3, 4, 5, 6, 7, 8], [9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 28, 29, 30, 31, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 72, 73, 74, 75, 78, 79, 80, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 97, 98, 99, 100, 101, 102, 103, 106, 107, 108, 109, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 141, 142], [3, 4, 5, 6, 11, 12, 13, 15, 16, 17, 19, 20, 21, 22, 23, 24, 26, 28, 29, 30, 31, 32, 33, 34, 35, 39, 40, 41, 42, 43, 44, 45, 46, 47, 49, 50, 52, 53, 54, 55, 56, 57, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 76, 77, 78, 79, 81, 82, 84, 85, 86, 87, 88, 89, 90, 91, 94, 95, 96, 98, 99, 101, 102, 103, 104, 105, 106, 107, 109, 110, 112, 113, 114, 115, 116, 117, 118, 119, 120, 122, 125, 126, 127, 128, 129, 130, 132, 133, 135, 136, 137, 138, 140, 141, 142, 143, 144, 146, 147, 148, 149, 150, 151, 152, 154, 155, 156, 159, 160, 161, 162, 163, 164, 165, 167, 172, 173, 174, 175, 179, 180, 181, 182, 183, 187, 188, 190, 191, 192, 193, 194, 195, 197, 198, 199, 200, 201, 203, 204, 205, 206, 207, 208, 209, 211, 212, 213, 216, 217, 218, 220, 223, 224, 225, 228, 232, 233, 234, 236, 238, 242, 243, 246, 248], [2, 4, 5, 7, 11, 14, 16, 17, 18, 20, 21, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 36, 37, 38, 39, 40, 41, 42, 45, 46, 48, 49, 50, 51, 54, 55, 59, 61, 62, 63, 66, 67, 68, 69, 70, 71, 72, 73, 74, 79, 80, 81, 82, 86, 95, 98, 104, 105, 106, 107, 109, 111, 114, 115, 116, 117, 118, 119, 120, 121, 124, 127, 128, 129, 131, 134, 135, 137, 138, 140, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 156], [4, 9, 10, 11, 12, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 29, 30, 31, 32, 34, 36, 37, 38, 39, 40, 41, 42, 43, 44, 46, 47, 48, 56, 58, 60, 61, 62, 63, 64, 65, 67, 68, 69, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 84, 85, 86, 87, 88, 90, 91], [7, 9, 10, 14, 20, 23, 30, 32, 33, 35, 38, 54, 60, 63, 68, 70, 73, 75, 79, 80, 82, 83, 84, 85, 95, 101, 103, 104, 105, 107, 108, 112, 114, 115, 117, 118, 119, 120, 121, 125, 126, 127, 128, 129, 130, 135, 136, 137, 138, 140, 147, 148, 149, 150, 151, 152, 153, 154, 155, 157, 158, 159, 160]];
const studyFiles=["Student-Support-File-Highlighted-V2.pdf","Continuum-Resource-Pack-Highlighted-V2.pdf","Special-Classes-Highlighted-V2.pdf","Continuum-of-Support-Highlighted-V2.pdf","L2LP-Highlighted-V2.pdf","Exceptionally-Able-Highlighted-V2.pdf","Mainstream-Support-Highlighted-V2.pdf","Numeracy-Highlighted-V2.pdf","PPAD-E-Highlighted-V2.pdf","Support-File-Review-Highlighted-V2.pdf","Inclusive-Education-Highlighted-V2.pdf","Autism-Highlighted-V2.pdf","Struggling-Readers-Highlighted-V2.pdf","Relate-Highlighted-V2.pdf","CAT4-Highlighted-V2.pdf"];
for(const slug of ["Student-Voice","Reluctant-Learner"]){
  studyFiles.push(slug+"-Highlighted-V1.pdf");
  markedPages.push([1]);
}
// Cards refer to the shared PDF by name. The first valid highlight is the main reading.
const aiV2=studyFiles.length, aiV1=aiV2+1;
studyFiles.push("AI-in-Schools-V2-Highlighted.pdf","AI-in-Schools-V1-Highlighted.pdf");
markedPages.push([29,6,16,17],[21,5,15,16]);
for(const topic of ["assessment","teaching","planning","safeguarding","experience","inclusion","contribution"]){
  documentsByTopic[topic].unshift(aiV2);
}
documentsByTopic["digital"]=[aiV2,aiV1];
documentsByTopic.assessment.splice(1,0,aiV1);
const studyIndex = new Map(studyFiles.map((file,i)=>[file.split("-Highlighted")[0],i]));
const studyUrl = (i,page) => "./reading/"+studyFiles[i]+"#page="+page;
function questionReadings(question){
  return (question?.highlightedReading || []).flatMap(ref=>{
    const index=studyIndex.get(ref.document);
    if(!markedPages[index]?.includes(ref.page))return [];
    return [{...ref,index,href:studyUrl(index,ref.page)}];
  });
}
// All resource collections share the same private Read and Note controls.
function readingTile(a, cover, name, documentKey) {
  a.append(cover);
  const align=()=>{
    const r=a.getBoundingClientRect();
    cover.style.transformOrigin=(r.left<r.width?"left":innerWidth-r.right<r.width?"right":"center")+" "+(innerHeight-r.bottom<r.height?"bottom":"center");
  };
  a.onmouseenter=a.onfocus=align;
  const tile=document.createElement("div");
  tile.style.minWidth="0";
  tile.append(a,readingControls(name,documentKey));
  return tile;
}

function readingControls(name,documentKey) {
  const key="competencies.reading."+documentKey;
  const controls=document.createElement("div");
  controls.className="reading-actions";
  controls.innerHTML='<label><input type="checkbox">Read</label><button type="button">Note</button>';
  const read=controls.querySelector("input"), edit=controls.querySelector("button");
  read.setAttribute("aria-label","Read "+name);
  edit.setAttribute("aria-label","Note for "+name);
  const saved=()=>{
    try{return JSON.parse(localStorage.getItem(key)) || {};}catch{return {};}
  };
  read.checked=!!saved().read;
  const badge=()=>edit.textContent=saved().note?"Note •":"Note";
  badge();
  const save=change=>{
    try{localStorage.setItem(key,JSON.stringify({...saved(),...change}));badge();return true;}
    catch{alert("Could not save in this browser.");return false;}
  };
  read.onchange=()=>{if(!save({read:read.checked}))read.checked=!read.checked;};
  edit.onclick=()=>{
    const dialog=document.createElement("dialog");
    dialog.className="reading-note";
    dialog.innerHTML='<strong></strong><p>Saved in this browser on this device. Leave out personal details.</p><textarea aria-label="Reading note" rows="6" placeholder="What will I try or mention at interview?"></textarea><button type="button">Save note</button> <button type="button">Cancel</button>';
    dialog.querySelector("strong").textContent=name;
    const note=dialog.querySelector("textarea");
    note.value=saved().note || "";
    const [ok,cancel]=dialog.querySelectorAll("button");
    ok.onclick=()=>{if(save({note:note.value.trim()}))dialog.close();};
    cancel.onclick=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
  };
  return controls;
}

for (const cover of document.querySelectorAll(".jc-cover[data-reading]")) {
  cover.append(readingControls(cover.querySelector("img").alt, "spec." + cover.dataset.reading));
}

function showStudyMaterial(domain, entry){
  study.replaceChildren();
  study.hidden=(area.hidden && domain!=="CPD") || (!domain && view!=="cues");
  if(study.hidden)return;
  const topic=domainSlug(domain);
  if(entry && openCardPosition){
    for(const [node] of openCardPosition.reading){node.hidden=false;study.append(node);}
  }
  if(topic==="assessment"){
    const link=document.createElement("a");
    link.href="./assessment-resources.html";
    link.textContent="Official assessment resources";
    study.append(link);
  }
  const relatedAI = {
    "digital":["contribution/ai-plan","St Caimin’s · AI and school improvement"],
    teaching:["digital/ai-differentiation","Digital · Differentiation"],
    inclusion:["digital/ai-differentiation","Digital Learning Technologies and AI · Differentiation"],
    assessment:["digital/ai-assessment","AI · Assessment"],
    planning:["digital/ai-authenticity","AI · Authenticity"],
    safeguarding:["digital/ai-privacy","AI · Data protection"],
    experience:["digital/ai-approach","AI · My approach"],
    contribution:["digital/ai-contribution","Digital · School contribution"]
  }[topic];
  if(relatedAI){
    const jump=document.createElement("a");
    jump.href="#/"+relatedAI[0];jump.textContent=relatedAI[1];
    jump.style.cssText="display:block;margin:.6rem 0;font-weight:600";
    study.append(jump);
  }
  resources.linkTerms(study, entry?.question);
  if (entry?.question.id === "dimensions") {
    // Use the TY resource in Curriculum and Planning, including in the answer toolbar.
    const modes = entry.card.querySelector(".practice-modes");
    if (modes && !modes.querySelector(".highlighted-source")) {
      const shortcut = document.querySelector(".ty-start").cloneNode(false);
      shortcut.className = "highlighted-source";
      shortcut.textContent = "Read the four Student Dimensions · PDF p. 6";
      modes.append(shortcut);
    }
    return;
  }
  if (topic === "inspection") return;
  const matches=[
    [/reluctant/,[16,13,6,7]],
    [/voice/,[15,0,3,13,9,10]],
    [/effectiveness/,[15,9,6,1]],
    [/reflection/,[15,9,13,3,6]],
    [/collegiality/,[6,3,9]],
    [/referees/,[]],
    [/dyslexia|literacy|reading difficulty/,[12,8,6]],
    [/support file/,[0,9,1]],
    [/visual scaffolding|visuali[sz]er/,[7,6]],
    [/adhd/,[6,13,3]],
    [/dyspraxia|handwriting/,[6,1]],
    [/differentiation/,[6,5,7]],
    [/referral/,[3,0,1]],
    [/sen policy/,[6,3,10]],
    [/^aen$/,[3,6,1]],
    [/gifted|talented|exceptionally able|enrichment|extension|appropriate challenge/,[5]],
    [/numeracy/,[7]],
    [/cat4/,[14]],
    [/l2lp|level 2/,[4]]
  ];
  const cue=entry ? cueKey(shortCue(entry.question)) : cueKey(search.value);
  const selected=entry?.question ?? entries.find(item=>item.key===cue)?.question;
  const readings=questionReadings(selected);
  let ids=readings.length
    ? [...new Set(readings.map(ref=>ref.index))]
    : matches.find(([pattern])=>pattern.test(cue))?.[1] ??
      (topic && topic !== "cpd" ? documentsByTopic[topic] : (!search.value.trim() ? studyFiles.map((_,i)=>i) : []));
  if(topic==="assessment" || /\bai\b|genai|artificial intelligence|chatgpt/i.test(cue))
    ids=[...new Set([aiV2,aiV1,...(ids||[])])];
  if(!ids?.length)return;
  const bar=document.createElement("div");
  bar.className="cover-tools";
  bar.innerHTML='<strong>Highlighted PDFs</strong><button type="button" aria-label="Smaller covers">−</button><button type="button" aria-label="Larger covers">+</button>';
  const grid=document.createElement("div");
  grid.className="cover-grid";
  const size=delta=>{
    coverSize=Math.min(240,Math.max(64,coverSize+delta));
    grid.style.setProperty("--cover",coverSize+"px");
    bar.children[1].disabled=coverSize===64;
    bar.children[2].disabled=coverSize===240;
  };
  bar.children[1].onclick=()=>size(-16);
  bar.children[2].onclick=()=>size(16);
  size(0);
  const picker=document.createElement("details");
  picker.innerHTML='<summary>Jump to a highlighted page</summary><select aria-label="Document"></select> <select aria-label="Highlighted page"></select> <a target="_blank" rel="noopener">Open PDF ↗</a>';
  const [book,page]=picker.querySelectorAll("select");
  const voicePages={0:3,3:21,13:11,10:79};
  const chosen=i=>readings.find(ref=>ref.index===Number(i));
  const first = i => {
    if(Number(i)===aiV2 && !chosen(i)) return ({planning:6,teaching:16,inclusion:17})[topic] || 29;
    const reading=chosen(i);
    if (reading) return reading.page;
    if (Number(i) === 5 && topic === "inclusion" && !cue.includes("differentiation")) return 80;
    return (cue.includes("voice") && voicePages[i]) || markedPages[i][0];
  };
  for(const i of ids){
    const name=studyFiles[i].split("-Highlighted")[0].replace("PPAD-E","PPAD‑E").replaceAll("-"," ");
    book.add(new Option(name,i));
    const a=document.createElement("a");
    a.href=studyUrl(i,first(i));
    a.target="_blank";a.rel="noopener";
    const ref=chosen(i);
    a.title=ref ? ref.source+" · "+ref.heading+" · PDF p. "+ref.page : name;
    a.setAttribute("aria-label",ref ? a.title : name+" — highlighted page "+first(i));
    const cover=document.createElement("span");
    cover.style.backgroundPosition=(i%5*25)+"% "+Math.floor(i/5)*50+"%";
    if(i>=15)cover.style.background="white url("+studyUrl(i,1).split("#")[0].replace(".pdf",".png")+") center/contain no-repeat";
    const tile = readingTile(a,cover,name,studyFiles[i].split("-Highlighted")[0]);
    if(i===aiV1 || i===aiV2){
      const label=document.createElement("strong");
      label.textContent=i===aiV2?"V2 · AI in Schools":"V1 · AI in Schools";
      label.style.cssText="display:block;font-size:.84rem;line-height:1.2;padding:.35rem 0;color:#183a50";
      a.title=label.textContent+" · Guidance on Artificial Intelligence in Schools";
      tile.insertBefore(label,a.nextSibling);
    }
    grid.append(tile);
  }
  page.onchange=()=>picker.querySelector("a").href=studyUrl(book.value,page.value);
  book.onchange=()=>{
    page.replaceChildren(...markedPages[book.value].map(p=>new Option("Page "+p,p)));
    page.value=first(book.value);
    page.onchange();
  };
  book.onchange();
  study.append(bar,grid,picker);
  if (topic === "teaching") {
    for (const original of document.querySelectorAll('#subjects-panel a[data-programme]')) {
      const reader = original.cloneNode(false);
      reader.textContent = original.dataset.programme.slice(3).toUpperCase() + " · Priority Learning Units and learning outcomes";
      study.append(reader);
    }
    const source = document.querySelector('#subjects-panel a[href*="/JC-L1-Programme-Statement-"]');
    if (source) {
      const link = source.cloneNode(false);
      link.textContent = "Junior Cycle Level 1 Learning Programmes (L1LP) · Programme Statement (PDF) ↗";
      link.target = "_blank";
      link.rel = "noopener";
      study.append(link);
    }
  }
}
function updateLocationTrail() {
  const trail = document.getElementById("location-trail");
  const entry = entries.find(({card}) => !card.hidden && card.querySelector('.question-toggle[aria-expanded="true"]'));
  putAnswerFirst(entry);
  const question = entry?.question;
  const domain = question?.domain || (view === "domains" ? selectedDomain : "");
  inspectionReading.show(domainSlug(domain), question);
  showWordWall(domain, question);
  resources.show(domainSlug(domain), domainNavNames.get(domain) || domain, question);
  showStudyMaterial(domain,entry);
  const sectionName = domainNames.get(domain) || domain || (view === "cues" ? "Cues" : "Domains");
  const cardName = question?.cardTitle || question?.cue;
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
  if (domain && cardName) {
    section = document.createElement("button");
    section.type = "button";
    section.textContent = sectionName;
    section.title = "Return to the " + sectionName + " questions";
    section.addEventListener("click", () => {
      if (view !== "domains") selectView("domains", domain);
      else showDomain(domain);
      trail.lastElementChild?.focus({preventScroll:true});
    });
  } else {
    section.setAttribute("aria-current", "location");
    section.tabIndex = -1;
  }
  trail.replaceChildren(text("Competencies"), divider(), section);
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
  const selectedPanel = view === "domains" && contentPanels.get(selectedDomain);
  for (const panel of contentPanels.values()) panel.hidden = panel !== selectedPanel;
  area.hidden = Boolean(selectedPanel);
  search.hidden = document.getElementById("search-label").hidden = waitingForDomain || area.hidden;
  const prefix = cueKey(search.value);
  let count = 0;
  const visibleDomains = new Set();
  for (const {key, question, card} of entries) {
    const show = !waitingForDomain && !area.hidden && (key.startsWith(prefix) || question.searchAliases?.some(alias => cueKey(alias).startsWith(prefix)) || (key==="student support file" && "support file".startsWith(prefix)) || cueKey(shortCue(question)).startsWith(prefix.replace("visualiz","visualis")) || cueKey(question.cardTitle||question.cue).startsWith(prefix)) && (view !== "domains" || question.domain === selectedDomain);
    if (!show && !card.hidden) card.querySelector('.question-toggle[aria-expanded="true"]')?.click();
    card.hidden = !show;
    if (show) {
      count++;
      visibleDomains.add(question.domain);
    }
  }
  for (const [domain, heading] of domainGroups) heading.hidden = !visibleDomains.has(domain);
  document.getElementById("no-matches").hidden = waitingForDomain || area.hidden || count > 0;
  document.getElementById("empty-label").textContent = prefix ? "No matching cues." : "No cues in this selection yet.";
  const tally = (n, item) => n + " " + item + (n === 1 ? "" : "s");
  document.getElementById("result-count").textContent =
    selectedPanel === postsPanel ? tally(postData.length, "post") :
    selectedPanel === applicationsPanel ? tally(applicationsPanel.querySelectorAll("article").length, "resource") :
    selectedPanel === cpdPanel ? tally(studyFiles.length, "document") :
    waitingForDomain ? "" : tally(count, "cue");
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
      if (domainSlug(domain) === "inspection") {
        const reports = document.createElement("a");
        reports.className = "ty-jump";
        reports.href = "#/inspection/reports/caimins";
        reports.textContent = "School reports";
        reports.onclick = () => { if (location.hash === reports.hash) inspectionReading.openReports("caimins"); };
        heading.append(reports);
      }
      if (["planning", "assessment"].includes(domainSlug(domain))) {
        const cbas = document.createElement("a");
        cbas.className = "ty-jump";
        cbas.href = "#/planning/cbas";
        cbas.textContent = "Maths & Science · CBAs";
        cbas.title = "Specifications, Classroom-Based Assessments and Features of Quality";
        cbas.onclick = () => { if (location.hash === cbas.hash) focusCBAs(); };
        heading.append(cbas);
      }
      if (domainSlug(domain) === "planning") {
        const ty = document.createElement("a");
        ty.className = "ty-jump";
        ty.href = "#/planning/ty";
        ty.textContent = "TY";
        ty.title = "Transition Year · PDFs and highlighted portfolio guidance";
        ty.onclick = () => { if (location.hash === ty.hash) focusTY(); };
        const inspection = document.createElement("a");
        inspection.className = "ty-jump";
        inspection.href = "#/inspection";
        inspection.textContent = "Inspection";
        heading.append(ty, inspection);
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

function setDomain(name) {
  selectedDomain = name;
  for (const button of domains.children) button.setAttribute("aria-current", String(button.dataset.domain === name));
}

function showDomain(domain) {
  collapseCard();
  setDomain(domain);
  search.value = "";
  applySearch();
}

function selectView(next, destination) {
  const active = openCardPosition?.card.id;
  const domain = destination || questionById.get(active)?.domain || selectedDomain || "Teaching and Learning";
  collapseCard();
  view = next;
  search.value = "";
  setDomain(next === "domains" ? domain : "");
  alphabet.querySelector("[aria-current]")?.removeAttribute("aria-current");
  for (const button of document.getElementById("views").children) {
    button.setAttribute("aria-pressed", String(button.dataset.view === next));
  }
  alphabet.hidden = next !== "cues";
  domains.hidden = next !== "domains";
  document.getElementById("sort-label").hidden = next !== "cues";
  toolsMenu.open = false;
  arrangeCards();
  window.scrollTo(0, 0);
}

function applySearch() {
  toolsMenu.open = false;
  alphabet.querySelector("[aria-current]")?.removeAttribute("aria-current");
  filterCues();
  window.scrollTo(0, 0);
}

function focusTY() {
  const title = document.getElementById("ty-title");
  title.focus({preventScroll:true});
  document.getElementById("ty-reading").scrollIntoView({block:"start"});
}

function focusCBAs() {
  const title = document.getElementById("jc-assessment-title");
  title.focus({preventScroll:true});
  title.scrollIntoView({block:"start"});
}

function openLinkedQuestion() {
  // Legacy ?subjects=1 links now lead straight to the curriculum links.
  const here = new URL(location.href);
  const wantsSubjects = here.searchParams.get("subjects") === "1";
  if (wantsSubjects) {
    here.searchParams.delete("subjects");
    here.hash = "#/planning";
    history.replaceState(history.state, "", here);
  }
  const hash = location.hash;
  const path = hash.startsWith("#/") ? hash.slice(2).split("/").filter(Boolean) : [];
  let section = "", id = "";
  try {
    section = decodeURIComponent(path[0] || "");
    if (section === "practice") section = "experience";
    if (section === "support") section = "inclusion";
    if (section === "inclusion" && path[1] === "autism") { section = "autism"; path.shift(); }
    id = decodeURIComponent(path.length ? path[1] || "" : hash.slice(1));
  } catch {
    return;
  }
  const entry = entries.find(item => item.question.id === id);
  const domain = entry?.question.domain || [...domainNames.keys()].find(name => domainSlug(name) === section);
  if (!entry && !domain && hash && section !== "cues") return;
  readingRoute = true;
  try {
    selectView(!domain && section === "cues" ? "cues" : "domains", domain);
    if (entry) {
      entry.card.querySelector(".question-toggle").click();
      focusCard(entry.card);
    }
  } finally {
    readingRoute = false;
  }
  updateLocationTrail();
  if (section === "inspection" && id === "reports" && !entry) {
    history.replaceState(history.state, "", hash);
    inspectionReading.openReports(path[2]);
  }
  if (section === "planning" && ["ty", "cbas"].includes(id) && !entry) {
    history.replaceState(history.state, "", hash);
    if (id === "ty") focusTY();
    else focusCBAs();
  }
  if (wantsSubjects) document.getElementById("outcomes-catalogue").focus();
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
    if(post.documents){
      const links=document.createElement("p");
      links.innerHTML='<a href="./science-maths-cv.html">Submitted CV</a> · <a href="./science-maths-cover-letter.html">Corrected letter</a> · Identifying details removed';
      group.append(links);
    }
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
  button.setAttribute("aria-label", domain === "CPD" ? "CPD · " + label : label);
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
  if (document.querySelector("dialog[open]") || event.defaultPrevented || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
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
resources.linkTerms(postsPanel);
for (const {card} of entries) card.querySelector(".question-toggle").addEventListener("click", updateLocationTrail);
openLinkedQuestion();
window.addEventListener("hashchange", openLinkedQuestion);
window.addEventListener("pagehide", () => {
  if (activePlayback) savePausedAudio(playbackPoint(activePlayback));
});
syncAudioControls();
loadStoredTakes().catch(() => {});
