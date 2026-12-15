"use strict";

function blockLines(block) {
 // Keep each support together as one spoken paragraph and one highlighted row.
 if (block.supports) return block.supports.map(({barrier, support, example}) =>
   `If ${barrier}, I use ${support}. ${example}`);
 return typeof block === "string" ? [block] : block.points || block.paragraphs || [];
}

function spokenParagraphs(blocks) {
 return blocks.flatMap(blockLines).map(line => typeof line === "string" ? line : line.lead + " " + line.text);
}

// Store offsets in the plain text used for speech, search and signpost matching.
function parseAnswerBold(line) {
 const bold=[];
 let removed=0;
 const text=line.replace(/\*\*([^*\r\n]+)\*\*/g, (match,words,index)=>{
  const start=index-removed;
  bold.push({start,end:start+words.length});
  removed+=match.length-words.length;
  return words;
 });
 return {text,bold};
}

// Keep the wording, punctuation and order of the spoken answer in every view.
function locateSignposts(answer, phrases) {
 const result=[];
 let paragraph=0, offset=0;
 for(const phrase of phrases){
  if(!phrase)continue;
  for(let i=paragraph;i<answer.length;i++){
   const start=answer[i].indexOf(phrase,i===paragraph?offset:0);
   if(start<0)continue;
   paragraph=i;
   offset=start+phrase.length;
   result.push({text:phrase,paragraph,start,end:offset});
   break;
  }
 }
 return result;
}

const questions = Object.entries(cardData || {}).map(([id, fields]) => {
 // Share each topic’s reading across its example and study cards. A card can override it.
 const parentId=fields.guideFor || fields.exampleFor;
 if(parentId && sourceRegistry.references[parentId])
  sourceRegistry.references[id] ??= sourceRegistry.references[parentId];
 const blocks = {short: fields.answer || [], medium: fields.mediumAnswer || [], long: fields.longAnswer || []};
 const paragraphs = spokenParagraphs(blocks.short).map(parseAnswerBold);
 const answer = paragraphs.map(line=>line.text);
 const phrases=answerSignposts[id] || (fields.headings||[]).map(h=>h.heading);
 const signposts=locateSignposts(answer,phrases);
 if(signposts.length!==phrases.length)console.warn("Check signpost wording and order for "+id);
 return {
  ...fields, highlightedReading: fields.highlightedReading ?? cardData[parentId]?.highlightedReading, domain: fields.domain === "Assessment and Feedback" ? "Assessment, Reporting and Feedback" : fields.domain, id, blocks, answer, mediumAnswer: spokenParagraphs(blocks.medium),
  longAnswer: spokenParagraphs(blocks.long), promptOnly: answer.length === 0,
  signposts, bold: paragraphs.map(line=>line.bold),
  rows: (fields.headings || []).map(({heading, recall}) => [heading, recall])
 };
});
const questionById = new Map(questions.map(question => [question.id, question]));

let activeRecorder=null, activeRecordingQuestion=null, requestingMicrophone=false;
const recordings=new Map(), deletedTakeIds=new Set(), transientTakeIds=new Set(), clearingQuestions=new Set();
let activePlayback=null, suspendedPlayback=null, recordingDatabase=null, resumingTake=false;
const audioStorageKey="competencies-paused-audio-v1";
let pausedAudio=readPausedAudio();
let playbackSpeed=1;try{const saved=Number(localStorage.getItem("competencies-playback-speed"));if([.5,.75,1,1.5,2].includes(saved))playbackSpeed=saved;}catch{}
const speedControl=document.getElementById("audio-speed");
speedControl.value=String(playbackSpeed).replace(/^0\./,".");
speedControl.addEventListener("change",()=>setPlaybackSpeed(speedControl.value));
function openRecordingDatabase() {
 if (!recordingDatabase) recordingDatabase = new Promise((resolve, reject) => {
  if (!("indexedDB" in window)) { reject(new Error("Local audio storage unavailable")); return; }
  const request = indexedDB.open("well-connected-competencies-recordings", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("takes", {keyPath:"id"});
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
  request.onblocked = () => reject(new Error("Local storage is in use"));
 });
 return recordingDatabase;
}
function addTake(take) {
 const id = take.questionId;
 const entries = recordings.get(id) || [];
 if (entries.some(item => item.id === take.id)) return;
 entries.push({...take, questionId:id, url:null});
 entries.sort((a,b) => a.createdAt-b.createdAt || a.id.localeCompare(b.id));
 recordings.set(id, entries);
}
async function loadStoredTakes() {
 const db=await openRecordingDatabase();
 const takes=await new Promise((resolve,reject) => {
  const request=db.transaction("takes","readonly").objectStore("takes").getAll();
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
 for(const take of takes) if (questionById.has(take.questionId)&&!deletedTakeIds.has(take.id)) addTake(take);
 for(const question of questions) {
  const card=document.getElementById(question.id);
  if(card) showTakes(card.querySelector(".recording-takes"),question.id);
 }
}
async function saveTake(take) {
 const db=await openRecordingDatabase();
 await new Promise((resolve,reject) => {
  const tx=db.transaction("takes","readwrite");
  tx.oncomplete=resolve;
  tx.onabort=tx.onerror=()=>reject(tx.error);
  tx.objectStore("takes").add(take);
 });
}
async function removeTakes(questionId, takes, container) {
 if(!takes.length||clearingQuestions.has(questionId))return;
 const ids=new Set(takes.map(take=>take.id));
 clearingQuestions.add(questionId);
 try {
  const saved=takes.filter(take=>!transientTakeIds.has(take.id));
  if(saved.length){
   const db=await openRecordingDatabase();
   await new Promise((resolve,reject)=>{
    const tx=db.transaction("takes","readwrite");
    tx.oncomplete=resolve;
    tx.onabort=tx.onerror=()=>reject(tx.error);
    const store=tx.objectStore("takes");
    for(const take of saved)store.delete(take.id);
   });
  }
  if([activePlayback,suspendedPlayback,pausedAudio].some(p=>p?.kind==="take"&&p.questionId===questionId&&ids.has(p.takeId)))stopListening();
  for(const take of takes){deletedTakeIds.add(take.id);transientTakeIds.delete(take.id);if(take.url)URL.revokeObjectURL(take.url);}
  recordings.set(questionId,(recordings.get(questionId)||[]).filter(take=>!ids.has(take.id)));
  showTakes(container,questionId);
  recordingStatus(questionId,takes.length===1?"Recording deleted.":takes.length+" recordings deleted.");
  document.getElementById(questionId+"-record")?.focus({preventScroll:true});
 }catch{recordingStatus(questionId,"Could not delete the recordings. They have been kept.");}
 finally{clearingQuestions.delete(questionId);}
}
function practiceStatus(id) {
 try { return localStorage.getItem("competencies-status-" + id) || "Answer ready"; }
 catch { return "Answer ready"; }
}
const defaultModeSelect=document.getElementById("default-answer-mode");
const recallModes = new Map([["paragraphs","Answer"],["headings","Signposts"],["blank","Blank"],["star","STAR/R"],["sentences","Sentences"],["medium","Further detail"],["long","Long notes"],["summary","Summary"]]);
const summaryLabels = {paragraphs:"Answer",medium:"Key points",long:"Full notes"};
const mainModes = new Set(["paragraphs","headings"]);
const stepUnits = {headings: "heading", sentences: "sentence", medium: "paragraph", star: "step"};
let defaultRecallMode = "paragraphs";
const openingModeKey = "competencies-opening-answer-v4";
try {
 const prior = localStorage.getItem("competencies-default-answer-mode");
 const saved = localStorage.getItem(openingModeKey) || (prior !== "headings" ? prior : null);
 if (mainModes.has(saved)) defaultRecallMode = saved;
} catch {}
defaultModeSelect.value=defaultRecallMode;
defaultModeSelect.addEventListener("change",()=>{
 const mode=defaultModeSelect.value;if(!mainModes.has(mode))return;
 defaultRecallMode=mode;
 try{localStorage.setItem(openingModeKey,mode);}catch{}
 for(const panel of document.querySelectorAll(".answer:not([hidden])")) {
  if(panel.querySelector('[data-mode]:not([hidden])'))displayRecallMode(panel,mode);
 }
});

function openPracticePanel(){return document.querySelector('.card .answer:not([hidden])');}
const quickPractice=document.getElementById("quick-practice"),quickMode=document.getElementById("quick-mode");
const quickPrev=document.getElementById("quick-prev"),quickAdvance=document.getElementById("quick-advance"),quickReset=document.getElementById("quick-reset");
for (const [mode, label] of recallModes) quickMode.add(new Option(label, mode));
function quickTargets(panel){
 if(!panel)return {};
 const mode=panel.dataset.recallMode;
 const button=panel.querySelector('[data-mode="'+mode+'"]');
 if(stepUnits[mode] && !button?.hasAttribute("data-size"))return {advance:button,prev:panel.querySelector(".step-prev"),reset:panel.querySelector(".step-reset")};
 if(mode==="blank")return {advance:panel.querySelector(".blank-next"),reset:panel.querySelector(".blank-reset")};
 return {advance:button};
}
function syncQuickPractice(panel=openPracticePanel()){
 const open=openPracticePanel();
 if(!open?.dataset.recallMode){quickPractice.hidden=true;return;}
 if(panel&&panel!==open)return;
 panel=open;
 quickPractice.hidden=false;
 const selected=panel.dataset.recallMode;
 for(const opt of quickMode.options){
  const button=panel.querySelector('[data-mode="'+opt.value+'"]');
  opt.hidden=!button||button.hidden;opt.disabled=opt.hidden;
  if(button)opt.text=button.textContent;
 }
 quickMode.value=selected;
 const targets=quickTargets(panel);
 quickAdvance.textContent=panel.querySelector('[data-mode="'+selected+'"]')?.textContent||recallModes.get(selected);
 quickAdvance.title=selected==="blank"?targets.advance.textContent:targets.advance.title;
 if(panel.querySelector(".answer-text:not([hidden])"))quickAdvance.title="Read from the beginning";
 quickAdvance.disabled=targets.advance.disabled;
 for(const [button,target] of [[quickPrev,targets.prev],[quickReset,targets.reset]]){
  button.hidden=!target||target.hidden;
  button.disabled=!!target?.disabled;
 }
}
quickMode.addEventListener("change",()=>{
 const panel=openPracticePanel();
 if(!panel)return;
 displayRecallMode(panel,quickMode.value);
 panel.querySelector(".practice-modes").scrollIntoView({block:"nearest"});
});
quickAdvance.addEventListener("click",()=>{
 const panel=openPracticePanel();
 const reading=panel?.querySelector(".answer-text:not([hidden])");
 if(reading)reading.scrollIntoView({block:"start"});
 else quickTargets(panel).advance?.click();
});
for(const [button,key] of [[quickPrev,"prev"],[quickReset,"reset"]]){
 button.addEventListener("click",()=>quickTargets(openPracticePanel())[key]?.click());
}
function speechModeForPanel(panel){
 const view=panel?.dataset.recallMode;
 if(view==="headings")return "headings";
 if(["medium","long","summary","star"].includes(view))return view;
 return "answer";
}
function setPlaybackSpeed(value){
 playbackSpeed=Number(value)||1;
 const selected=String(playbackSpeed).replace(/^0\./,".");
 speedControl.value=selected;
 for(const select of document.querySelectorAll(".card-audio-speed"))select.value=selected;
 try{localStorage.setItem("competencies-playback-speed",String(playbackSpeed));}catch{}
 const state=activePlayback||suspendedPlayback;
 if(state?.kind==="take")state.audio.playbackRate=playbackSpeed;
}

function makeQuestionCard(question) {
 const wording = question.question;
 const card = document.createElement("article");
 card.className = "card";
 card.id = question.id;
 const panelId = question.id + "-answer";
 card.innerHTML = `
  <button type="button" class="question-toggle" aria-expanded="false" aria-controls="${panelId}">
   <span class="question-title"></span><span class="question-meta"><span class="cue-domain"></span><span class="chevron" aria-hidden="true">⌄</span></span>
  </button>
  <section class="answer" id="${panelId}" hidden></section>`;
 const panel = card.querySelector(".answer");
 const toggle = card.querySelector(".question-toggle");
 const title = card.querySelector(".question-title");
 const displayTitle = question.cardTitle || question.cue;
 title.textContent = displayTitle;
 const domainLabel=card.querySelector(".cue-domain");
 const domain=question.domain||"";
 domainLabel.textContent=domainShortNames.get(domain)||domainNames.get(domain)||domain;
 domainLabel.title=domainNames.get(domain)||domain;
 domainLabel.hidden=!domain;
 toggle.title = wording;
 toggle.setAttribute("aria-label", [questionTitle(question),domainNames.get(domain)||domain,wording].filter(Boolean).join(". "));
 if (question.promptOnly) {
  const tag = document.createElement("small");
  tag.className = "prompt-tag";
  tag.textContent = "Prompt only";
  title.append(" ", tag);
 }
 toggle.addEventListener("click", () => {
  const opening = panel.hidden;
  if (opening) {
   const previous = document.querySelector('.question-toggle[aria-expanded="true"]');
   if (previous && previous !== toggle) previous.click();
   if (!panel.hasChildNodes()) {
    prepareAnswer(card, question);
    addInterviewTools(panel, question);
   }
   markStudied(question.id);
  }
  if(!opening){
   const openDive=panel.querySelector('.deep-dive-toggle[aria-expanded="true"]');
   openDive?.click();
  }
  panel.hidden = !opening;
  toggle.setAttribute("aria-expanded", String(opening));
  if (opening && !question.promptOnly) {
   if(defaultRecallMode==="headings" && panel.dataset.recallMode==="headings")
    panel.dispatchEvent(new CustomEvent("start-recall-steps",{detail:"headings"}));
   else displayRecallMode(panel,question.guideFor || question.summarySizes ? "paragraphs" : defaultRecallMode);
  }
  syncQuickPractice();
  if (!opening) {
   panel.querySelector(".cue-notes[open]")?.close();
   if (activePlayback?.questionId === question.id) pauseListening();
   closeQuestionScreen(card);
  }
 });
 return card;
}

function appendAnswerLine(element, line, phrases = []) {
 if (typeof line !== "string") {
  const lead = document.createElement("strong");
  lead.textContent = line.lead;
  element.append(lead, " " + line.text);
 } else if (phrases.includes(line.replace(/\.$/, ""))) {
  const strong = document.createElement("strong");
  strong.textContent = line;
  element.append(strong);
 } else {
  element.append(line);
 }
}

function supportTable(rows) {
 const table = document.createElement("table");
 table.className = "support-table";
 table.setAttribute("aria-label", "Classroom barriers and supports");
 table.innerHTML = '<thead><tr><th scope="col">Barrier</th><th scope="col">Support</th><th scope="col">In my classroom</th></tr></thead>';
 const body = table.createTBody();
 for (const {barrier, support, example} of rows) {
  const row = body.insertRow();
  row.dataset.answerLine = "";
  const label = document.createElement("th");
  label.scope = "row";
  label.textContent = barrier;
  row.append(label);
  row.insertCell().textContent = support;
  row.insertCell().textContent = example;
 }
 return table;
}

function renderAnswer(container, blocks, phrases = []) {
 container.classList.toggle("structured-answer", blocks.some(block => typeof block !== "string" && !block.supports));
 for (const block of blocks) {
  if (block.supports) {
   container.append(supportTable(block.supports));
   continue;
  }
  let parent = container;
  if (typeof block !== "string") {
   const section = document.createElement("section");
   const heading = document.createElement("h3");
   heading.textContent = block.heading;
   if (block.kind === "definition") section.classList.add("answer-definition");
   if (block.kind === "quotation") section.classList.add("answer-quotation");
   section.append(heading);
   if (block.figure) {
    const {src, alt, caption, href} = block.figure;
    const figure = document.createElement("figure");
    const link = referenceLink(href, "");
    const image = new Image();
    image.src = src;
    image.alt = alt;
    image.loading = "lazy";
    const label = document.createElement("figcaption");
    label.textContent = caption;
    link.append(image);
    figure.append(link, label);
    section.classList.add("illustrated-answer");
    section.append(figure);
   }
   container.append(section);
   parent = section;
   if (block.points) {
    parent = document.createElement("ul");
    section.append(parent);
   }
  }
  for (const line of blockLines(block)) {
   const element = document.createElement(block.kind === "quotation" ? "blockquote" : parent.tagName === "UL" ? "li" : "p");
   element.dataset.answerLine = "";
   appendAnswerLine(element, line, phrases);
   parent.append(element);
  }
  if (block.readings) {
   const links = document.createElement("nav");
   links.className = "answer-readings";
   links.setAttribute("aria-label", block.heading + " · Reading");
   for (const [label, href] of block.readings) links.append(referenceLink(href, label));
   parent.append(links);
  }
 }
}

function setupCueNotes(panel, question) {
 const button = panel.querySelector(".notes-toggle");
 const box = panel.querySelector(".cue-notes");
 const editor = box.querySelector(".note-text");
 const status = box.querySelector("[role=status]");
 const copy = box.querySelector(".copy-rewrite");
 const fallback = box.querySelector(".manual-copy");
 const source = box.querySelector(".note-source");
 // Keep the original text key and format, including any notes saved before the popup.
 const key = "competencies-note-" + question.id;
 const unavailable = "Not saved. Copy this note before leaving the page.";
 let unsaved = false;

 function refresh() {
  const hasText = !!editor.value.trim();
  button.classList.toggle("has-note", hasText);
  button.title = hasText ? "Open saved notes for this question" : "Paste a quotation or dictate a note";
  copy.disabled = !hasText;
  fallback.hidden = true;
  fallback.value = "";
  status.textContent = unsaved ? unavailable : hasText ? "Saved in this browser on this device." : "Notes save in this browser on this device.";
 }
 function loadNote() {
  try {
   const value = localStorage.getItem(key) || "";
   if (editor.value !== value) editor.value = value;
  } catch { unsaved = true; }
  refresh();
 }
 function saveNote() {
  try {
   if (editor.value) localStorage.setItem(key, editor.value);
   else localStorage.removeItem(key);
   unsaved = false;
  } catch { unsaved = true; }
  refresh();
 }
 const sources = questionReadings(question).map(ref =>
  ref.source + " · " + ref.heading + (ref.printed ? " · p. " + ref.printed : "") + " · PDF p. " + ref.page
 );
 sources.push(...inspectionReading.forQuestion(question).map(ref => ref.title + " · p. " + ref.page));
 if (!sources.length && question.sourceLabel) sources.push(question.sourceLabel);
 for (const label of new Set(sources)) source.add(new Option(label, label));
 source.hidden = !sources.length;
 source.onchange = () => {
  if (!source.value) return;
  const pos = editor.selectionEnd;
  const before = pos && editor.value[pos-1] !== "\n" ? "\n" : "";
  editor.setRangeText(before + source.value + "\n", pos, pos, "end");
  source.selectedIndex = 0;
  editor.focus();
  saveNote();
 };
 loadNote();
 button.onclick = () => {
  if (!unsaved) loadNote();
  box.showModal();
  button.setAttribute("aria-expanded", "true");
  editor.focus();
  editor.setSelectionRange(editor.value.length, editor.value.length);
  editor.scrollTop = editor.scrollHeight;
 };
 box.querySelector(".close-notes").onclick = () => box.close();
 box.onclose = () => {
  button.setAttribute("aria-expanded", "false");
  refresh();
  if (button.isConnected && !panel.hidden) button.focus({preventScroll:true});
 };
 editor.oninput = saveNote;
 window.addEventListener("storage", event => {
  if (event.key !== key && event.key !== null) return;
  if (!unsaved && (!box.open || document.activeElement !== editor)) loadNote();
  else status.textContent = "Storage changed in another tab. Copy this draft before editing further.";
 });
 copy.onclick = async () => {
  const brief = [
   "Rewrite my answer in the first person for an Irish post-primary interview panel. Use the concise professional register of an experienced teacher speaking to principals. Lead with my professional judgement. Use precise educational terms, including Inspectorate terminology where relevant, and omit explanations the panel already understands. Integrate my notes naturally. Retain one concrete example and its observed outcome where available. Check the original source and page before attributing a quotation. Distinguish guidance from my own experience. Keep examples anonymous. Never invent experience or results.",
   "Give the spoken answer first, then four short recall prompts.",
   "Competencies card · " + question.id,
   "Question\n" + question.question,
   "Current answer\n" + question.answer.join("\n\n"),
   "My notes and quotations\n" + editor.value.trim()
  ].join("\n\n");
  try {
   await navigator.clipboard.writeText(brief);
   status.textContent = "Copied. Paste into ChatGPT for a rewrite." + (unsaved ? " " + unavailable : "");
  } catch {
   fallback.value = brief;
   fallback.hidden = false;
   fallback.focus();
   fallback.select();
   status.textContent = "Copy the selected text and paste it into ChatGPT.";
  }
 };
}

function renderSignpostedLine(element, question, i, marks=question.signposts.filter(m=>m.paragraph===i)) {
 const text=question.answer[i], bold=question.bold[i];
 if(!marks.length && !bold.length)return;
 // Keep each signpost intact for links, even when **bold** crosses its boundary.
 function appendRun(parent, start, end){
  for(const span of bold){
   if(span.end<=start || span.start>=end)continue;
   const b=document.createElement("b");
   b.textContent=text.slice(Math.max(start,span.start),Math.min(end,span.end));
   parent.append(text.slice(start,Math.max(start,span.start)),b);
   start=Math.min(end,span.end);
  }
  parent.append(text.slice(start,end));
 }
 function renderRange(target,start,end){
  const fragment=document.createDocumentFragment();
  let cursor=start;
  for(const mark of marks){
   if(mark.start<start || mark.end>end)continue;
   appendRun(fragment,cursor,mark.start);
   const strong=document.createElement("strong");
   strong.className="signpost-phrase";
   appendRun(strong,mark.start,mark.end);
   fragment.append(strong);
   cursor=mark.end;
  }
  appendRun(fragment,cursor,end);
  target.replaceChildren(fragment);
 }
 if(element.tagName==="TR"){
  // Only the spoken version includes the connecting words between cells.
  let offset=0;
  for(const cell of element.cells){
   const value=parseAnswerBold(cell.textContent).text;
   const start=text.indexOf(value,offset);
   if(start<0)continue;
   offset=start+value.length;
   renderRange(cell,start,offset);
  }
 }else renderRange(element,0,text.length);
}
function setSignpostEmphasis(enabled){
 document.body.classList.toggle("plain-signposts",!enabled);
 for(const box of document.querySelectorAll(".signpost-emphasis input"))box.checked=enabled;
}
function addEmphasisControl(parent){
 const label=document.createElement("label");
 label.className="signpost-emphasis";
 const input=document.createElement("input");
 input.type="checkbox";
 input.checked=!document.body.classList.contains("plain-signposts");
 input.onchange=()=>{
  setSignpostEmphasis(input.checked);
  savePreference("boldSignposts",input.checked);
 };
 label.append(input,"Bold signposts");
 parent.append(label);
}
function renderTypesetAnswer(container, question, size="short") {
 container.classList.add("answer-sheet");
 const kicker=document.createElement("p");kicker.className="sheet-kicker";kicker.textContent="COMPETENCIES  /  "+(domainNames.get(question.domain)||question.domain||"").toUpperCase();
 const heading=document.createElement("h2");heading.className="sheet-title";heading.append(questionIndex(question),question.cardTitle||question.cue);
 if(question.summarySizes) heading.append(" · "+summaryLabels[size==="short" ? "paragraphs" : size]);
 container.append(kicker,heading);
 if(size!=="short"){
  const body=document.createElement("div");
  body.className="sheet-body";
  renderAnswer(body,question.blocks[size]);
  container.append(body);
  return;
 }
 if(question.signposts.length){
  const cues=document.createElement("ul");cues.className="sheet-cues";cues.setAttribute("aria-label","Headings");
  for(const mark of question.signposts){
   const item=document.createElement("li");item.textContent=mark.text;cues.append(item);
  }
  container.append(cues);
 }
 const body=document.createElement("div");body.className="sheet-body";renderAnswer(body,question.blocks.short);
 if(question.answerContents){
  const sections=[...body.children].filter(section=>section.tagName==="SECTION"&&section.firstElementChild?.tagName==="H3");
  if(sections.length){
   const nav=document.createElement("nav");
   nav.setAttribute("aria-label","Contents");
   const label=document.createElement("strong");label.textContent="Contents";
   const list=document.createElement("ul");
   sections.forEach((section,index)=>{
    const target=section.firstElementChild;
    target.id=question.id+"-section-"+(index+1);
    target.tabIndex=-1;
    const link=document.createElement("a");
    link.href="#"+target.id;link.textContent=target.textContent;
    link.addEventListener("click",event=>{
     event.preventDefault();
     target.focus({preventScroll:true});
     target.scrollIntoView({block:"center"});
    });
    const item=document.createElement("li");item.append(link);list.append(item);
   });
   nav.append(label,list);container.append(nav);
  }
 }
 body.querySelectorAll("[data-answer-line]").forEach((line,i)=>{
  renderSignpostedLine(line,question,i);
  if (question.inspectionPages?.[i]) {
   const source = inspectionReading.pageLink(question.inspectionPages[i]);
   if (source) line.after(source);
  }
 });
 container.append(body);
}
function printAnswerSheet(sheet) {
 document.getElementById("print-sheet")?.remove();
 const copy=sheet.cloneNode(true);copy.id="print-sheet";copy.hidden=false;
 const brand=document.createElement("p");brand.className="sheet-kicker";
 const logo=document.createElement("img");logo.src="./well-connected-mark.svg";logo.width=21;logo.height=21;logo.alt="";
 logo.style.cssText="vertical-align:middle;margin-right:0.45em";
 brand.append(logo,"Well Connected · Ronan Downes");copy.prepend(brand);
 document.body.append(copy);document.body.classList.add("printing-answer");
 const cleanup=()=>{
  if(document.getElementById("print-sheet")!==copy)return;
  copy.remove();document.body.classList.remove("printing-answer");
 };
 window.addEventListener("afterprint",cleanup,{once:true});
 try{window.print();}catch(error){
  window.removeEventListener("afterprint",cleanup);cleanup();throw error;
 }
}
// The reading and its audio use the same ordered paragraphs. Keep the short answer separate.
function factorTiles() {
 const figure=document.createElement("figure");
 figure.style.cssText="max-width:36rem;margin:1rem auto;text-align:center";
 figure.innerHTML=`<figcaption><strong>Keep the six squares. What happens to the strips?</strong></figcaption>
 <div style="display:flex;justify-content:center;gap:.45rem;flex-wrap:wrap;margin:.6rem 0">
 <button type="button">2 × 3 corner</button><button type="button">1 × 6 corner</button>
 <button type="button">Hide labels</button></div>
 <svg role="img" viewBox="0 0 448 305" style="width:100%;max-height:19rem"></svg>
 <output style="display:block" aria-live="polite"></output>`;
 const svg=figure.querySelector('svg'),answer=figure.querySelector('output');
 const [two,one,labels]=figure.querySelectorAll('button');
 let rows=2,show=true;
 function draw(){
  const cols=6/rows,u=32,x=160,w=x+u*cols,h=x+u*rows,left=(448-w)/2+12;
  let parts='';
  const text=(a,b,t)=>`<text x="${a}" y="${b}" font-size="17" font-weight="600" fill="#162e40" text-anchor="middle" dominant-baseline="central">${t}</text>`;
  function tile(a,b,c,d,fill,t){
   parts+=`<rect x="${a}" y="${b}" width="${c}" height="${d}" fill="${fill}" stroke="#264253" stroke-width="1.5"/>`;
   if(show)parts+=text(a+c/2,b+d/2,t);
  }
  tile(0,0,x,x,"#c6e7ed","x²");
  for(let i=0;i<cols;i++)tile(x+i*u,0,u,x,"#cde9d5","x");
  for(let j=0;j<rows;j++){
   tile(0,x+j*u,x,u,"#cde9d5","x");
   for(let i=0;i<cols;i++)tile(x+i*u,x+j*u,u,u,"#ffe5b0","1");
  }
  if(show)parts+=text(x/2,-19,"x")+text(x+cols*u/2,-19,cols)+text(-20,x/2,"x")+text(-20,x+rows*u/2,rows);
  svg.innerHTML=`<g transform="translate(${left},38)">${parts}</g>`;
  svg.setAttribute('aria-label',`One square, ${rows} strips below, ${cols} to the right and a ${rows} by ${cols} corner of six unit squares.`);
  answer.textContent=show?`x² + ${rows+cols}x + 6 = (x + ${rows})(x + ${cols})`:"How many strips? What are the full side lengths?";
  labels.textContent=show?"Hide labels":"Show labels";
  two.setAttribute("aria-pressed",String(rows===2));
  one.setAttribute("aria-pressed",String(rows===1));
 }
 two.onclick=()=>{rows=2;draw();};one.onclick=()=>{rows=1;draw();};labels.onclick=()=>{show=!show;draw();};
 draw();
 return figure;
}

// The second floor plan turns the figure through 180° and changes the dimensions.
// Derive the labels and both solutions from the same four lengths.
function cat4FloorPlan(){
 const figure=document.createElement("figure");
 figure.className="score-model";
 figure.innerHTML=`<figcaption></figcaption>
 <svg role="img" viewBox="0 0 440 320"></svg>
 <div class="view-switch" role="group" aria-label="Explore the floor plan">
  <button type="button">Question</button>
  <button type="button">Complete the rectangle</button>
  <button type="button">Subtract</button>
  <button type="button">Split</button>
  <button type="button">New plan</button>
 </div>
 <output aria-live="polite"></output>`;
 const svg=figure.querySelector("svg"),caption=figure.querySelector("figcaption"),answer=figure.querySelector("output");
 const buttons=[...figure.querySelectorAll("button")];
 let fresh=false;
 function draw(step){
  const [width,height,top,side]=fresh?[10,7,6,4]:[8,6,5,4];
  const dx=width-top,dy=height-side,area=width*height-dx*dy;
  const unit=320/width,w=width*unit,h=height*unit,a=top*unit,b=dy*unit;
  const sign=fresh?-1:1;
  const x=n=>220+sign*(n-w/2),y=n=>160+sign*(n-h/2);
  const label=(u,v,t,c="#193e50")=>`<text x="${x(u)}" y="${y(v)}" text-anchor="middle" dominant-baseline="central" fill="${c}" font-size="21" font-weight="600">${t}</text>`;
  const showCorner=step===1||step===2;
  const split=step===3;
  const known=step===2||split;
  let shape=`<path d="M0 0H${a}V${b}H${w}V${h}H0Z" fill="#d2eee8" stroke="#154d53" stroke-width="3"/>`;
  if(showCorner)shape+=`<path d="M${a} 0H${w}V${b}" fill="none" stroke="#985219" stroke-width="3" stroke-dasharray="7 5"/>`;
  if(step===2)shape+=`<rect x="${a+2}" y="2" width="${w-a-4}" height="${b-4}" fill="#fce4b5"/>`;
  if(split)shape+=`<path d="M${a} ${b}V${h}" stroke="#154d53" stroke-width="3" stroke-dasharray="7 5"/>`;
  let labels=label(w/2,h+22,width+" m")+label(-30,h/2,height+" m")+label(a/2,-21,top+" m")+label(w+30,(h+b)/2,side+" m");
  if(step)labels+=label((a+w)/2,showCorner?-21:b-21,known?dx+" m":"? m","#90420e");
  if(showCorner)labels+=label(w+30,b/2,known?dy+" m":"? m","#90420e");
  if(step===2)labels+=label((a+w)/2,b/2,dx*dy+" m²","#743b09");
  if(split)labels+=label(a/2,h/2,top*height+" m²")+label((a+w)/2,(b+h)/2,dx*side+" m²");
  svg.innerHTML=`<g transform="translate(${x(0)} ${y(0)}) scale(${sign})">${shape}</g>${labels}`;
  caption.textContent=(fresh?"New plan":"Floor plan")+" · How many square metres of carpet do you need?";
  const description=fresh
   ? "L-shaped floor with the bottom left corner missing. Top 10 m, right 7 m, bottom 6 m, left 4 m."
   : "L-shaped floor with the top right corner missing. Bottom 8 m, left 6 m, top 5 m, right 4 m.";
  const prompts=[
   fresh?"Try this one independently. Which lengths do you need?":"A student says 48 m². Ask them to trace the rectangle they measured.",
   `Which length goes with ${top} m to make ${width} m? Which goes with ${side} m to make ${height} m?`,
   `Missing lengths are ${width} − ${top} = ${dx} m and ${height} − ${side} = ${dy} m. Floor area = ${width} × ${height} − ${dx} × ${dy} = ${area} m².`,
   `Add both areas. ${top} × ${height} + ${dx} × ${side} = ${area} m². How do you know they cover the floor exactly once?`
  ];
  svg.setAttribute("aria-label",description+" "+prompts[step]);
  answer.textContent=prompts[step];
  buttons.slice(0,4).forEach((button,i)=>button.setAttribute("aria-pressed",String(i===step)));
  buttons[4].textContent=fresh?"Original plan":"New plan";
 }
 buttons.slice(0,4).forEach((button,i)=>{button.onclick=()=>draw(i);});
 buttons[4].onclick=()=>{fresh=!fresh;draw(0);};
 draw(0);
 return figure;
}

function guideLines(question) {
 const base=deepDives?.questions?.[question.guideFor || question.exampleFor || question.id];
 const plan=question.lessonPlan || (question.guideFor && cardData[question.guideFor]?.lessonPlan);
 const entries=plan ? [...plan,...(base||[])] : base;
 if(!entries?.length)return [];
 const sections=entries.flatMap(part=>part.example ? deepDives.examples[part.example]||[] : [part]);
 const lead=question.answer[question.guideParagraph ?? 0];
 const report=question.report || [];
 const content=question.reportAfterGuide ? [...sections,...report] : [...report,...sections];
 return [{title:question.question}, ...(lead?[{lead}]:[]), ...content];
}
function readGuide(question) {
 return guideLines(question).map(item=>item.title || item.lead || (item.heading ? item.heading.replace(/([^.!?])$/,"$1.") : item));
}
// The example uses a normal reference model, never a student's record or a test norm table.
function scoreModel(initialScore=115){
 const figure=document.createElement("figure");
 figure.className="score-model";
 figure.innerHTML=`<figcaption>Illustration · Mean 100, standard deviation 15</figcaption>
 <svg viewBox="0 0 480 218" role="img" aria-label="Bell curve with the area below the selected score shaded, and an example confidence band on the same scale">
 <path class="area" fill="#aadbd1"/><path class="curve" fill="none" stroke="#14685f" stroke-width="2.5"/>
 <path d="M24 128H456 M240 18V128" stroke="#617585" stroke-dasharray="3 3" fill="none"/>
 <g class="ticks" text-anchor="middle" fill="#274254" font-size="15"></g>
 <path class="marker" stroke="#193e5f" stroke-width="2" fill="none"/>
 <g class="band" fill="#173c5a" font-size="15" text-anchor="middle">
 <path class="bounds" stroke="#173c5a" stroke-width="3"/><circle cy="178" r="5"/>
 <text class="lower" y="207" text-anchor="end"/><text class="upper" y="207" text-anchor="start"/>
 </g></svg>
 <label>Example score <input type="range" min="70" max="130" value="115" step="1"></label>
 <label>Margin either side <input type="range" min="3" max="12" value="6" step="1"></label>
 <output aria-live="polite"></output>
 <small>Shading shows the share below the score. The bar shows uncertainty around one estimate. For a real student, use the band printed on the report.</small>`;
 const find=selector=>figure.querySelector(selector);
 const x=v=>240+4.8*(v-100), y=v=>128-108*Math.exp(-.5*((v-100)/15)**2);
 const path=stop=>Array.from({length:stop-54},(_,i)=>(i?"L":"M")+x(55+i)+" "+y(55+i)).join(" ");
 find(".curve").setAttribute("d",path(145));
 for(let v=70;v<=130;v+=15){
  const tick=document.createElementNS("http://www.w3.org/2000/svg","text");
  tick.setAttribute("x",x(v));tick.setAttribute("y",149);tick.textContent=v;
  find(".ticks").append(tick);
 }
 const [score,margin]=figure.querySelectorAll("input");
 score.value=String(initialScore);
 function draw(){
  const v=score.valueAsNumber, m=margin.valueAsNumber, low=x(v-m), high=x(v+m);
  find(".area").setAttribute("d",path(v)+" L"+x(v)+" 128H24Z");
  find(".marker").setAttribute("d","M"+x(v)+" "+y(v)+"V128");
  find(".bounds").setAttribute("d","M"+low+" 169v18m0 -9H"+high+"m0 -9v18");
  find("circle").setAttribute("cx",x(v));
  for(const [name,n] of [["lower",v-m],["upper",v+m]]){
   const el=find("."+name);el.setAttribute("x",x(n));el.textContent=n;
  }
  // Integrate the standard normal density using midpoint rectangles.
  let share=0;
  for(let z=-6+.0005;z<(v-100)/15;z+=.001)share+=.001*Math.exp(-.5*z*z)/Math.sqrt(2*Math.PI);
  find("output").textContent="Score "+v+" · About "+Math.round(share*100)+"% below · Band "+(v-m)+"–"+(v+m);
 }
 figure.addEventListener("input",draw);draw();
 return figure;
}

function interceptGraph(){
 const figure=document.createElement("figure");
 figure.className="score-model";
 figure.innerHTML=`<figcaption>For y = 2x + c, predict what happens when c changes from 2 to 5.</figcaption>
  <svg viewBox="0 0 380 272" role="img"></svg>
  <label>Intercept c <input type="range" min="-3" max="6" step="1" value="2"></label>
  <output aria-live="polite"></output>`;
 const svg=figure.querySelector("svg"), slider=figure.querySelector("input"), result=figure.querySelector("output");
 const x=n=>190+40*n, y=n=>168-19*n;
 const line=c=>{
  // Intersect y = 2x + c with the visible rectangle.
  const left=Math.max(-4,(-4-c)/2), right=Math.min(4,(8-c)/2);
  return "M"+x(left)+" "+y(2*left+c)+"L"+x(right)+" "+y(2*right+c);
 };
 let grid='<g fill="#193548" font-size="12" text-anchor="middle">';
 for(let i=-4;i<=4;i++){
  grid+=`<path d="M${x(i)} 16V244" stroke="${i?"#d5e0e6":"#445b69"}"/><text x="${x(i)}" y="260">${i}</text>`;
 }
 for(let i=-4;i<=8;i++){
  grid+=`<path d="M30 ${y(i)}H350" stroke="${i?"#d5e0e6":"#445b69"}"/><text x="15" y="${y(i)+4}">${i}</text>`;
 }
 svg.innerHTML=grid+`<text x="365" y="172">x</text><text x="204" y="12">y</text></g>
  <path d="${line(2)}" stroke="#234d68" stroke-width="2.5" stroke-dasharray="6 4"/>
  <path class="variable-line" stroke="#087464" stroke-width="3"/>
  <circle cx="190" r="4.5" fill="#087464"/>`;
 function draw(){
  const c=slider.valueAsNumber, shift=c-2;
  svg.querySelector(".variable-line").setAttribute("d",line(c));
  svg.querySelector("circle").setAttribute("cy",y(c));
  const equation="y = 2x"+(c>0?" + "+c:c<0?" − "+Math.abs(c):"");
  const change=shift===0?"The two lines coincide.":`The solid line is ${Math.abs(shift)} unit${Math.abs(shift)===1?"":"s"} ${shift>0?"above":"below"} the dashed line at every x. Both slopes are 2.`;
  result.textContent=equation+". "+change;
  svg.setAttribute("aria-label","Original line y = 2x + 2. "+result.textContent);
 }
 slider.addEventListener("input",draw);
 draw();
 return figure;
}

function rainfallComparison(){
 const figure=document.createElement("figure");
 figure.className="score-model";
 figure.innerHTML=`<figcaption>Same rainfall, different weeks · illustrative data</figcaption>
  <svg viewBox="0 0 430 183" role="img"></svg>
  <label>Weekly total (mm) <input type="range" min="5" max="40" step="5" value="20"></label>
  <output aria-live="polite"></output>`;
 const svg=figure.querySelector("svg"), total=figure.querySelector("input");
 function draw(){
  const mm=Number(total.value);
  const pattern=[[0,0,mm,0,0,0,0],[mm/5,mm/5,0,mm/5,mm/5,0,mm/5]];
  const label=(x,y,t)=>`<text x="${x}" y="${y}">${t}</text>`;
  let bars='<g text-anchor="middle" fill="#183a50" font-size="15">';
  pattern.forEach((week,w)=>{
   const left=8+215*w;
   bars+=label(left+98,18,w?"Week B · five wet days":"Week A · one wet day");
   bars+=`<path d="M${left} 150h196" stroke="#738e9b"/>`;
   week.forEach((rain,i)=>{
    const x=left+14+28*i, h=rain*2.7;
    bars+=label(x,170,"MTWTFSS"[i]);
    if(rain)bars+=`<rect x="${x-10}" y="${150-h}" width="20" height="${h}" fill="${w?"#11685b":"#295675"}"/>`+label(x,144-h,rain);
   });
  });
  svg.innerHTML=bars+"</g>";
  svg.setAttribute("aria-label",`Daily rain in millimetres. Week A, ${pattern[0].join(", ")}. Week B, ${pattern[1].join(", ")}.`);
  figure.querySelector("output").textContent=`Each week · ${mm} mm on 2 hectares = ${(mm*20000).toLocaleString("en-IE")} litres`;
 }
 total.addEventListener("input",draw);
 draw();
 return figure;
}

// The answer stays hidden while the student estimates. The same eight fills
// a different proportion of the line when its endpoint changes.
function numberSenseLine(){
 const figure=document.createElement("figure");
 figure.className="score-model";
 figure.innerHTML=`<figcaption>Where would you put eight?</figcaption>
  <label>End of the line <select><option>10</option><option>20</option></select></label>
  <svg viewBox="0 0 400 82" role="img"></svg>
  <label>Move the marker <input type="range" min="0" max="10" value="5" step="1"></label>
  <button type="button" class="dive-back" aria-pressed="false">Show eight counters</button>
  <output aria-live="polite"></output>`;
 const svg=figure.querySelector("svg"), end=figure.querySelector("select");
 const marker=figure.querySelector("input"), button=figure.querySelector("button");
 const result=figure.querySelector("output");
 let revealed=false;
 function draw(){
  const max=Number(end.value), n=marker.valueAsNumber, unit=360/max;
  const x=value=>20+unit*value;
  let picture='<path d="M20 39H380" fill="none" stroke="#193e55" stroke-width="2"/>';
  for(let i=0;i<=max;i++){
   const major=i%(max/2)===0;
   if(major||revealed)picture+='<path d="M'+x(i)+' 39v'+(major?12:6)+'" stroke="#193e55" stroke-width="2"/>';
   if(major)picture+='<text x="'+x(i)+'" y="69">'+i+'</text>';
  }
  picture+='<path d="M'+x(n)+' 36l-8 -14h16Z" fill="#a54b13"/>';
  if(revealed){
   picture+='<path d="M20 39H'+x(8)+'" stroke="#087464" stroke-width="5"/><circle cx="'+x(8)+'" cy="39" r="5" fill="#087464"/>';
   // Two rows of five per frame. Each frame spans ten units of the line.
   for(let i=0;i<max;i++){
    const cx=20+unit*(10*Math.floor(i/10)+2*(i%5)+1), cy=i%10<5?94:126;
    picture+='<rect x="'+(cx-unit+1)+'" y="'+(cy-15)+'" width="'+(unit*2-2)+'" height="30" fill="white" stroke="#68828f"/>';
    if(i<8)picture+='<circle cx="'+cx+'" cy="'+cy+'" r="10" fill="#087464"/>';
   }
  }
  const cue='The marker is at '+n+' on a line from 0 to '+max+'.';
  svg.setAttribute("viewBox","0 0 400 "+(revealed?148:80));
  svg.setAttribute("aria-label",cue+(revealed?" Eight counters are grouped as five and three.":""));
  svg.innerHTML='<g font-size="16" fill="#193e55" text-anchor="middle">'+picture+'</g>';
  marker.setAttribute("aria-valuetext",cue);
  button.setAttribute("aria-pressed",String(revealed));
  button.textContent=revealed?"Hide counters":"Show eight counters";
  const delta=Math.abs(n-8);
  const position=n===8?"The marker is on eight.":'Move '+delta+(delta===1?' step':' steps')+(n<8?' right.':' left.');
  result.textContent=revealed?position+(max===10?' Five and three make eight. Two spaces are empty.':' Eight is two short of the midpoint, ten.'):
   'Estimate first. Is eight to the left or right of '+(max/2)+'?';
 }
 marker.addEventListener("input",draw);
 end.addEventListener("change",()=>{
  marker.max=end.value;
  marker.value=String(Number(end.value)/2);
  revealed=false;
  draw();
 });
 button.addEventListener("click",()=>{revealed=!revealed;draw();});
 draw();
 return figure;
}

function intervalScale(){
 const figure=document.createElement("figure");
 figure.className="score-model";
 figure.innerHTML=`<figcaption>How much is one space worth?</figcaption>
  <label>Scale <select><option>Measuring cylinder</option><option>Thermometer</option></select></label>
  <svg viewBox="0 0 360 162" role="img"></svg>
  <button type="button" class="dive-back" aria-pressed="false">Show the intervals</button>
  <output aria-live="polite"></output>`;
 const svg=figure.querySelector("svg"), select=figure.querySelector("select");
 const button=figure.querySelector("button"), result=figure.querySelector("output");
 let show=false;
 function draw(){
  const temp=select.selectedIndex===1;
  const start=temp?10:20, count=temp?5:4, target=temp?2:3, units=temp?"°C":"mL";
  const step=20/count, y=i=>141-120*i/count;
  let picture='<path d="M158 21V141" stroke="#193e55" stroke-width="3"/>';
  for(let i=0;i<=count;i++){
   const val=start+i*step;
   picture+='<path d="M144 '+y(i)+'h28" stroke="#193e55" stroke-width="2"/>';
   if(!i||i===count||show)picture+='<text x="135" y="'+(y(i)+5)+'" text-anchor="end">'+val+' '+units+'</text>';
   if(show&&i<count)picture+='<text fill="#087464" x="178" y="'+(y(i+.5)+5)+'">+'+step+'</text>';
  }
  picture+='<path d="M178 '+y(target)+'l11 -6v12Z" fill="#a54b13"/><text x="202" y="'+(y(target)+5)+'">'+(show?(start+step*target)+' '+units:'?')+'</text>';
  svg.innerHTML='<g font-size="15" fill="#193e55">'+picture+'</g>';
  const prompt='From '+start+' to '+(start+20)+' '+units+' in '+count+' equal spaces. Read the '+(temp?'second':'third')+' mark above '+start+'.';
  const answer='20 ÷ '+count+' = '+step+' '+units+' per interval. '+start+' + '+target+' × '+step+' = '+(start+step*target)+' '+units+'.';
  svg.setAttribute("aria-label",prompt+(show?' '+answer:''));
  button.setAttribute("aria-pressed",String(show));
  button.textContent=show?'Hide the intervals':'Show the intervals';
  result.textContent=show?answer:prompt;
 }
 select.addEventListener("change",()=>{show=false;draw();});
 button.addEventListener("click",()=>{show=!show;draw();});
 draw();
 return figure;
}

function supportGraph(kind){
 const scores=kind==="scores";
 const figure=document.createElement("figure");
 figure.className="score-model";
 const title=document.createElement("figcaption");
 title.textContent=scores?"Ten players · Who qualifies?":"Distance from the start · A walk in three stages";
 const canvas=document.createElementNS("http://www.w3.org/2000/svg","svg");
 canvas.setAttribute("viewBox","0 0 400 240");
 canvas.setAttribute("role","img");
 const label=document.createElement("label");
 const toggle=document.createElement("input");
 toggle.type="checkbox";
 toggle.style.flex="none";
 label.append(toggle,scores?"Change “at least 12” to “more than 12”":"Show the rise and run on the last section");
 const output=document.createElement("output");
 output.setAttribute("aria-live","polite");
 figure.append(title,canvas,label,output);
 function draw(){
  const on=toggle.checked;
  const scale=scores?32:16;
  let svg='<g font-size="14" fill="#15394c" text-anchor="middle">';
  const text=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>';
  svg+=text(111,19,scores?"Number of players":"Distance (metres)");
  for(let i=0;i<6;i++){
   const y=192-i*32;
   svg+=text(24,y+5,scores?i:i*2)+'<path d="M42 '+y+'H372" stroke="#bccdd5"/>';
   if(!scores)svg+=text(46+64*i,213,i);
  }
  svg+=text(209,235,scores?"Score (points)":"Time (minutes)");
  if(scores){
   [3,2,5].forEach((n,i)=>{
    const x=100+108*i,y=192-n*scale,chosen=i===2||i===1&&!on;
    svg+='<rect x="'+(x-32)+'" y="'+y+'" width="64" height="'+n*scale+'" fill="'+(chosen?'#086859':'#d6dfe5')+'"/>'+text(x,213,[10,12,15][i])+'<text x="'+x+'" y="'+(y+22)+'" fill="'+(chosen?'white':'#15394c')+'">'+n+(chosen?' ✓':'')+'</text>';
   });
   output.textContent=on?"More than 12 excludes both players on 12. Five out of ten qualify (50%).":"At least 12 includes both players on 12. Seven out of ten qualify (70%).";
   canvas.setAttribute("aria-label","Three players scored 10, two scored 12 and five scored 15. "+output.textContent);
  }else{
   svg+='<path d="M46 192L174 128H238L366 32" fill="none" stroke="#086859" stroke-width="4"/>';
   for(const [x,y] of [[46,192],[174,128],[238,128],[366,32]])svg+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="#15394c"/>';
   if(on)svg+='<path d="M238 128H366V32" fill="none" stroke="#a54b13" stroke-width="2.5" stroke-dasharray="5 3"/>'+text(302,150,"2 min")+text(342,95,"6 m");
   output.textContent=on?"The walker covers 6 metres in 2 minutes. The speed is 3 metres per minute.":"When did the walker stop? Which moving section was faster?";
   canvas.setAttribute("aria-label","Distance starts at zero, reaches 4 metres after 2 minutes, stays there until minute 3 and reaches 10 metres at minute 5. "+output.textContent);
  }
  canvas.innerHTML=svg+"</g>";
 }
 toggle.addEventListener("change",draw);
 draw();
 return figure;
}

function addGuide(extras,question,dive) {
 const lines=guideLines(question);
 if(!lines.length)return;
 const guide=document.createElement("section");
 guide.className="dive-guide";
 guide.setAttribute("aria-label",question.report ? question.question : "In Depth");
 const bar=document.createElement("div");
 bar.className="dive-bar";
 const audio=document.createElement("button");
 audio.type="button";audio.className="dive-play";audio.textContent=question.report ? "Listen to report" : "Listen to the guide";
 audio.addEventListener("click",()=>listenAnswer(question,"dive",audio));
 const duration=document.createElement("span");
 const words=readGuide(question).join(" ").trim().split(/\s+/).length;
 duration.textContent="About "+Math.max(1,Math.round(words/125))+" min at 1×";
 bar.append(audio,duration);
 if(question.report){
  const years=document.createElement("button");
  years.type="button";years.textContent="2012–2027 timeline";
  years.onclick=()=>{
   const title=guide.querySelector("[data-history-start]");
   if(title){title.focus({preventScroll:true});title.scrollIntoView({block:"center"});}
  };
  bar.append(years,questionLink(question.guideFor));
 }
 guide.append(bar);
 for(const line of lines){
  const node=document.createElement(line.title ? "h3" : line.lead ? "blockquote" : line.heading ? "h4" : "p");
  node.dataset.guideLine="";
  if(line.lead){
   // Use the spoken answer itself for the text, signposts and audio.
   const i=question.guideParagraph ?? 0;
   node.className="guide-anchor";
   node.textContent=line.lead;
   node.setAttribute("aria-label","From your answer");
   renderSignpostedLine(node,question,i);
  }else node.textContent=line.title || line.heading || line;
  if(question.report && line.heading && line===deepDives.questions[question.guideFor][0]){
   node.dataset.historyStart="";node.tabIndex=-1;
  }
  if(line.heading && line.jump){
   const jump=document.createElement("button");
   jump.type="button";jump.className="dive-back";jump.textContent=line.jump;
   jump.title=line.heading;node.tabIndex=-1;
   jump.onclick=()=>{node.focus({preventScroll:true});node.scrollIntoView({block:"center"});};
   bar.append(jump);
  }
  guide.append(node);
  if(line.graph==="factor-tiles")guide.append(factorTiles());
  else if(line.graph==="cat4-plan")guide.append(cat4FloorPlan());
  else if(line.graph==="standard-score")guide.append(scoreModel(100));
  else if(line.graph==="number-sense")guide.append(numberSenseLine());
  else if(line.graph==="intervals")guide.append(intervalScale());
  else if(line.graph==="intercept")guide.append(interceptGraph());
  else if(line.graph==="rainfall")guide.append(rainfallComparison());
  else if(line.graph)guide.append(supportGraph(line.graph));
  if(line.links){
   const links=document.createElement("div");
   links.className="study-links";
   for(const [label,url] of line.links){
    if(!url.startsWith("https://"))continue;
    const link=document.createElement("a");
    link.href=url;
    link.textContent=label;
    link.target="_blank";
    link.rel="noopener";
    links.append(link);
   }
   guide.append(links);
  }
  if(line.source==="dyslexia"||line.source==="dcd"){
   const source=document.createElement("a");
   const dys=line.source==="dyslexia";
   source.href=dys?"https://dyslexia.ie/wp-content/uploads/2021/09/Factsheets-for-second-level-school-2021.pdf#page=3":"https://www.nhs.uk/conditions/developmental-coordination-disorder-dyspraxia/";
   source.textContent=dys?"Dyslexia Ireland · Second-level factsheets (PDF, p. 3)":"NHS · Developmental coordination disorder";
   source.target="_blank";
   source.rel="noopener";
   guide.append(source);
  }
  if(line.lead && ["assessment-confidence","assessment-cat4-percentile"].includes(question.id))guide.append(scoreModel());
 }
 const back=document.createElement("button");
 back.type="button";back.className="dive-back";back.textContent=question.report ? "Open the interview answer" : "Back to answer";
 back.addEventListener("click",()=>{
  if(question.guideFor)return goToQuestion(questionById.get(question.guideFor));
  dive.click();
  const panel=extras.closest(".answer");
  displayRecallMode(panel,"paragraphs");
  dive.focus({preventScroll:true});
  panel.closest(".card").scrollIntoView({block:"start"});
 });
 guide.append(back);
 extras.prepend(guide);
}

function setupExtraReading(panel,question) {
 const extras=document.createElement("div");extras.className="extra-reading";
 const details=(title,nodes)=>{
  const available=nodes.filter(Boolean);if(!available.length)return;
  const block=document.createElement("details");const label=document.createElement("summary");label.textContent=title;block.append(label);
  for(const node of available){node.hidden=false;block.append(node);}extras.append(block);
 };
 const summary=panel.querySelector(".summary-answer"),long=panel.querySelector(".long-answer");
 if(question.id==="disclosure"&&question.documentSummary?.length){summary.querySelector(".summary-kicker")?.remove();details("Follow-up questions",[summary]);}
 const references=[panel.querySelector(".answer-takeaways"),question.documentSummary?.length&&question.id!=="disclosure"?summary:null,question.longAnswer.length?long:null,panel.querySelector(".policy-source"),panel.querySelector(".case-studies")];
 if(question.star?.length&&!question.starOnly){
  const story=document.createElement("div");story.className="research-star";
  const label=document.createElement("h3");label.textContent="STAR/R example";story.append(label);
  for(const row of question.star){const p=document.createElement("p");const strong=document.createElement("strong");strong.textContent=row.heading+": ";p.append(strong,row.recall);story.append(p);}references.push(story);
 }
 const domain=Array.from(panel.querySelectorAll(".sources")).find(el=>el.textContent.startsWith("Domain: "));
 if(domain)references.unshift(domain);
 const readings=questionReadings(question);
 if(readings.length){
  const linkTo=(ref,label)=>{
   const link=document.createElement("a");
   link.href=ref.href;link.target="_blank";link.rel="noopener";
   link.textContent=label;
   link.setAttribute("aria-label",label+" (highlighted PDF, opens in a new tab)");
   return link;
  };
  const main=readings[0];
  const shortcut=linkTo(main,main.shortLabel || "Read "+main.heading+" · PDF p. "+main.page);
  shortcut.className="highlighted-source";
  shortcut.title=main.source+" · "+main.focus;
  panel.querySelector(".practice-modes").append(shortcut);
  const list=document.createElement("ul");
  list.className="highlighted-reading";
  for(const ref of readings){
   const item=document.createElement("li");
   const page="PDF p. "+ref.page+(ref.printed?" (printed p. "+ref.printed+")":"");
   item.append(linkTo(ref,ref.source+" · "+ref.heading+" · "+page),document.createElement("br"),ref.focus);
   list.append(item);
  }
  references.unshift(list);
 }
 details("Study notes and further reading",references);
 inspectionReading.addShortcuts(panel.querySelector(".practice-modes"), question);
 const dive=document.createElement("button");
 dive.type="button";dive.textContent="In Depth";dive.className="deep-dive-toggle";
 if(question.deepDiveTitle)dive.append(" · "+question.deepDiveTitle);
 extras.id=question.id+"-deep-dive";extras.hidden=true;
 dive.setAttribute("aria-controls",extras.id);dive.setAttribute("aria-expanded","false");
 addGuide(extras,question,dive);
 dive.hidden=!extras.childElementCount;
 dive.addEventListener("click",()=>{
  extras.hidden=!extras.hidden;
  dive.setAttribute("aria-expanded",String(!extras.hidden));
  if(!extras.hidden){
   const audio=extras.querySelector(".dive-play");
   if(!audio)for(const section of extras.children)if(section.tagName==="DETAILS")section.open=true;
   syncAudioControls();
   audio?.focus({preventScroll:true});
   extras.scrollIntoView({block:audio?"start":"nearest"});
  }else if(activePlayback?.questionId===question.id && activePlayback.mode==="dive"){
   pauseListening();
  }
 });
 panel.querySelector(".step-modes").append(dive);
 panel.querySelector(".audio-workbench").before(extras);
}

const competencyTakeaways = {
  "disclosure": {
    "p": [
      "Listen and reassure. Give the student time and their own words; avoid leading questions. Explain who needs to know and what happens next. Support, don’t investigate.",
      "Report to the DLP without delay, or to the deputy if unavailable. Make a factual, signed and dated record; use the child’s words where possible and give it to the DLP.",
      "Share only on a need-to-know basis. At the statutory threshold of harm, make a mandated report to Tusla jointly with the DLP where possible, or independently if necessary."
    ],
    "s": [
      [
        "Confidentiality · §1.1.13",
        "https://assets.gov.ie/static/documents/09fe3ad4/Child_Protection_Procedures_for_Schools_2025.pdf#page=15"
      ],
      [
        "Reporting · §§5.1.1–5.1.6",
        "https://assets.gov.ie/static/documents/09fe3ad4/Child_Protection_Procedures_for_Schools_2025.pdf#page=49"
      ]
    ]
  },
  "safeguarding": {
    "p": [
      "Safeguarding is broader than responding to abuse: stay visible, know your students and pay attention to changes in their usual behaviour.",
      "Know the school’s Child Safeguarding Statement, risk assessment and who the DLP and deputy are.",
      "Act on concerns without waiting for a disclosure. Follow the school procedure and preserve confidentiality."
    ],
    "s": [
      [
        "Safeguarding and child protection · §1.2",
        "https://assets.gov.ie/static/documents/09fe3ad4/Child_Protection_Procedures_for_Schools_2025.pdf#page=16"
      ]
    ]
  },
  "positive": {
    "p": [
      "Classroom prevention: welcome students, practise routines and put a starter on the board with more than one way in. Match scaffolding to the needs in the room without lowering the challenge.",
      "The subject teacher handles routine incidents. Record concerns factually and use the school’s referral ladder when behaviour persists or escalates.",
      "On report: agree clear targets and coordinate across lessons. Keep the student’s dignity and give them a fresh chance in each class."
    ],
    "s": [
      [
        "National guidelines · §8.3",
        "https://www.tusla.ie/uploads/content/guidelines_school_codes_eng.pdf#page=55"
      ],
      [
        "NEPS · Blank Student Target Sheet",
        "https://oide.ie/wp-content/uploads/2024/01/COS-PP-Resource-pack.pdf#page=57"
      ]
    ]
  },
  "bullying": {
    "p": [
      "Know who receives concerns under the school’s Bí Cineálta policy. Respond promptly and record facts; use the school’s agreed process.",
      "Involve parents early, agree actions and support for the students involved, and review whether the behaviour has stopped.",
      "Use the Code of Behaviour for behaviour that does not meet the bullying definition. Escalate child protection concerns through the safeguarding procedure."
    ]
  },
  "student-support-file": {
    "p": [
      "File = confidential record over time. Plan = the agreed goals and supports.",
      "Review the student’s goals and what has already been tried. Agree a practical target with the student and support team, and check it in an ordinary lesson.",
      "Record the support used, what changed, and the next step so colleagues can build on what worked."
    ],
    "s": [
      [
        "Literacy and numeracy target examples",
        "https://ronandownes.github.io/aen/#learning-support-targets"
      ],
      [
        "Department · Student Support File Guidelines",
        "https://assets.gov.ie/static/documents/student-support-file-guidelines.pdf"
      ]
    ]
  },
  "aen": {
    "p": [
      "Start with difficulty and need, not diagnosis. Ask the student what gets in the way and review the plan.",
      "Keep the learning goal. Offer a familiar first move, a clearer layout or a different way to show understanding, depending on the barrier.",
      "Check what the student can do on a fresh task and record what worked."
    ],
    "s": [
      [
        "Learning support targets",
        "https://ronandownes.github.io/aen/#learning-support-targets"
      ]
    ]
  },
  "learning-support": {
    "p": [
      "Agree a target for one skill, not a broad label. Use a short task to see what the student already does with their usual supports.",
      "Separate subject understanding from the barrier. A student can explain historical evidence orally while working separately on decoding or writing.",
      "Check the target on fresh work in class and review with the student and the team."
    ],
    "s": [
      [
        "Maths, History and Geography target examples",
        "https://ronandownes.github.io/aen/#learning-support-targets"
      ]
    ]
  },
  "parent-teacher-meeting": {
    "p": [
      "Prepare one strength, one priority and a piece of student work that shows why.",
      "Ask for the parent’s perspective before agreeing a practical next step.",
      "Agree how you’ll check progress, record the agreement through the school’s system and follow up."
    ]
  },
  "primary-to-post-primary-maths": {
    "p": [
      "Use the Primary Mathematics Toolkit to trace the concept back. A progression continuum suggests possible prior learning.",
      "Ask for an explanation. “Three tens and three fours” shows the distributive law at work.",
      "Connect the student’s arithmetic to the notation. Check the same idea independently with new numbers."
    ]
  }
};
function addStudyTakeaways(panel, question) {
 const brief = Object.hasOwn(competencyTakeaways,question.id)?competencyTakeaways[question.id]:null;
 const sourceSummary = !brief && question.documentSummary?.length;
 const notes = brief?.p || (sourceSummary
  ? question.documentSummary.slice(0,4).flatMap(entry=>(entry.points||[]).slice(0,1))
  : question.rows.slice(0,4).map(([heading,recall])=>heading+": "+recall));
 if (!notes.length) return;
 const detail=document.createElement("details");
 detail.className="answer-takeaways";
 detail.style.cssText="margin:.65rem 0 1rem;padding:.65rem .85rem;border:1px solid var(--line,#ccd9d0);border-radius:8px";
 const title=document.createElement("summary");
 title.textContent="What I need to know";title.style.cssText="cursor:pointer;font-weight:650";
 const label=document.createElement("p");label.className="sources";
 label.textContent=brief||sourceSummary?"Study brief · not the official text":"Practice cues · not a policy summary";
 const list=document.createElement("ul");
 for(const note of notes){ const li=document.createElement("li");li.textContent=note;list.append(li); }
 detail.append(title,label,list);
 const seen=new Set(), links=document.createElement("p");links.className="sources";
 for(const [text,href] of [...(brief?.s||[]),[question.sourceLabel||"Source",question.sourceHref]]){
  if(!href||seen.has(href))continue;
  try{const u=new URL(href);if(u.protocol!=="https:")continue;seen.add(href);
   const a=document.createElement("a");a.href=u.href;a.target="_blank";a.rel="noopener";a.textContent=text;
   if(links.childNodes.length)links.append(" · ");links.append(a);
  }catch{}
 }
 if(links.childNodes.length)detail.append(links);
 panel.querySelector(".practice-modes").before(detail);
}

function prepareAnswer(card, question) {
 const panel = card.querySelector(".answer");
 const recordId = question.id + "-record";
 const audioId = question.id + "-recording";
 panel.innerHTML = `
   <div class="question-heading"><p class="full-question"></p><a class="edit-card" target="_blank" rel="noopener">Edit in GitHub</a></div>
   <div class="toolbar practice-modes" role="group" aria-label="Answer practice">
    <div class="mode-group step-modes" role="group" aria-label="Step-by-step practice"></div>
    <div class="mode-group reading-modes" role="group" aria-label="Reading and recall"></div>
    <button type="button" class="notes-toggle" aria-haspopup="dialog" aria-expanded="false" aria-controls="${question.id}-notes">Notes</button>
   </div>
   <div class="blank-cue" hidden><div class="toolbar"><button type="button" class="blank-next">Show first heading</button><button type="button" class="blank-reset" hidden>Start over</button></div><p class="blank-current" role="status" aria-live="polite" aria-atomic="true"></p></div>
   <section class="step-recall" aria-label="Step-by-step recall" hidden>
    <div class="step-recall-header">
     <p class="step-position" role="status" aria-atomic="true"><strong class="step-count"></strong><span class="visually-hidden step-announcement"></span></p>
     <span class="step-hint"></span>
     <div class="toolbar step-controls" role="group" aria-label="Navigate recall steps">
      <button type="button" class="step-prev" hidden title="Previous signpost">← Back</button>
      <button type="button" class="step-next" hidden>Reveal next →</button>
      <button type="button" class="step-all" aria-pressed="false" hidden>Show all headings</button>
      <button type="button" class="step-reset" aria-label="Start over" title="Start over">Start over</button>
     </div>
    </div>
    <ol class="step-list"></ol>
   </section>
   <div class="short-answer answer-text" hidden></div><div class="long-answer answer-text" hidden></div><div class="summary-answer answer-text" hidden></div>
   <dialog class="cue-notes" id="${question.id}-notes" aria-labelledby="${question.id}-notes-heading">
    <div class="notes-heading">
     <label id="${question.id}-notes-heading" for="${question.id}-note-text">Notes · <span></span></label>
     <button type="button" class="close-notes">Close</button>
    </div>
    <p class="note-question"></p>
    <textarea class="note-text" id="${question.id}-note-text" rows="6" autofocus spellcheck="true" placeholder="Paste a quote, type or dictate. Include the document and page."></textarea>
    <div class="note-hint">To dictate on Windows, press <kbd>Win</kbd> + <kbd>H</kbd> in the box. Voice typing uses an online service. Leave out personal details.</div>
    <div class="note-actions">
     <select class="note-source" aria-label="Insert a source and page into notes"><option value="">Insert source and page…</option></select>
     <button type="button" class="copy-rewrite">Copy for ChatGPT</button>
    </div>
    <textarea class="manual-copy" readonly rows="3" hidden aria-label="Rewrite request to copy"></textarea>
    <small role="status"></small>
    <small>Copy includes this question, answer and notes. Nothing is sent automatically.</small>
   </dialog>
   <div class="audio-workbench" role="group" aria-label="Playback, recording and downloads" tabindex="0">
   <div class="toolbar practice-actions" role="group" aria-label="Audio and recording">
    <span class="audio-row" data-audio-kind="speech"><button type="button" data-action="listen" aria-label="Play answer" title="Play answer">Play</button><button type="button" data-action="listen-headings" aria-label="Play headings" title="Play headings">▶ ≡</button><button type="button" data-action="pause-listening" hidden>Pause</button><button type="button" data-action="continue-listening" hidden>Play</button><button type="button" data-action="stop-listening" disabled>Stop</button></span>
    <label class="practice-speed">Speed <select class="card-audio-speed" aria-label="Playback speed"><option value=".5">0.5×</option><option value=".75">0.75×</option><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>
    <button type="button" class="record-toggle" id="${recordId}" data-action="record" aria-label="Record" title="Record">Record</button>
    <span class="mic-meter" aria-hidden="true" hidden title="Live microphone level"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
   </div>
   <div class="recording-panel" id="${audioId}"><button type="button" class="clear-takes" hidden>Clear recordings</button><div class="recording-takes" aria-label="Recorded answers"></div><p class="recording-status" role="status"></p></div>
   <div class="toolbar practice-secondary" role="group" aria-label="Practice status and full screen">
    <button type="button" data-action="practised">Mark practised</button>
    <button type="button" class="fullscreen-toggle" data-action="question-fullscreen">Full screen question</button>
   </div>
   </div>
  `;
 addStudyTakeaways(panel, question);
 const modes = panel.querySelector(".practice-modes");
 if (question.caseStudies?.length) {
  const reading = document.createElement("details");
  reading.className = "case-studies";
  const label = document.createElement("summary");
  label.textContent = `Published stories (${question.caseStudies.length})`;
  const list = document.createElement("ul");
  for (const study of question.caseStudies) {
   const item = document.createElement("li");
   const title = document.createElement("strong");
   title.textContent = study.title;
   const body = document.createElement("p");
   body.textContent = study.description;
   if (study.href?.startsWith("https://")) {
    const link = document.createElement("a");
    link.href = study.href;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = study.source;
    body.append(" ", link);
   }
   item.append(title, body);
   list.append(item);
  }
  reading.append(label, list);
  modes.after(reading);
 }
 const conciseBullying=question.id==="bullying";
 const cardModeOrder=question.summarySizes
   ? new Map([...Object.entries(summaryLabels),...[...recallModes].filter(([mode])=>!summaryLabels[mode])])
   : recallModes;
 for (const [mode, label] of cardModeOrder) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.mode = mode;
  if(question.summarySizes && summaryLabels[mode])button.dataset.size=mode;
  button.textContent = label;
  button.title = "Open " + label;
  modes.querySelector(".step-modes").append(button);
 }
 card.querySelector('[data-action="question-fullscreen"]').addEventListener("click", event => toggleQuestionScreen(card, event.currentTarget));
 panel.querySelector(".full-question").textContent = question.question;
 panel.querySelector(".notes-heading label span").textContent = question.cue;
 panel.querySelector(".note-question").textContent = question.question;
 setupCueNotes(panel, question);
 const domain=document.createElement("p");domain.className="sources";domain.style.margin="0 0 12px";domain.textContent="Domain: "+(domainNames.get(question.domain)||question.domain);panel.querySelector(".question-heading").after(domain);
 const edit = panel.querySelector(".edit-card");
 edit.href = "https://github.com/ronandownes/competencies/edit/main/_data/cards/" + encodeURIComponent(question.id) + ".yml";
 edit.setAttribute("aria-label", "Edit " + question.cue + " in GitHub");
 if(question.answer.length)edit.title='In the "answer" text, put **two asterisks** on each side of the words you want in bold.';
 if (question.schoolNote) {
  const note=document.createElement("p");
  note.className="sources";
  note.textContent=question.schoolNote;
  panel.append(note);
 }
 const mark = card.querySelector('[data-action="practised"]');
 let practised = practiceStatus(question.id) === "Practised";
 function updatePracticeButton() {
  mark.textContent = practised ? "Unmark practised" : "Mark practised";
  mark.dataset.practised = String(practised);
  mark.setAttribute("aria-pressed", String(practised));
 }
 updatePracticeButton();
 mark.addEventListener("click", () => {
  practised = !practised;
  try {
   const key = "competencies-status-" + question.id;
   if (practised) localStorage.setItem(key, "Practised");
   else localStorage.setItem(key, "Answer ready");
  } catch {}
  updatePracticeButton();
 });
 const shortAnswer=panel.querySelector(".short-answer");
 renderTypesetAnswer(shortAnswer, question);
 if (question.referenceColumns && question.rows.length) {
  const table=document.createElement("table");
  table.className="reference-table";
  table.setAttribute("aria-label",question.cue);
  const columns=question.referenceColumns.map(label=>`<th scope="col">${escapeHtml(label)}</th>`).join("");
  const rows=question.rows.map(([heading,recall])=>
   `<tr><th scope="row">${escapeHtml(heading)}</th><td>${escapeHtml(recall)}</td></tr>`).join("");
  table.innerHTML=`<thead><tr>${columns}</tr></thead><tbody>${rows}</tbody>`;
  shortAnswer.append(table);
 }
 const summary=panel.querySelector(".summary-answer");
 if(question.documentSummary?.length){
  const label=document.createElement("p");label.className="summary-kicker";label.textContent="Condensed study reference · not the official text";summary.append(label);
  for(const entry of question.documentSummary){
   const section=document.createElement("section");section.className="summary-section";
   const h=document.createElement("h3");h.textContent=entry.heading;h.dataset.summarySpeech="";section.append(h);
   const ul=document.createElement("ul");
   for(const point of entry.points||[]){const li=document.createElement("li");li.textContent=point;li.dataset.summarySpeech="";ul.append(li);}
   section.append(ul);summary.append(section);
  }
 }
 panel.querySelector('[data-mode="summary"]').hidden=conciseBullying||!question.documentSummary?.length;
 const long=panel.querySelector(".long-answer");
 const detailed=question.longAnswer.length?question.blocks.long:question.rows.map(([heading,recall])=>heading+": "+recall);
 if(question.summarySizes){
  const medium=document.createElement("div");
  medium.className="medium-answer answer-text";
  medium.hidden=true;
  shortAnswer.dataset.sheet="paragraphs";
  medium.dataset.sheet="medium";
  long.dataset.sheet="long";
  renderTypesetAnswer(medium,question,"medium");
  renderTypesetAnswer(long,question,"long");
  shortAnswer.before(medium,long);
 }else renderAnswer(long, detailed.length?detailed:question.blocks.short, question.phraseWall || []);
 if(!detailed.length)long.querySelectorAll("[data-answer-line]").forEach((line,i)=>renderSignpostedLine(line,question,i,[]));
 if(!conciseBullying&&Array.isArray(question.phraseWall)&&question.phraseWall.length){
  const wall=document.createElement("details");
  wall.className="phrase-wall";
  wall.innerHTML='<summary>Phrase wall · retrieval practice</summary><div class="phrase-stage"><strong class="phrase-current" aria-live="polite"></strong></div><div class="toolbar phrase-controls"><button type="button" class="phrase-next">Next phrase</button><button type="button" class="phrase-play" aria-pressed="false">Play</button></div>';
  const display=wall.querySelector(".phrase-current"),play=wall.querySelector(".phrase-play"),next=wall.querySelector(".phrase-next");
  const phrases=question.phraseWall.filter(phrase=>typeof phrase==="string"&&phrase.trim());
  let current=0,timer=null;
  function paint(animate=false){
   display.textContent=phrases[current]||"";
   if(animate&&typeof display.animate==="function"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
    display.getAnimations().forEach(animation=>animation.cancel());
    const frames=Math.random()<.5?[{opacity:0,transform:"translateX(28px)"},{opacity:1,transform:"translateX(0)"}]:[{opacity:0,transform:"rotate(-5deg) scale(.93)"},{opacity:1,transform:"rotate(0) scale(1)"}];
    display.animate(frames,{duration:360,easing:"ease-out"});
   }
  }
  function advance(){
   if(phrases.length>1)current=(current+1+Math.floor(Math.random()*(phrases.length-1)))%phrases.length;
   paint(true);
  }
  function stop(){
   if(timer!==null)clearInterval(timer);
   timer=null;play.textContent="Play";play.setAttribute("aria-pressed","false");display.setAttribute("aria-live","polite");
  }
  next.addEventListener("click",advance);
  play.addEventListener("click",()=>{
   if(timer!==null){stop();return;}
   play.textContent="Pause";play.setAttribute("aria-pressed","true");display.setAttribute("aria-live","off");advance();
   timer=setInterval(()=>{if(!wall.open||!wall.isConnected||!wall.getClientRects().length||document.hidden){stop();return;}advance();},3600);
  });
  wall.addEventListener("toggle",()=>{if(!wall.open)stop();});
  paint();
  long.prepend(wall);
 }
 if(question.id==="bi-cinealta-flowchart"){
  const figure=document.createElement("figure");
  figure.style.cssText="margin:1rem 0 1.25rem;max-width:500px";
  const chart=new Image();chart.src="./bi-cinealta-flowchart.svg";chart.width=380;chart.height=676;chart.style.cssText="display:block;width:100%;height:auto";
  chart.alt="Bí Cineálta decision flowchart, from initial report to review. A text equivalent follows.";
  figure.append(chart);panel.querySelector(".short-answer").before(figure);
 }
 if(question.sourceHref || question.studyHref){
  const sources=document.createElement("p");sources.className="sources policy-source";
  if(question.showSourcesInPractice) sources.dataset.showInPractice = "true";
  for(const [url,label] of [[question.sourceHref,question.sourceLabel||"Official source"],[question.studyHref,"Further study"],[question.resourceHref,question.resourceLabel||"Classroom resource"]]){
   if(!url)continue;
   try{const u=new URL(url);if(u.protocol!=="https:")continue;const link=document.createElement("a");link.href=u.href;link.target="_blank";link.rel="noopener";link.textContent=label;if(sources.childNodes.length)sources.append(" · ");sources.append(link);}catch{}
  }
  summary.after(sources);
 }
 const cueBox=panel.querySelector(".blank-cue");
 if (question.recallPrompt) {
  const prompt = document.createElement("p");
  prompt.className = "recall-prompt";
  prompt.textContent = question.recallPrompt;
  cueBox.prepend(prompt);
 }
 const cueNext=cueBox.querySelector(".blank-next"),cueReset=cueBox.querySelector(".blank-reset"),cueCurrent=cueBox.querySelector(".blank-current");
 const blankHeadings=question.signposts.map(mark=>mark.text);
 let blankIndex=-1;
 function paintBlankCue(){
  cueCurrent.textContent=blankIndex<0?"":(blankIndex+1)+" of "+blankHeadings.length+": "+blankHeadings[blankIndex];
  cueNext.textContent=blankIndex<0?"Show first heading":"Show next heading";
  cueNext.disabled=blankIndex>=blankHeadings.length-1;
  cueReset.hidden=blankIndex<0;
  syncQuickPractice(panel);
 }
 cueNext.addEventListener("click",()=>{if(blankIndex+1<blankHeadings.length){blankIndex++;paintBlankCue();if(cueNext.disabled)cueReset.focus();}});
 cueReset.addEventListener("click",()=>{blankIndex=-1;paintBlankCue();cueNext.focus();});
 const shortcuts=document.createElement("p");
 shortcuts.className="answer-source-shortcut";
 for(const [id,indices] of Object.entries(sourceRegistry?.references?.[question.id] || {})){
  const doc=sourceRegistry.documents[id];
  for(const i of indices){
   const passage=doc?.passages?.[i];
   if(!passage?.shortcut) continue;
   const source=document.createElement("a");
   source.href=doc.url.split("#")[0]+"#page="+(passage.originalPage ?? passage.page);
   source.target="_blank";source.rel="noopener";
   source.textContent=passage.shortcut;
   source.title=doc.issuer+" · "+doc.title+" · "+passage.label;
   if(shortcuts.childElementCount) shortcuts.append(" · ");
   shortcuts.append(source);
  }
 }
 if(shortcuts.childElementCount) panel.querySelector(".short-answer").after(shortcuts);
 const advanceStep = setupStepRecall(panel, question);
 panel.querySelector('[data-mode="blank"]').hidden=!blankHeadings.length;
 cueBox.addEventListener("reset-blank-cue",()=>{blankIndex=-1;paintBlankCue();});
 for (const button of modes.querySelectorAll("[data-mode]")) {
  const mode = button.dataset.mode;
  button.addEventListener("click", () => {
   const openDive=panel.querySelector('.deep-dive-toggle[aria-expanded="true"]');
   if(openDive)openDive.click();
   if (mode === panel.dataset.recallMode && stepUnits[mode] && !button.hasAttribute("data-size") && !openDive) advanceStep();
   else displayRecallMode(panel, mode);
  });
 }
 card.querySelector('[data-action="listen"]').addEventListener("click", event => listenAnswer(question, speechModeForPanel(panel), event.currentTarget));
 if(["dyslexia","dyslexia-star"].includes(question.id)){
  const controls=document.createElement("div");
  controls.className="toolbar";
  controls.innerHTML='<button type="button" aria-pressed="false">Larger text</button><button type="button">Read aloud</button><button type="button">Stop reading</button>';
  const [size,read,stop]=controls.children;
  size.onclick=()=>{
   const large=size.getAttribute("aria-pressed")!=="true";
   size.setAttribute("aria-pressed",String(large));
   size.textContent=large?"Standard text":"Larger text";
   for(const el of panel.querySelectorAll(".answer-text,.answer-text p,.answer-text li,.answer-text .support-table,.step-current,.blank-current"))
    el.style.fontSize=large?"1.45rem":"";
  };
  read.onclick=()=>{
   if(!panel.querySelector(".answer-text:not([hidden])")) displayRecallMode(panel,"paragraphs");
   panel.querySelector('[data-action="listen"]').click();
  };
  stop.onclick=()=>panel.querySelector('[data-action="stop-listening"]').click();
  panel.prepend(controls);
 }
 const cardSpeed=panel.querySelector(".card-audio-speed");cardSpeed.value=String(playbackSpeed).replace(/^0\./,".");cardSpeed.addEventListener("change",()=>setPlaybackSpeed(cardSpeed.value));
 card.querySelector('[data-action="listen-headings"]').addEventListener("click", event => listenAnswer(question, "headings", event.currentTarget));
 bindAudioControls(card.querySelector('[data-audio-kind="speech"]'));
 const record=card.querySelector('[data-action="record"]');
 setRecordButton(record,activeRecordingQuestion===question.id && activeRecorder?.state==="recording");
 record.addEventListener("click", () => recordToggle(recordId, audioId, question.id));
 const takesContainer=card.querySelector(".recording-takes");
 panel.querySelector(".clear-takes").addEventListener("click",()=>{
  const takes=[...(recordings.get(question.id)||[])];
  if(takes.length&&!clearingQuestions.has(question.id)&&window.confirm("Delete all "+takes.length+" recording"+(takes.length===1?"":"s")+" for "+question.cue+" from this browser?"))removeTakes(question.id,takes,takesContainer);
 });
 showTakes(takesContainer,question.id);
 const practiseStar = (question.starOnly || question.id==="exceptionally-able") && question.star?.length;
 for(const button of modes.querySelectorAll("[data-mode]")) {
  if (practiseStar && button.dataset.mode === "star") continue;
  if (button.dataset.mode==="blank" && question.recallLabel && question.signposts.length) {
   button.textContent=question.recallLabel;
   button.title=question.recallLabel;
   continue;
  }
  if (!mainModes.has(button.dataset.mode) && !button.hasAttribute("data-size")) button.hidden = true;
 }
 modes.querySelector(".reading-modes").hidden=true;
 if(!question.promptOnly) {
  if(question.signposts.length)addEmphasisControl(modes);
  const actions=document.createElement("div");
  actions.className="answer-print-actions mode-group";
  actions.setAttribute("role","group");
  actions.setAttribute("aria-label","Print and download");
  const print=document.createElement("button");
  print.type="button";print.className="print-answer-link";print.textContent="Print";
  print.addEventListener("click",()=>printAnswerSheet(panel.querySelector("[data-sheet]:not([hidden])") || shortAnswer));
  actions.append(print);
  if(question.printHref){
   const download=document.createElement("a");
   download.className="print-answer-link";download.textContent="Download PDF";
   download.href=question.printHref;download.download="";
   download.setAttribute("aria-label","Download "+question.cue+" PDF");
   actions.append(download);
  }
  modes.append(actions);
 }
 if(question.summarySizes)domain.remove();
 else setupExtraReading(panel,question);
 resources.linkTerms(panel, question);
 if(question.promptOnly)for(const x of panel.querySelectorAll(".mode-group,[data-mode],.audio-row,.deep-dive-toggle"))x.hidden=true;
}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
// Keep the original answer text and its paragraph boundaries. Split only for recall and read-aloud.
function sentenceRanges(question) {
 const paragraphs=question.answer;
 const text=paragraphs.join(" ");
 const segmenter=typeof Intl.Segmenter==="function"?new Intl.Segmenter("en-IE",{granularity:"sentence"}):null;
 let base=0;const ranges=[];
 for(const [paragraph,raw] of paragraphs.entries()){
  let pieces;
  if(segmenter)pieces=Array.from(segmenter.segment(raw),part=>({segment:part.segment,index:part.index}));
  else {
   pieces=[];let from=0;
   for(const match of raw.matchAll(/[.!?…]+["”’)]*(?=\s+|$)/g)){
    const end=match.index+match[0].length;
    pieces.push({segment:raw.slice(from,end),index:from});from=end;
   }
   if(from<raw.length)pieces.push({segment:raw.slice(from),index:from});
  }
  for(const piece of pieces){
   const value=piece.segment.trim();
   if(!value)continue;
   const start=base+piece.index+piece.segment.length-piece.segment.trimStart().length;
   ranges.push({text:value,start,end:start+value.length,paragraph});
  }
  base+=raw.length+1;
 }
 return {text,ranges};
}
function setupStepRecall(panel,question){
 const section = panel.querySelector(".step-recall");
 const list = section.querySelector(".step-list");
 const count = section.querySelector(".step-count");
 const announcement = section.querySelector(".step-announcement");
 const hint = section.querySelector(".step-hint");
 const previous = section.querySelector(".step-prev");
 const next = section.querySelector(".step-next");
 const reset = section.querySelector(".step-reset");
 const showAll = section.querySelector(".step-all");
 let expanded = true;
 const itemsByMode = {
  headings: question.signposts,
  star: (question.star || []).map(({heading, recall}) => ({heading, line: recall})),
  sentences: sentenceRanges(question).ranges.map(part => part.text),
  medium: question.blocks.medium.flatMap(block => blockLines(block).map((line, n) => ({
   line, heading: n === 0 ? block.heading : ""
  })))
 };
 const structuredMedium = question.blocks.medium.some(block => typeof block !== "string");
 const positions = new Map();
 let mode, items, index;
 for (const [name, values] of Object.entries(itemsByMode)) {
  panel.querySelector('[data-mode="' + name + '"]').hidden = values.length === 0;
 }
 function paint() {
  const signposts=mode==="headings";
  const last=index===items.length-1;
  const unit=mode==="medium" && structuredMedium ? "point" : stepUnits[mode];
  const label=recallModes.get(mode);
  showAll.hidden=items.length<2;
  showAll.setAttribute("aria-pressed",String(expanded));
  showAll.textContent=expanded?"Step through":"Show all";
  previous.hidden=next.hidden=!signposts || expanded;
  reset.hidden=signposts && expanded;
  previous.disabled=index===0;
  reset.disabled=!expanded && index===0;
  next.textContent=last?"Show answer":"Reveal next →";
  next.title=last?"Show answer":"Reveal next signpost";
  list.classList.toggle("progressive-signposts",signposts);
  list.style.maxHeight=expanded?"none":"";
  Array.from(list.children).forEach((row,n)=>{
   row.hidden=!expanded && n>index;
   const line=row.firstElementChild;
   if(!expanded && n===index)line.setAttribute("aria-current","step");
   else line.removeAttribute("aria-current");
   if(signposts){
    line.setAttribute("aria-expanded","false");
    row.lastElementChild.hidden=true;
   }
  });
  if(signposts){
   count.textContent=expanded?(items.length===1?"1 signpost":"All "+items.length+" signposts"):"Signpost "+(index+1)+" of "+items.length;
   announcement.textContent=expanded?"":". "+items[index].text;
   hint.textContent="Select a phrase to see it in the answer.";
  }else{
   count.textContent=expanded?label+" · full view":unit[0].toUpperCase()+unit.slice(1)+" "+(index+1)+" of "+items.length;
   announcement.textContent=expanded?"":". "+list.children[index].textContent;
   hint.textContent=expanded?"Press "+label+" again to start at the first "+unit+".":last?"All shown. Press Start over to try again.":"Press "+label+" for the next "+unit+".";
  }
  panel.querySelector('[data-mode="'+mode+'"]').title=signposts?(expanded?"Step through":next.title):hint.textContent;
  panel.dataset.stepIndex = String(index);
  panel.dataset.stepExpanded = String(expanded);

  if(expanded){list.scrollTop=0;syncQuickPractice(panel);return;}
  // Scroll inside the list so the mode button stays under the learner's finger.
  const spaceBelow = document.documentElement.clientHeight - list.getBoundingClientRect().top - 12;
  list.style.setProperty("--step-space", Math.max(112, Math.floor(spaceBelow)) + "px");
  const viewport = list.getBoundingClientRect();
  const line = list.children[index].getBoundingClientRect();
  if (line.top < viewport.top || line.height >= list.clientHeight) list.scrollTop += line.top - viewport.top;
  else if (line.bottom > viewport.bottom) list.scrollTop += line.bottom - viewport.bottom;
  syncQuickPractice(panel);
 }
 function choose(n,fromAudio=false){
  if(!fromAudio&&((activePlayback?.kind==="speech"&&activePlayback.questionId===question.id)||(pausedAudio?.kind==="speech"&&pausedAudio.questionId===question.id)))stopListening();
  index = Math.max(0, Math.min(items.length - 1, n));
  positions.set(mode, index);
  paint();
 }
 function advance() {
  if(expanded){expanded=false;choose(0);return;}
  if(index<items.length-1)choose(index+1);
  else if(mode==="headings"){
   const answer=panel.querySelector('[data-mode="paragraphs"]');
   answer.click();
   answer.focus({preventScroll:true});
  }
 }
 function start(newMode) {
  mode = newMode;
  items = itemsByMode[mode];
  index = mode==="headings"?0:positions.get(mode)||0;
  expanded=true;
  section.dataset.stepKind = mode;
  list.replaceChildren();
  for (const [n, value] of items.entries()) {
   const row = document.createElement("li");
   const button = document.createElement("button");
   button.type = "button";
   button.className = "step-line";
   if (mode === "medium" || mode === "star") {
    if (value.heading) {
     const heading = document.createElement("span");
     heading.className = "step-section-title";
     heading.textContent = value.heading;
     button.append(heading, " ");
    }
    appendAnswerLine(button, value.line);
   } else if(mode==="headings"){
    button.textContent=value.text;
    const context=document.createElement("p");
    context.className="signpost-context";
    context.id=question.id+"-context-"+n;
    context.hidden=true;
    renderSignpostedLine(context,question,value.paragraph,[value]);
    button.setAttribute("aria-controls",context.id);
    button.onclick=()=>{
     context.hidden=!context.hidden;
     button.setAttribute("aria-expanded",String(!context.hidden));
     if(!context.hidden)context.scrollIntoView({block:"nearest"});
    };
    row.append(button,context);
   } else button.textContent = value;
   if(mode!=="headings"){
    button.addEventListener("click", () => {
     if(expanded){expanded=false;choose(n);return;}
     if (n === index) {
      advance();
      list.children[index].firstElementChild.focus({preventScroll:true});
     } else choose(n);
    });
    row.append(button);
   }
   list.append(row);
  }
  paint();
 }
 section.addEventListener("keydown",event=>{
  if(mode!=="headings" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)return;
  if(expanded && ["ArrowRight","ArrowLeft","Home"].includes(event.key)){expanded=false;choose(0);}
  else if(event.key==="ArrowRight")choose(index+1);
  else if(event.key==="ArrowLeft")choose(index-1);
  else if(event.key==="Home")choose(0);
  else return;
  event.preventDefault();
  next.focus({preventScroll:true});
 });
 previous.addEventListener("click",()=>choose(index-1));
 next.addEventListener("click",advance);
 reset.addEventListener("click",()=>{expanded=false;choose(0);if(mode==="headings")next.focus({preventScroll:true});});
 showAll.addEventListener("click",()=>{
  expanded=!expanded;
  choose(0);
  if(mode==="headings" && !expanded)next.focus({preventScroll:true});
 });
 panel.addEventListener("start-recall-steps",event=>start(event.detail));
 panel.addEventListener("recall-speech-position",event=>{
  if(!section.hidden&&event.detail.mode===mode&&Number.isInteger(event.detail.index)&&event.detail.index!==index)choose(event.detail.index,true);
 });
 return advance;
}
function displayRecallMode(panel, mode) {
 const requested=panel.querySelector('[data-mode="'+mode+'"]');
 if(!requested||requested.hidden)mode=panel.querySelector("[data-mode]:not([hidden])")?.dataset.mode;
 if(!mode || mode === panel.dataset.recallMode)return;
 if (activePlayback?.kind==="speech" && activePlayback.questionId===panel.closest(".card")?.id) pauseListening();
 panel.dataset.recallMode=mode;
 for (const button of panel.querySelectorAll("[data-mode]")) {
  const buttonMode = button.dataset.mode;
  button.setAttribute("aria-pressed", String(buttonMode === mode));
  button.title = "Open " + button.textContent;
 }
 panel.querySelector(".short-answer").hidden = mode !== "paragraphs";
 const sized=panel.querySelector("[data-sheet]");
 if(sized){
  for(const sheet of panel.querySelectorAll("[data-sheet]"))sheet.hidden=sheet.dataset.sheet!==mode;
  const emphasis=panel.querySelector(".signpost-emphasis");
  if(emphasis)emphasis.hidden=mode!=="paragraphs" && mode!=="headings";
 }
 const extras=panel.querySelector(".extra-reading");
 if(extras)extras.hidden=true;
 panel.querySelector(".deep-dive-toggle")?.setAttribute("aria-expanded","false");
 const shortcut=panel.querySelector(".answer-source-shortcut");
 if(shortcut)shortcut.hidden=mode!=="paragraphs";
 const printActions=panel.querySelector(".answer-print-actions");
 if(printActions)printActions.hidden=mode!=="paragraphs" && !requested?.hasAttribute("data-size");
 const source=panel.querySelector(".policy-source");
 if(source)source.hidden=false;
 const blankCue=panel.querySelector(".blank-cue");
 blankCue.hidden=mode!=="blank";
 if(!blankCue.hidden)blankCue.dispatchEvent(new Event("reset-blank-cue"));
 const steps=panel.querySelector(".step-recall");
 steps.hidden=!stepUnits[mode] || !!requested?.hasAttribute("data-size");
 if(!steps.hidden)panel.dispatchEvent(new CustomEvent("start-recall-steps",{detail:mode}));
 syncQuickPractice(panel);
 syncAudioControls();
}
function readPausedAudio() {
 try { const p=JSON.parse(localStorage.getItem(audioStorageKey)||"null");
  if(p && typeof p.questionId==="string" && Number.isFinite(p.position) && p.position>=0 &&
    questionById.has(p.questionId) &&
     (p.kind==="take" ? typeof p.takeId==="string" : p.kind==="speech" && ["headings","answer","medium","long","summary","star","dive"].includes(p.mode))) return p;
 } catch {}
 return null;
}
function savePausedAudio(point) {
 pausedAudio=point;
 try { if(point) localStorage.setItem(audioStorageKey,JSON.stringify(point)); else localStorage.removeItem(audioStorageKey); } catch {}
}
const speechStepModes = {headings: "headings", answer: "sentences", medium: "medium", star: "star"};
function paintAudioPosition(state=activePlayback||suspendedPlayback){
 for(const el of document.querySelectorAll(".being-read"))el.classList.remove("being-read");
 if(state?.kind!=="speech" || !Number.isInteger(state.readingIndex))return;
 const card=document.getElementById(state.questionId);if(!card)return;
 const panel=card.querySelector(".answer");
 const stepMode=speechStepModes[state.mode];
 if(stepMode&&panel?.dataset.recallMode===stepMode && !(stepMode==="medium" && panel.querySelector("[data-sheet]"))){
  const index = ["medium","star"].includes(stepMode) ? state.paragraphIndex : state.readingIndex;
  panel.dispatchEvent(new CustomEvent("recall-speech-position",{detail:{mode:stepMode,index}}));
  return;
 }
 const selector = {dive:"[data-guide-line]",answer:".short-answer [data-answer-line]",medium:".medium-answer [data-answer-line]",long:".long-answer [data-answer-line]",summary:".summary-answer [data-summary-speech]"}[state.mode];
 if (selector) card.querySelectorAll(selector)[state.paragraphIndex]?.classList.add("being-read");
}
function syncAudioControls() {
 paintAudioPosition();
 const dock=document.getElementById("audio-dock");
 const p=activePlayback||pausedAudio;
 if(dock){
  dock.hidden=!p;
  document.body.classList.toggle("audio-dock-open",!!p);
  const number=p?.kind==="take"?(recordings.get(p.questionId)||[]).findIndex(take=>take.id===p.takeId)+1:0;
  const title=p&&recordingLabel(p.questionId,number);
  const answerMode = document.getElementById(p?.questionId)?.querySelector(".answer")?.dataset.recallMode;
  const size=questionById.get(p?.questionId)?.summarySizes && summaryLabels[p?.mode==="answer"?"paragraphs":p?.mode];
  const mode=p?.kind==="take"?"":size||({dive:"In Depth",headings:"Signposts",medium:"Further detail",long:"Long notes",summary:"Summary",star:"STAR/R",answer:answerMode==="sentences"?"Sentences":"Paragraphs"})[p?.mode]||"Answer";
  dock.querySelector("#audio-caption").textContent=p?[title,mode,activePlayback?"Playing":"Paused"].filter(Boolean).join(" · "):"";
 }
 for(const group of document.querySelectorAll('#audio-dock,[data-audio-kind]')){
  const id=group.closest(".card")?.id;
  const matches=x=>!!x&&(group===dock||(x.kind===group.dataset.audioKind&&x.questionId===id&&(x.kind!=="take"||x.takeId===group.dataset.takeId)));
  const playing=matches(activePlayback), paused=matches(pausedAudio)&&!activePlayback;
  const speechRow=group.dataset.audioKind==="speech",takeRow=group.dataset.audioKind==="take";
  group.querySelector('[data-action="pause-listening"]').hidden=speechRow||takeRow||!playing;
  group.querySelector('[data-action="continue-listening"]').hidden=speechRow||takeRow||!paused;
  const stop=group.querySelector('[data-action="stop-listening"]');
  stop.hidden=group===dock&&!(playing||paused);
  stop.disabled=speechRow?!(p&&p.questionId===id):!(playing||paused);
  if(speechRow){
   const panel=group.closest(".answer");
   const selected=speechModeForPanel(panel);
   const guideButton=panel.querySelector(".dive-play");
   if(guideButton){
    const section=questionById.get(id)?.report?"report":"the guide";
    guideButton.textContent=(playing&&activePlayback.mode==="dive"?"Pause ":
     paused&&pausedAudio.mode==="dive"?"Resume ":"Listen to ")+section;
   }
   for(const [action,mode,label] of [["listen",selected,"answer"],["listen-headings","headings","headings"]]){
    const button=group.querySelector('[data-action="'+action+'"]');
    const on=playing&&activePlayback.mode===mode, rest=paused&&pausedAudio.mode===mode;
    button.textContent=(on?"Pause":rest?"Resume":"Play")+(action==="listen-headings"?" ≡":"");
    const name=(on?"Pause ":rest?"Resume ":"Play ")+label;
    button.setAttribute("aria-label",name);button.title=name;
    if(action==="listen-headings")button.hidden=selected==="headings";
   }
  }else if(takeRow){
   const button=group.querySelector('[data-action="play-take"]');
   const name=group.querySelector(".recording-name").textContent;
   const action=playing?"Pause":paused?"Resume":"Play";
   button.textContent=playing?"❚❚":"▶";
   button.setAttribute("aria-label",action+" "+name);button.title=action+" "+name;
  }
 }
}
function bindAudioControls(group){
 group.querySelector('[data-action="pause-listening"]').addEventListener("click",()=>pauseListening(true,group));
 group.querySelector('[data-action="continue-listening"]').addEventListener("click",()=>continueListening(group));
 group.querySelector('[data-action="stop-listening"]').addEventListener("click",()=>stopListening(true));
}
function focusPauseAfterPlay(playButton) {
 const group=playButton?.closest("[data-audio-kind]");
 const pause=group?.querySelector('[data-action="pause-listening"]:not([hidden])');
 if(pause?.getClientRects().length)pause.focus({preventScroll:true});
 else playButton?.focus({preventScroll:true});
}
function playbackPoint(state) {
 return {kind:state.kind,questionId:state.questionId,mode:state.mode,takeId:state.takeId,
 position:state.kind==="take"?(state.audio.currentTime||0):state.offset};
}
function pauseListening(moveFocus=false,group=null){
 if(!activePlayback)return;
 const state=activePlayback;
 const point=playbackPoint(state);
 if(state.kind==="speech")point.position=state.sentenceStart??state.offset;
 savePausedAudio(point);
 activePlayback=null;
 suspendedPlayback=state;
 // Chrome's speechSynthesis.pause/resume can stall. Resume by replaying the current sentence instead.
 if(state.kind==="speech")speechSynthesis.cancel();else state.audio.pause();
 syncAudioControls();
 if(moveFocus)group?.querySelector('[data-action="continue-listening"]')?.focus({preventScroll:true});
}
function finishListening(state) {
 if(activePlayback!==state)return;
 activePlayback=null;
 savePausedAudio(null);
 syncAudioControls();
}
function stopListening(restoreFocus=false){
 const state=activePlayback||suspendedPlayback;
 const anchor=state?.playButton;
 activePlayback=null;
 suspendedPlayback=null;
 savePausedAudio(null);
 if(state)state.halt();
 syncAudioControls();
 if(restoreFocus&&anchor?.isConnected)anchor.focus({preventScroll:true});
}
function startListening(state){
 stopListening();
 activePlayback=state;
 syncAudioControls();
}
function audioFeedback(message){
 const caption=document.getElementById("audio-caption");
 if(caption){caption.textContent=message;}
}
async function continueListening(group){
 const p=pausedAudio;
 if(!p||resumingTake)return;
 const suspended=suspendedPlayback;
 if(suspended&&p.kind==="take"&&suspended.kind==="take"&&suspended.questionId===p.questionId&&suspended.takeId===p.takeId){
  suspendedPlayback=null;activePlayback=suspended;savePausedAudio(null);syncAudioControls();
  suspended.audio.play().catch(()=>{if(activePlayback===suspended){finishListening(suspended);recordingStatus(p.questionId,"This take could not be played.");}});
  group?.querySelector('[data-action="pause-listening"]:not([hidden])')?.focus({preventScroll:true});
  return;
 }
 const question=questions.find(q=>q.id===p.questionId);
 if(!question){stopListening();return;}
 if(p.kind==="speech") listenAnswer(question,p.mode,null,p.position);
 else {
  resumingTake=true;
  try {
   let take=recordings.get(p.questionId)?.find(t=>t.id===p.takeId);
   if(!take){await loadStoredTakes().catch(()=>{});take=recordings.get(p.questionId)?.find(t=>t.id===p.takeId);}
   if(pausedAudio!==p)return;
   if(!take){audioFeedback("This recording is no longer available on this browser.");return;}
   playTake(take,p.questionId,null,p.position);
  } finally {resumingTake=false;}
 }
 group?.querySelector('[data-action="pause-listening"]:not([hidden])')?.focus({preventScroll:true});
}
function listenAnswer(question,mode,playButton,position=0) {
 if(!("speechSynthesis" in window)){alert("Read-aloud is not available in this browser.");return;}
 if(playButton&&activePlayback?.kind==="speech"&&activePlayback.questionId===question.id&&activePlayback.mode===mode){pauseListening();playButton.focus({preventScroll:true});return;}
 if(playButton&&pausedAudio?.kind==="speech"&&pausedAudio.questionId===question.id&&pausedAudio.mode===mode){continueListening(playButton.closest(".audio-row"));playButton.focus({preventScroll:true});return;}
 const panel=document.getElementById(question.id)?.querySelector(".answer");
 const view=mode==="answer"?"paragraphs":mode;
 const matchingStep=question.summarySizes && mode==="medium" ? null : speechStepModes[mode];
 if(mode!=="dive"&&panel&&panel.dataset.recallMode!==matchingStep&&panel.dataset.recallMode!==view)displayRecallMode(panel,view);
 let text,ranges;
 if(mode==="headings"){
  const parts=question.signposts.map(mark=>mark.text+".");
  let cursor=0;ranges=parts.map((part,paragraph)=>{const start=cursor;cursor+=part.length+1;return{start,end:cursor-1,paragraph};});
  text=parts.join(" ");
 }else{
  const parts=question.summarySizes && mode==="long"
    ? question.blocks.long.flatMap(block=>blockLines(block).map((text,index)=>
       index===0 && block.heading ? block.heading.replace(/([^.!?])$/,"$1.")+" "+text : text))
    : mode==="dive"?readGuide(question):mode==="star"?(question.star||[]).map(({heading,recall})=>heading+". "+recall):mode==="medium"?question.mediumAnswer:mode==="long"?(question.longAnswer?.length?question.longAnswer:question.rows.map(([h,r])=>h+": "+r)):mode==="summary"?question.documentSummary?.flatMap(section=>[section.heading,...section.points]):question.answer;
  ({text,ranges}=sentenceRanges({answer:parts||[]}));
 }
 if(!ranges.length)return;
 if(playButton&&position===0&&matchingStep&&panel?.dataset.recallMode===matchingStep&&panel.dataset.stepExpanded!=="true"){
  const selected=Number(panel.dataset.stepIndex);
  const firstRange=["medium","star"].includes(mode)?ranges.find(part=>part.paragraph===selected):ranges[selected];
  if(firstRange)position=firstRange.start;
 }
 if(position>=text.length)position=0;
 const state={kind:"speech",questionId:question.id,mode,offset:position,playButton,halt:()=>speechSynthesis.cancel()};
 function speakChunk(from){
  if(activePlayback!==state)return;
  if(from>=text.length){finishListening(state);return;}
  while(from<text.length&&/\s/.test(text[from]))from++;
  if(from>=text.length){finishListening(state);return;}
  const chunkIndex=ranges.findIndex(r=>from>=r.start&&from<r.end);
  const partEnd=ranges[chunkIndex]?.end??text.length;
  state.sentenceStart=ranges[chunkIndex]?.start??from;
  let end=Math.min(partEnd,from+180);
  if(end<partEnd){const slice=text.slice(from,end); const word=slice.lastIndexOf(" "); if(word>35)end=from+word;}
  state.readingIndex=Math.max(0,chunkIndex);state.paragraphIndex=ranges[chunkIndex]?.paragraph??0;paintAudioPosition(state);
  state.offset=from;
  const speech=new SpeechSynthesisUtterance(text.slice(from,end));
  speech.lang="en-IE";speech.rate=.88*playbackSpeed;state.speech=speech;
  speech.onboundary=e=>{if(activePlayback===state&&state.speech===speech&&Number.isFinite(e.charIndex))state.offset=from+e.charIndex;};
  speech.onend=()=>{if(activePlayback===state&&state.speech===speech)speakChunk(end);};
  speech.onerror=()=>{if(activePlayback===state&&state.speech===speech){finishListening(state);recordingStatus(question.id,"Read-aloud could not start. Check that a speech voice is available in your browser.");}};
  speechSynthesis.speak(speech);
 }
 startListening(state);
 focusPauseAfterPlay(playButton);
 if(speechSynthesis.paused) speechSynthesis.resume();
 speakChunk(position);
}
function playTake(take,questionId,playButton,position=0){
 if(playButton&&activePlayback?.kind==="take"&&activePlayback.takeId===take.id){pauseListening();return;}
 if(playButton&&pausedAudio?.kind==="take"&&pausedAudio.takeId===take.id){continueListening(playButton.closest(".recording-take"));return;}
 take.url??=URL.createObjectURL(take.blob);
 const audio=new Audio(take.url);audio.playbackRate=playbackSpeed;
 const state={kind:"take",questionId,takeId:take.id,audio,playButton,halt:()=>audio.pause()};
 if(position>0)audio.addEventListener("loadedmetadata",()=>{if(activePlayback===state)audio.currentTime=Math.min(position,Math.max(0,audio.duration-.05));},{once:true});
 audio.addEventListener("ended",()=>finishListening(state));
 const fail=()=>{
  if(activePlayback!==state)return;
  finishListening(state);
  recordingStatus(questionId,"This take could not be played.");
 };
 audio.addEventListener("error",fail);
 startListening(state);
 focusPauseAfterPlay(playButton);
 audio.play().catch(fail);
}
function setRecordButton(button, recording) {
 if (!button) return;
 const label = recording ? "Stop recording" : "Record";
 button.dataset.recording = String(recording);
 const meter=button.parentElement?.querySelector(".mic-meter");
 if(meter){meter.hidden=!recording;if(!recording){meter.classList.remove("meter-unavailable");for(const bar of meter.children)bar.style.setProperty("--level",".16");}}
 button.textContent = recording ? "Stop rec" : "Record";
 button.setAttribute("aria-label", label);
 button.title = label;
}
function recordingStatus(questionId, message) {
 const status=document.getElementById(questionId+"-recording")?.querySelector(".recording-status");
 if(status) status.textContent=message;
}
function recordingLabel(questionId,number) {
 const cue=questionById.get(questionId)?.cue||questionId;
 return Number.isInteger(number)&&number>0?cue+" "+number:cue;
}
function downloadTake(take,questionId,number) {
 const type=(take.blob.type||"").toLowerCase();
 const extension=type.includes("mp4")||type.includes("aac")?"m4a":type.includes("ogg")?"ogg":type.includes("wav")?"wav":type.includes("mpeg")?"mp3":"webm";
 const cue=(questionById.get(questionId)?.cue||questionId).normalize("NFD").replace(/\p{M}/gu,"").replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"")||"Competency";
 const url=take.url??(take.url=URL.createObjectURL(take.blob));
 const link=document.createElement("a");
 link.href=url;
 link.download=cue+" "+number+"."+extension;
 document.body.append(link);
 link.click();
 link.remove();
}
function showTakes(container,questionId) {
 if(!container)return;
 const takes=recordings.get(questionId)||[];
 const clear=container.parentElement?.querySelector(".clear-takes");
 if(clear)clear.hidden=!takes.length;
 for(const row of Array.from(container.children))if(!takes.some(take=>take.id===row.dataset.takeId))row.remove();
 for(const [index,take] of takes.entries()){
  const number=index+1;
  let row=container.querySelector('[data-take-id="'+take.id+'"]');
  if(!row){
   row=document.createElement("div");
   row.className="recording-take";
   row.dataset.takeId=take.id;row.dataset.audioKind="take";
   row.innerHTML='<span class="recording-name"></span><button type="button" data-action="play-take" title="Play">▶</button><button type="button" data-action="stop-listening" title="Stop" disabled>■</button><button type="button" data-action="download-take" title="Download audio">↓</button><button type="button" data-action="delete-take">Delete</button><button type="button" data-action="pause-listening" hidden>Pause</button><button type="button" data-action="continue-listening" hidden>Continue</button>';
   row.querySelector('[data-action="play-take"]').addEventListener("click",event=>playTake(take,questionId,event.currentTarget));
   row.querySelector('[data-action="download-take"]').addEventListener("click",()=>downloadTake(take,questionId,(recordings.get(questionId)||[]).findIndex(item=>item.id===take.id)+1));
   row.querySelector('[data-action="delete-take"]').addEventListener("click",()=>{
    const number=(recordings.get(questionId)||[]).findIndex(item=>item.id===take.id)+1;
    if(number&&!clearingQuestions.has(questionId)&&window.confirm("Delete "+recordingLabel(questionId,number)+" from this browser?"))removeTakes(questionId,[take],container);
   });
   bindAudioControls(row);
  }
  const name=recordingLabel(questionId,number);
  row.querySelector(".recording-name").textContent=name;
  const download=row.querySelector('[data-action="download-take"]');
  download.setAttribute("aria-label","Download "+name);download.title="Download "+name;
  const stop=row.querySelector('[data-action="stop-listening"]');
  stop.setAttribute("aria-label","Stop "+name);stop.title="Stop "+name;
  if(container.children[index]!==row)container.insertBefore(row,container.children[index]||null);
 }
 syncAudioControls();
}
// Visualise the real microphone input without adding any sound to the speakers.
function createMicrophoneMeter(button){
 const meter=button.parentElement?.querySelector(".mic-meter");
 if(!meter)return {connect(){},stop(){}};
 const bars=Array.from(meter.children);
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 let context=null,source=null,analyser=null,frame=0,stopped=false,lastSample=0;
 let history=bars.map(()=>.16);
 const reduceMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
 const unavailable=()=>{
  if(stopped)return;
  meter.classList.add("meter-unavailable");
  meter.title="Recording is active; live microphone level is unavailable";
 };
 const stop=()=>{
  if(stopped)return;
  stopped=true;
  if(frame)cancelAnimationFrame(frame);
  try{source?.disconnect();}catch{}
  try{analyser?.disconnect();}catch{}
  if(context&&context.state!=="closed")context.close().catch(()=>{});
  meter.classList.remove("meter-unavailable");
  meter.title="Live microphone level";
  for(const bar of bars)bar.style.setProperty("--level",".16");
 };
 // Create the context on the Record click, before the asynchronous microphone permission prompt.
 try{
  if(AudioCtx){
   context=new AudioCtx();
   context.resume().catch(()=>{});
  }else unavailable();
 }catch{unavailable();}
 function connect(stream){
  if(stopped||!context){unavailable();return;}
  try{
   source=context.createMediaStreamSource(stream);
   analyser=context.createAnalyser();
   analyser.fftSize=1024;
   source.connect(analyser);
   const samples=new Float32Array(analyser.fftSize);
   const tick=now=>{
    if(stopped)return;
    if(context.state==="running"&&now-lastSample>=(reduceMotion?110:52)){
     lastSample=now;
     analyser.getFloatTimeDomainData(samples);
     let sum=0;for(const value of samples)sum+=value*value;
     const rms=Math.sqrt(sum/samples.length);
     const db=20*Math.log10(Math.max(rms,1e-7));
     const level=Math.max(.16,Math.min(1,.16+.84*(db+55)/37));
     history.push(level);history.shift();
     bars.forEach((bar,n)=>bar.style.setProperty("--level",history[n].toFixed(3)));
    }
    frame=requestAnimationFrame(tick);
   };
   context.resume().then(()=>{if(!stopped){meter.classList.remove("meter-unavailable");meter.title="Live microphone level";}}).catch(unavailable);
   frame=requestAnimationFrame(tick);
  }catch{unavailable();}
 }
 return {connect,stop};
}
async function recordToggle(buttonId,panelId,questionId) {
 const button=document.getElementById(buttonId);
 if(activeRecorder?.state==="recording") {
  const activeQuestion=activeRecordingQuestion;
  activeRecorder.stop();
  setRecordButton(document.getElementById(activeQuestion+"-record"),false);
  if(activeQuestion!==questionId) recordingStatus(questionId,"Stopped the other recording. Press Record again here.");
  return;
 }
 if(requestingMicrophone) return;
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
  recordingStatus(questionId,"Recording is not supported in this browser.");
  return;
 }
 pauseListening();
 requestingMicrophone=true;
 let localStream;
 const liveMeter=createMicrophoneMeter(button);
 try {
  localStream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(!button.isConnected || button.closest(".answer")?.hidden){liveMeter.stop();localStream.getTracks().forEach(track=>track.stop());return;}
  const captured=[];
  const mediaRecorder=new MediaRecorder(localStream);
  mediaRecorder.ondataavailable=event=>{if(event.data.size)captured.push(event.data);};
  mediaRecorder.onstop=async()=>{
   liveMeter.stop();
   localStream.getTracks().forEach(track=>track.stop());
   if(activeRecorder===mediaRecorder){activeRecorder=null;activeRecordingQuestion=null;}
   setRecordButton(document.getElementById(buttonId),false);
   const blob=new Blob(captured,{type:mediaRecorder.mimeType||"audio/webm"});
   if(!blob.size){recordingStatus(questionId,"No audio was captured.");return;}
   const take={id:crypto.randomUUID(),questionId,createdAt:Date.now(),blob};
   addTake(take);
   showTakes(document.getElementById(panelId)?.querySelector(".recording-takes"),questionId);
   recordingStatus(questionId,"Saving take…");
   try{
    await saveTake(take);
    if(activeRecordingQuestion!==questionId)recordingStatus(questionId,"");
   } catch {
    transientTakeIds.add(take.id);
    if(activeRecordingQuestion!==questionId)recordingStatus(questionId,"This take is available only until you close or reload this page.");
   }
  };
  mediaRecorder.addEventListener("error",()=>{liveMeter.stop();});
  mediaRecorder.start();
  activeRecorder=mediaRecorder;
  activeRecordingQuestion=questionId;
  setRecordButton(button,true);
  liveMeter.connect(localStream);
  recordingStatus(questionId,"Recording…");
 } catch {
  liveMeter.stop();
  localStream?.getTracks().forEach(track=>track.stop());
  recordingStatus(questionId,"The microphone could not start.");
 } finally {
  requestingMicrophone=false;
 }
}
let questionScreen = null;

function clearQuestionScreen(state) {
 if (questionScreen !== state) return;
 questionScreen = null;
 if (state.dialog) {
  if (state.dialog.open) state.dialog.close();
  state.marker.replaceWith(state.card);
  state.dialog.remove();
 }
 state.button.textContent = "Full screen question";
 if (state.card.isConnected) {
  const panel = state.card.querySelector(".answer");
  (panel.hidden ? state.card.querySelector(".question-toggle") : state.button).focus({preventScroll:true});
 }
}

function closeQuestionScreen(card) {
 const state = questionScreen;
 if (!state || (card && state.card !== card)) return;
 if (document.fullscreenElement === state.card) document.exitFullscreen().catch(() => {});
 clearQuestionScreen(state);
}

async function toggleQuestionScreen(card, button) {
 if (questionScreen?.card === card) { closeQuestionScreen(card); return; }
 card.querySelector('.deep-dive-toggle[aria-expanded="true"]')?.click();
 closeQuestionScreen();
 const state = {card, button, dialog:null};
 questionScreen = state;
 button.textContent = "Exit full screen";
 if (card.requestFullscreen) {
  try {
   await card.requestFullscreen();
   if (questionScreen === state) button.focus({preventScroll:true});
   return;
  } catch { /* Use the full-window question view if native full screen is unavailable. */ }
 }
 if (questionScreen !== state || !card.isConnected) return;
 const dialog = document.createElement("dialog");
 if (typeof dialog.showModal !== "function") { clearQuestionScreen(state); return; }
 state.dialog = dialog;
 state.marker = document.createComment("question full screen position");
 card.before(state.marker);
 dialog.className = "question-screen";
 dialog.setAttribute("aria-label", card.querySelector(".question-title").textContent);
 dialog.append(card);
 document.body.append(dialog);
 dialog.addEventListener("close", () => clearQuestionScreen(state), {once:true});
 dialog.showModal();
 button.focus({preventScroll:true});
}

document.addEventListener("fullscreenchange", () => {
 const state = questionScreen;
 if (state && !state.dialog && document.fullscreenElement !== state.card) clearQuestionScreen(state);
});

const fullscreenToggle = document.getElementById("fullscreen-toggle");
const fullscreenStatus = document.getElementById("fullscreen-status");
function updateFullscreenControl() {
 const isFullscreen = Boolean(document.fullscreenElement);
 fullscreenToggle.textContent = isFullscreen ? "Exit full screen" : "Full screen";
 fullscreenToggle.setAttribute("aria-pressed", String(isFullscreen));
 fullscreenToggle.setAttribute("aria-label", isFullscreen ? "Exit full screen" : "Enter full screen");
}
fullscreenToggle.addEventListener("click", async () => {
 try {
  if (document.fullscreenElement) await document.exitFullscreen();
  else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
  else { fullscreenStatus.textContent = "Full screen is not supported in this browser."; return; }
  fullscreenStatus.textContent = document.fullscreenElement ? "Full screen on." : "Full screen off.";
 } catch {
  fullscreenStatus.textContent = "The browser could not enter full screen. Try the browser full-screen shortcut."; 
 }
 updateFullscreenControl();
});
document.addEventListener("fullscreenchange", updateFullscreenControl);
updateFullscreenControl();
