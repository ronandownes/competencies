"use strict";

function blockLines(block) {
 return typeof block === "string" ? [block] : block.points || block.paragraphs || [];
}

function spokenParagraphs(blocks) {
 return blocks.flatMap(blockLines).map(line => typeof line === "string" ? line : line.lead + " " + line.text);
}

const questions = Object.entries(cardData || {}).map(([id, fields]) => {
 const blocks = {short: fields.answer || [], medium: fields.mediumAnswer || [], long: fields.longAnswer || []};
 const answer = spokenParagraphs(blocks.short);
 return {
  ...fields, id, blocks, answer, mediumAnswer: spokenParagraphs(blocks.medium),
  longAnswer: spokenParagraphs(blocks.long), promptOnly: answer.length === 0,
  rows: (fields.headings || []).map(({heading, recall}) => [heading, recall])
 };
});
const questionById = new Map(questions.map(question => [question.id, question]));

let activeRecorder=null, activeRecordingQuestion=null, requestingMicrophone=false;
const recordings=new Map();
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
 for(const take of takes) if (questionById.has(take.questionId)) addTake(take);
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
function practiceStatus(id) {
 try { return localStorage.getItem("competencies-status-" + id) || "Answer ready"; }
 catch { return "Answer ready"; }
}
const recallModes=["full","medium","long","summary","headings","blank","sentences","heading-steps"];
let defaultRecallMode="full";
try{const saved=localStorage.getItem("competencies-default-answer-mode");if(recallModes.includes(saved))defaultRecallMode=saved;}catch{}
const defaultModeSelect=document.getElementById("default-answer-mode");
defaultModeSelect.value=defaultRecallMode;
defaultModeSelect.addEventListener("change",()=>{
 const mode=defaultModeSelect.value;if(!recallModes.includes(mode))return;
 defaultRecallMode=mode;
 try{localStorage.setItem("competencies-default-answer-mode",mode);}catch{}
 for(const panel of document.querySelectorAll(".answer:not([hidden])")) {
  if(panel.querySelector('[data-mode="full"]:not([hidden])'))displayRecallMode(panel,mode);
 }
});

function openPracticePanel(){return document.querySelector('.card .answer:not([hidden])');}
const quickPractice=document.getElementById("quick-practice"),quickMode=document.getElementById("quick-mode");
const quickPrev=document.getElementById("quick-prev"),quickNext=document.getElementById("quick-next"),quickReset=document.getElementById("quick-reset");
function quickTargets(panel){
 if(!panel)return {};
 const mode=panel.dataset.recallMode;
 if(mode==="sentences"||mode==="heading-steps")return {prev:panel.querySelector(".step-prev"),next:panel.querySelector(".step-next"),reset:panel.querySelector(".step-reset")};
 if(mode==="blank")return {next:panel.querySelector(".blank-next"),reset:panel.querySelector(".blank-reset")};
 return {};
}
function syncQuickPractice(panel=openPracticePanel()){
 const open=openPracticePanel();
 if(!open){quickPractice.hidden=true;return;}
 if(panel&&panel!==open)return;
 panel=open;
 quickPractice.hidden=false;
 const selected=panel.dataset.recallMode||"full";
 for(const opt of quickMode.options){
  const button=panel.querySelector('[data-mode="'+opt.value+'"]');
  opt.hidden=!button||button.hidden;opt.disabled=opt.hidden;
 }
 quickMode.value=selected;
 const targets=quickTargets(panel);
 for(const [button,target] of [[quickPrev,targets.prev],[quickNext,targets.next],[quickReset,targets.reset]]){
  button.hidden=!target||target.hidden;
  button.disabled=!!target?.disabled;
 }
 quickNext.textContent=targets.next?.textContent?.startsWith("Show")?"Show":"Next";
}
quickMode.addEventListener("change",()=>{const panel=openPracticePanel();if(panel)displayRecallMode(panel,quickMode.value);});
for(const [button,key] of [[quickPrev,"prev"],[quickNext,"next"],[quickReset,"reset"]]){
 button.addEventListener("click",()=>quickTargets(openPracticePanel())[key]?.click());
}
function speechModeForPanel(panel){
 const view=panel?.dataset.recallMode;
 if(view==="headings"||view==="heading-steps")return "headings";
 if(["medium","long","summary"].includes(view))return view;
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
 title.textContent = question.cue;
 const domainLabel=card.querySelector(".cue-domain");
 const domain=question.domain||"";
 domainLabel.textContent=domainNames.get(domain)||domain;
 domainLabel.title=domain;
 domainLabel.hidden=!domain;
 toggle.title = wording;
 toggle.setAttribute("aria-label", [question.cue,domain,wording].filter(Boolean).join(". "));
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
   if (!panel.hasChildNodes()) prepareAnswer(card, question);
   panel.querySelector(".full-question").textContent = question.question;
   if (!question.promptOnly) displayRecallMode(panel, defaultRecallMode);
  }
  panel.hidden = !opening;
  toggle.setAttribute("aria-expanded", String(opening));
  syncQuickPractice();
  if (!opening) {
   if (activePlayback?.questionId === question.id) pauseListening();
   closeQuestionScreen(card);
  }
 });
 return card;
}

function renderAnswer(container, blocks, phrases = []) {
 container.classList.toggle("structured-answer", blocks.some(block => typeof block !== "string"));
 for (const block of blocks) {
  let parent = container;
  if (typeof block !== "string") {
   const section = document.createElement("section");
   const heading = document.createElement("h3");
   heading.textContent = block.heading;
   section.append(heading);
   container.append(section);
   parent = section;
   if (block.points) {
    parent = document.createElement("ul");
    section.append(parent);
   }
  }
  for (const line of blockLines(block)) {
   const element = document.createElement(parent.tagName === "UL" ? "li" : "p");
   element.dataset.answerLine = "";
   if (typeof line !== "string") {
    const lead = document.createElement("strong");
    lead.textContent = line.lead;
    element.append(lead, " " + line.text);
   } else if (phrases.includes(line.replace(/\.$/, ""))) {
    const strong = document.createElement("strong");
    strong.textContent = line;
    element.append(strong);
   } else {
    element.textContent = line;
   }
   parent.append(element);
  }
 }
}

function setupCueNotes(panel, question) {
 const button = panel.querySelector(".notes-toggle");
 const box = panel.querySelector(".cue-notes");
 const editor = box.querySelector("textarea");
 const status = box.querySelector("[role=status]");
 const key = "competencies-note-" + question.id;
 const unavailable = "Browser storage is unavailable. These notes are only available in this tab.";

 function showStatus(message) {
  if (status.textContent !== message) status.textContent = message;
 }
 function loadNote() {
  try {
   const value = localStorage.getItem(key) || "";
   if (editor.value !== value) editor.value = value;
   showStatus(value ? "Saved in this browser." : "Notes save in this browser.");
  } catch {
   showStatus(unavailable);
  }
 }
 loadNote();
 button.addEventListener("click", () => {
  box.hidden = !box.hidden;
  button.setAttribute("aria-expanded", String(!box.hidden));
  if (!box.hidden) editor.focus();
 });
 editor.addEventListener("input", () => {
  try {
   if (editor.value) localStorage.setItem(key, editor.value);
   else localStorage.removeItem(key);
   showStatus(editor.value ? "Saved in this browser." : "Notes save in this browser.");
  } catch {
   showStatus(unavailable);
  }
 });
 window.addEventListener("storage", event => {
  if (event.key === key || event.key === null) loadNote();
 });
}

function prepareAnswer(card, question) {
 const panel = card.querySelector(".answer");
 const recordId = question.id + "-record";
 const audioId = question.id + "-recording";
 panel.innerHTML = `
   <div class="question-heading"><p class="full-question"></p><a class="edit-card" target="_blank" rel="noopener">GitHub</a></div>
   <div class="toolbar practice-modes" role="group" aria-label="Answer practice">
    <button type="button" data-mode="full">Short</button><button type="button" data-mode="medium">Medium</button><button type="button" data-mode="long">Long notes</button><button type="button" data-mode="summary">Summary</button><button type="button" data-mode="headings">Headings</button><button type="button" data-mode="blank">Blank</button><button type="button" data-mode="sentences">Sentence steps</button><button type="button" data-mode="heading-steps">Heading steps</button>
    <button type="button" class="notes-toggle" aria-expanded="false" aria-controls="${question.id}-notes">My notes</button>
   </div>
   <div class="blank-cue" hidden><div class="toolbar"><button type="button" class="blank-next">Show first heading</button><button type="button" class="blank-reset" hidden>Start over</button></div><p class="blank-current" role="status" aria-live="polite" aria-atomic="true"></p></div>
   <ol class="phase-disclosures" aria-label="Answer headings" hidden></ol>
   <div class="short-answer answer-text"></div><div class="medium-answer answer-text" hidden></div><div class="long-answer answer-text" hidden></div><div class="summary-answer answer-text" hidden></div>
   <section class="step-recall" aria-label="Step-by-step recall" hidden>
    <div class="step-recall-header"><strong class="step-title"></strong><span class="step-count" role="status" aria-live="polite"></span></div>
    <div class="toolbar step-controls" role="group" aria-label="Navigate recall steps">
     <button type="button" class="step-prev">Previous</button><button type="button" class="step-next">Next</button><button type="button" class="step-reset">Reset</button>
    </div>
    <ol class="step-list"></ol>
   </section>
   <div class="cue-notes" id="${question.id}-notes" hidden>
    <div class="notes-heading"><label for="${question.id}-note-text">My notes on <span></span></label><small role="status"></small></div>
    <textarea id="${question.id}-note-text" rows="3" spellcheck="true"></textarea>
   </div>
   <div class="audio-workbench" role="group" aria-label="Playback, recording and downloads" tabindex="0">
   <div class="toolbar practice-actions" role="group" aria-label="Audio and recording">
    <span class="audio-row" data-audio-kind="speech"><button type="button" data-action="listen" aria-label="Play answer" title="Play answer">Play</button><button type="button" data-action="listen-headings" aria-label="Play headings" title="Play headings">▶ ≡</button><button type="button" data-action="pause-listening" hidden>Pause</button><button type="button" data-action="continue-listening" hidden>Play</button><button type="button" data-action="stop-listening" disabled>Stop</button></span>
    <label class="practice-speed">Speed <select class="card-audio-speed" aria-label="Playback speed"><option value=".5">0.5×</option><option value=".75">0.75×</option><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>
    <button type="button" class="record-toggle" id="${recordId}" data-action="record" aria-label="Record" title="Record">Record</button>
    <span class="mic-meter" aria-hidden="true" hidden title="Live microphone level"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
   </div>
   <div class="recording-panel" id="${audioId}"><div class="recording-takes" aria-label="Recorded answers"></div><p class="recording-status" role="status"></p></div>
   <div class="toolbar practice-secondary" role="group" aria-label="Practice status and full screen">
    <button type="button" data-action="practised">Mark practised</button>
    <button type="button" class="fullscreen-toggle" data-action="question-fullscreen">Full screen question</button>
   </div>
   </div>
  `;
 card.querySelector('[data-action="question-fullscreen"]').addEventListener("click", event => toggleQuestionScreen(card, event.currentTarget));
 panel.querySelector(".full-question").textContent = question.question;
 panel.querySelector(".notes-heading label span").textContent = question.cue;
 setupCueNotes(panel, question);
 const domain=document.createElement("p");domain.className="sources";domain.style.margin="0 0 12px";domain.textContent="Domain: "+question.domain;panel.querySelector(".question-heading").after(domain);
 const edit = panel.querySelector(".edit-card");
 edit.href = "https://github.com/ronandownes/competencies/blob/main/_data/cards/" + encodeURIComponent(question.id) + ".yml";
 edit.setAttribute("aria-label", "View " + question.cue + " on GitHub");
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
 renderAnswer(shortAnswer, question.blocks.short);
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
 const medium=panel.querySelector(".medium-answer");
 renderAnswer(medium, question.blocks.medium);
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
 panel.querySelector('[data-mode="medium"]').hidden=!question.mediumAnswer?.length;
 panel.querySelector('[data-mode="summary"]').hidden=!question.documentSummary?.length;
 const long=panel.querySelector(".long-answer");
 const detailed=question.longAnswer.length?question.blocks.long:question.rows.map(([heading,recall])=>heading+": "+recall);
 renderAnswer(long, detailed.length?detailed:question.blocks.short, question.phraseWall || []);
 if(Array.isArray(question.phraseWall)&&question.phraseWall.length){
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
 if(question.sourceHref || question.studyHref){
  const sources=document.createElement("p");sources.className="sources policy-source";
  for(const [url,label] of [[question.sourceHref,question.sourceLabel||"Official source"],[question.studyHref,"Further study"]]){
   if(!url)continue;
   try{const u=new URL(url);if(u.protocol!=="https:")continue;const link=document.createElement("a");link.href=u.href;link.target="_blank";link.rel="noopener";link.textContent=label;if(sources.childNodes.length)sources.append(" · ");sources.append(link);}catch{}
  }
  summary.after(sources);
 }
 buildPhaseDisclosures(card.querySelector(".phase-disclosures"), question);
 const cueBox=panel.querySelector(".blank-cue");
 if (question.recallPrompt) {
  const prompt = document.createElement("p");
  prompt.className = "recall-prompt";
  prompt.textContent = question.recallPrompt;
  cueBox.prepend(prompt);
 }
 const cueNext=cueBox.querySelector(".blank-next"),cueReset=cueBox.querySelector(".blank-reset"),cueCurrent=cueBox.querySelector(".blank-current");
 const blankHeadings=question.rows.map(([heading])=>heading);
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
 setupStepRecall(panel,question);
 panel.querySelector('[data-mode="heading-steps"]').hidden=!blankHeadings.length;
 panel.querySelector('[data-mode="sentences"]').hidden=!question.answer.length;
 cueBox.addEventListener("reset-blank-cue",()=>{blankIndex=-1;paintBlankCue();});
 if(!blankHeadings.length)cueBox.dataset.empty="true";
 for (const button of card.querySelectorAll("[data-mode]")) {
  button.addEventListener("click", () => displayRecallMode(panel, button.dataset.mode));
 }
 card.querySelector('[data-action="listen"]').addEventListener("click", event => listenAnswer(question, speechModeForPanel(panel), event.currentTarget));
 const cardSpeed=panel.querySelector(".card-audio-speed");cardSpeed.value=String(playbackSpeed).replace(/^0\./,".");cardSpeed.addEventListener("change",()=>setPlaybackSpeed(cardSpeed.value));
 card.querySelector('[data-action="listen-headings"]').addEventListener("click", event => listenAnswer(question, "headings", event.currentTarget));
 bindAudioControls(card.querySelector('[data-audio-kind="speech"]'));
 const record=card.querySelector('[data-action="record"]');
 setRecordButton(record,activeRecordingQuestion===question.id && activeRecorder?.state==="recording");
 record.addEventListener("click", () => recordToggle(recordId, audioId, question.id));
 showTakes(card.querySelector(".recording-takes"),question.id);
 displayRecallMode(panel,question.promptOnly?"full":defaultRecallMode);
 if(question.promptOnly)for(const x of panel.querySelectorAll("[data-mode],.audio-row,.answer-text,.phase-disclosures"))x.hidden=true;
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
 const section=panel.querySelector(".step-recall");
 const list=section.querySelector(".step-list"),title=section.querySelector(".step-title"),count=section.querySelector(".step-count");
 const previous=section.querySelector(".step-prev"),next=section.querySelector(".step-next"),reset=section.querySelector(".step-reset");
 const sentences=sentenceRanges(question).ranges.map(part=>part.text);
 const headings=question.rows.map(([heading])=>heading);
 let mode="",items=[],index=-1;
 function paint(){
  Array.from(list.children).forEach((li,n)=>{
   const current=n===index;
   li.classList.toggle("step-current",current);
   const button=li.querySelector("button");
   if(current)button.setAttribute("aria-current","step");
   else button.removeAttribute("aria-current");
  });
  const noun=mode==="heading-steps"?"heading":"sentence";
  count.textContent=items.length?(index<0?"0 / "+items.length+" · Ready":(index+1)+" / "+items.length):"No "+noun+"s yet";
  previous.disabled=index<=0;
  next.disabled=!items.length||index===items.length-1;
  next.textContent=index<0?"Show first":"Next";
  reset.disabled=index<0;
  panel.dataset.stepIndex=String(index);
  syncQuickPractice(panel);
 }
 function choose(n,fromAudio=false){
  if(!fromAudio&&((activePlayback?.kind==="speech"&&activePlayback.questionId===question.id)||(pausedAudio?.kind==="speech"&&pausedAudio.questionId===question.id)))stopListening();
  index=Math.max(-1,Math.min(items.length-1,n));paint();
 }
 function start(newMode){
  mode=newMode;items=mode==="heading-steps"?headings:sentences;index=-1;
  title.textContent=mode==="heading-steps"?"Headings · one point at a time":"Short answer · one sentence at a time";
  section.dataset.stepKind=mode;
  list.replaceChildren();
  for(const [n,value] of items.entries()){
   const li=document.createElement("li"),button=document.createElement("button");
   button.type="button";button.className="step-line";button.textContent=value;
   button.addEventListener("click",()=>choose(n));li.append(button);list.append(li);
  }
  paint();
 }
 previous.addEventListener("click",()=>choose(index-1));
 next.addEventListener("click",()=>choose(index+1));
 reset.addEventListener("click",()=>choose(-1));
 panel.addEventListener("start-recall-steps",event=>start(event.detail));
 panel.addEventListener("recall-speech-position",event=>{
  if(!section.hidden&&event.detail.mode===mode&&event.detail.index!==index)choose(event.detail.index,true);
 });
}
function buildPhaseDisclosures(container, question) {
 for(const [heading] of question.rows){
  const item=document.createElement("li");item.textContent=heading;container.appendChild(item);
 }
}
function displayRecallMode(panel, mode) {
 if (activePlayback?.kind==="speech" && activePlayback.questionId===panel.closest(".card")?.id) pauseListening();
 const requested=panel.querySelector('[data-mode="'+mode+'"]');
 if(!requested||requested.hidden)mode="full";
 panel.dataset.recallMode=mode;
 for (const button of panel.querySelectorAll("[data-mode]")) {
  const buttonMode = button.dataset.mode;
  button.setAttribute("aria-pressed", String(buttonMode === mode));
 }
 panel.querySelector(".short-answer").hidden = mode !== "full";
 panel.querySelector(".medium-answer").hidden = mode !== "medium";
 panel.querySelector(".long-answer").hidden = mode !== "long";
 panel.querySelector(".summary-answer").hidden = mode !== "summary";
 const source=panel.querySelector(".policy-source");
 if (source) source.hidden = !["full","medium","long","summary"].includes(mode);
 const blankCue=panel.querySelector(".blank-cue");
 blankCue.hidden=mode!=="blank" || blankCue.dataset.empty==="true";
 if(!blankCue.hidden)blankCue.dispatchEvent(new Event("reset-blank-cue"));
 const phases=panel.querySelector(".phase-disclosures");
 phases.hidden=mode!=="headings"||!phases.childElementCount;
 const steps=panel.querySelector(".step-recall");
 steps.hidden=mode!=="sentences"&&mode!=="heading-steps";
 if(!steps.hidden)panel.dispatchEvent(new CustomEvent("start-recall-steps",{detail:mode}));
 syncQuickPractice(panel);
 syncAudioControls();
}
function readPausedAudio() {
 try { const p=JSON.parse(localStorage.getItem(audioStorageKey)||"null");
  if(p && typeof p.questionId==="string" && Number.isFinite(p.position) && p.position>=0 &&
    questionById.has(p.questionId) &&
     (p.kind==="take" ? typeof p.takeId==="string" : p.kind==="speech" && ["headings","answer","medium","long","summary"].includes(p.mode))) return p;
 } catch {}
 return null;
}
function savePausedAudio(point) {
 pausedAudio=point;
 try { if(point) localStorage.setItem(audioStorageKey,JSON.stringify(point)); else localStorage.removeItem(audioStorageKey); } catch {}
}
function paintAudioPosition(state=activePlayback||suspendedPlayback){
 for(const el of document.querySelectorAll(".being-read"))el.classList.remove("being-read");
 if(state?.kind!=="speech")return;
 const card=document.getElementById(state.questionId);if(!card)return;
 const panel=card.querySelector(".answer");
 const stepMode=state.mode==="headings"?"heading-steps":state.mode==="answer"?"sentences":"";
 if(stepMode&&panel?.dataset.recallMode===stepMode){
  panel.dispatchEvent(new CustomEvent("recall-speech-position",{detail:{mode:stepMode,index:state.readingIndex??0}}));
  return;
 }
 const selectors={headings:".phase-disclosures li",answer:".short-answer [data-answer-line]",medium:".medium-answer [data-answer-line]",long:".long-answer [data-answer-line]",summary:".summary-answer [data-summary-speech]"};
 card.querySelectorAll(selectors[state.mode]||selectors.answer)[state.mode==="headings"?state.readingIndex??0:state.paragraphIndex??state.readingIndex??0]?.classList.add("being-read");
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
  const mode=p?.kind==="take"?"":({headings:"Headings",medium:"Medium",long:"Long notes",summary:"Summary",answer:"Short"})[p?.mode]||"Answer";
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
   const selected=speechModeForPanel(group.closest(".answer"));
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
 const view=mode==="headings"?"headings":mode==="answer"?"full":mode;
 const matchingStep=mode==="headings"?"heading-steps":mode==="answer"?"sentences":"";
 if(panel&&panel.dataset.recallMode!==matchingStep&&panel.dataset.recallMode!==view)displayRecallMode(panel,view);
 let text,ranges;
 if(mode==="headings"){
  const parts=question.rows.map(([heading])=>heading+".");
  let cursor=0;ranges=parts.map((part,paragraph)=>{const start=cursor;cursor+=part.length+1;return{start,end:cursor-1,paragraph};});
  text=parts.join(" ");
 }else{
  const parts=mode==="medium"?question.mediumAnswer:mode==="long"?(question.longAnswer?.length?question.longAnswer:question.rows.map(([h,r])=>h+": "+r)):mode==="summary"?question.documentSummary?.flatMap(section=>[section.heading,...section.points]):question.answer;
  ({text,ranges}=sentenceRanges({answer:parts||[]}));
 }
 if(!ranges.length)return;
 if(playButton&&position===0&&matchingStep&&panel?.dataset.recallMode===matchingStep){
  const selected=Number(panel.dataset.stepIndex);
  if(selected>=0&&ranges[selected])position=ranges[selected].start;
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
 for(const [index,take] of (recordings.get(questionId)||[]).entries()){
  const number=index+1;
  let row=container.querySelector('[data-take-id="'+take.id+'"]');
  if(!row){
   row=document.createElement("div");
   row.className="recording-take";
   row.dataset.takeId=take.id;row.dataset.audioKind="take";
   row.innerHTML='<span class="recording-name"></span><button type="button" data-action="play-take" title="Play">▶</button><button type="button" data-action="stop-listening" title="Stop" disabled>■</button><button type="button" data-action="download-take" title="Download audio">↓</button><button type="button" data-action="pause-listening" hidden>Pause</button><button type="button" data-action="continue-listening" hidden>Continue</button>';
   row.querySelector('[data-action="play-take"]').addEventListener("click",event=>playTake(take,questionId,event.currentTarget));
   row.querySelector('[data-action="download-take"]').addEventListener("click",()=>downloadTake(take,questionId,(recordings.get(questionId)||[]).findIndex(item=>item.id===take.id)+1));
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
  if(!button.isConnected){liveMeter.stop();localStream.getTracks().forEach(track=>track.stop());return;}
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
