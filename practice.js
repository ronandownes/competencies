"use strict";

const questions = Object.entries(cardData || {}).map(([id, fields]) => {
 const answer = fields.answer || [];
 return {
  ...fields, id, answer, promptOnly: answer.length === 0,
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
speedControl.addEventListener("change",()=>{playbackSpeed=Number(speedControl.value)||1;try{localStorage.setItem("competencies-playback-speed",String(playbackSpeed));}catch{}const state=activePlayback||suspendedPlayback;if(state?.kind==="take")state.audio.playbackRate=playbackSpeed;});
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
const recallModes=["headings","full","long","blank","sentences","heading-steps"];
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
function makeQuestionCard(question) {
 const wording = question.question;
 const card = document.createElement("article");
 card.className = "card";
 card.id = question.id;
 const panelId = question.id + "-answer";
 card.innerHTML = `
  <button type="button" class="question-toggle" aria-expanded="false" aria-controls="${panelId}">
   <span class="question-title"></span><span class="chevron" aria-hidden="true">⌄</span>
  </button>
  <section class="answer" id="${panelId}" hidden></section>`;
 const panel = card.querySelector(".answer");
 const toggle = card.querySelector(".question-toggle");
 const title = card.querySelector(".question-title");
 title.textContent = question.cue;
 toggle.title = wording;
 toggle.setAttribute("aria-label", question.cue + ". " + wording);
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
  if (!opening) {
   if (activePlayback?.questionId === question.id) pauseListening();
   closeQuestionScreen(card);
  }
 });
 return card;
}

function prepareAnswer(card, question) {
 const panel = card.querySelector(".answer");
 const recordId = question.id + "-record";
 const audioId = question.id + "-recording";
 panel.innerHTML = `
   <div class="question-heading"><p class="full-question"></p><a class="edit-card" target="_blank" rel="noopener">Edit in GitHub</a></div>
   <div class="blank-cue" hidden><div class="toolbar"><button type="button" class="blank-next">Show first heading</button><button type="button" class="blank-reset" hidden>Start over</button></div><p class="blank-current" role="status" aria-live="polite" aria-atomic="true"></p></div>
   <ol class="phase-disclosures" aria-label="Answer headings" hidden></ol>
   <div class="answer-text"></div><div class="long-answer answer-text" hidden></div>
   <section class="step-recall" aria-label="Step-by-step recall" hidden>
    <div class="step-recall-header"><strong class="step-title"></strong><span class="step-count" role="status" aria-live="polite"></span></div>
    <ol class="step-list"></ol>
    <div class="toolbar step-controls" role="group" aria-label="Navigate recall steps">
     <button type="button" class="step-prev">Previous</button><button type="button" class="step-next">Next</button><button type="button" class="step-reset">Start over</button>
    </div>
   </section>
   <div class="toolbar" role="group" aria-label="Answer practice">
    <button data-mode="full">Short answer</button><button data-mode="long">Long answer</button><button data-mode="headings">Headings</button><button data-mode="blank">Blank</button><button type="button" data-mode="sentences" title="Recall the short answer one sentence at a time">Sentence steps</button><button type="button" data-mode="heading-steps" title="Recall one bold heading at a time">Heading steps</button>
    <span class="audio-row" data-audio-kind="speech"><button type="button" data-action="listen" aria-label="Play full answer" title="Play full answer">▶</button><button type="button" data-action="listen-headings" aria-label="Play headings" title="Play headings">▶ ≡</button><button type="button" data-action="pause-listening" hidden>Pause</button><button type="button" data-action="continue-listening" hidden>Continue</button><button type="button" data-action="stop-listening" hidden>Stop</button></span>
    <span class="spacer"></span>
    <button type="button" class="record-toggle" id="${recordId}" data-action="record" aria-label="Record" title="Record"></button>
    <button type="button" data-action="practised">Mark practised</button>
    <button type="button" class="fullscreen-toggle" data-action="question-fullscreen">Full screen question</button>
   </div>
   <div class="recording-panel" id="${audioId}"><p class="recording-status" role="status"></p><div class="recording-takes" aria-label="Recorded takes"></div></div>
  `;
 card.querySelector('[data-action="question-fullscreen"]').addEventListener("click", event => toggleQuestionScreen(card, event.currentTarget));
 panel.querySelector(".full-question").textContent = question.question;
 const domain=document.createElement("p");domain.className="sources";domain.style.margin="0 0 12px";domain.textContent="Domain: "+question.domain;panel.querySelector(".question-heading").after(domain);
 const edit = panel.querySelector(".edit-card");
 edit.href = "https://github.com/ronandownes/competencies/edit/main/_data/cards/" + encodeURIComponent(question.id) + ".yml";
 edit.setAttribute("aria-label", "Edit " + question.cue + " in GitHub");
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
 const shortAnswer=panel.querySelector(".answer-text");
 shortAnswer.innerHTML = question.answer.map(text => "<p>" + escapeHtml(text) + "</p>").join("");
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
 const long=panel.querySelector(".long-answer");
 const detailed=question.longAnswer?.length?question.longAnswer:question.rows.map(([heading,recall])=>heading+": "+recall);
 long.innerHTML=(detailed.length?detailed:question.answer).map(text=>"<p>"+(question.phraseWall?.some(phrase=>text.replace(/\.$/,"")===phrase)?"<strong>"+escapeHtml(text)+"</strong>":escapeHtml(text))+"</p>").join("");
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
  long.after(sources);
 }
 buildPhaseDisclosures(card.querySelector(".phase-disclosures"), question);
 const cueBox=panel.querySelector(".blank-cue");
 const cueNext=cueBox.querySelector(".blank-next"),cueReset=cueBox.querySelector(".blank-reset"),cueCurrent=cueBox.querySelector(".blank-current");
 const blankHeadings=question.rows.map(([heading])=>heading);
 let blankIndex=-1;
 function paintBlankCue(){
  cueCurrent.textContent=blankIndex<0?"":(blankIndex+1)+" of "+blankHeadings.length+": "+blankHeadings[blankIndex];
  cueNext.textContent=blankIndex<0?"Show first heading":"Show next heading";
  cueNext.disabled=blankIndex>=blankHeadings.length-1;
  cueReset.hidden=blankIndex<0;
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
 card.querySelector('[data-action="listen"]').addEventListener("click", event => listenAnswer(question, "answer", event.currentTarget));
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
 const text=question.answer.join(" ");
 const segmenter=typeof Intl.Segmenter==="function"?new Intl.Segmenter("en-IE",{granularity:"sentence"}):null;
 let base=0;const ranges=[];
 for(const [paragraph,raw] of question.answer.entries()){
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
  next.textContent=index<0?"Start · first "+noun:"Next "+noun;
  reset.disabled=index<0;
 }
 function choose(n,fromAudio=false){
  if(!fromAudio&&activePlayback?.kind==="speech"&&activePlayback.questionId===question.id)pauseListening();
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
 panel.querySelector(".answer-text").hidden = mode !== "full";
 panel.querySelector(".long-answer").hidden = mode !== "long";
 const source=panel.querySelector(".policy-source");
 if (source) source.hidden = mode !== "full" && mode !== "long";
 const blankCue=panel.querySelector(".blank-cue");
 blankCue.hidden=mode!=="blank" || blankCue.dataset.empty==="true";
 if(!blankCue.hidden)blankCue.dispatchEvent(new Event("reset-blank-cue"));
 const phases=panel.querySelector(".phase-disclosures");
 phases.hidden=mode!=="headings"||!phases.childElementCount;
 const steps=panel.querySelector(".step-recall");
 steps.hidden=mode!=="sentences"&&mode!=="heading-steps";
 if(!steps.hidden)panel.dispatchEvent(new CustomEvent("start-recall-steps",{detail:mode}));
}
function readPausedAudio() {
 try { const p=JSON.parse(localStorage.getItem(audioStorageKey)||"null");
  if(p && typeof p.questionId==="string" && Number.isFinite(p.position) && p.position>=0 &&
    questionById.has(p.questionId) &&
     (p.kind==="take" ? typeof p.takeId==="string" : p.kind==="speech" && ["headings","answer"].includes(p.mode))) return p;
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
 const stepMode=state.mode==="headings"?"heading-steps":"sentences";
 if(panel?.dataset.recallMode===stepMode){
  panel.dispatchEvent(new CustomEvent("recall-speech-position",{detail:{mode:stepMode,index:state.readingIndex??0}}));
  return;
 }
 if(state.mode==="headings")card.querySelectorAll(".phase-disclosures li")[state.readingIndex??0]?.classList.add("being-read");
 else card.querySelectorAll(".answer-text:not(.long-answer) > p")[state.paragraphIndex??state.readingIndex??0]?.classList.add("being-read");
}
function syncAudioControls() {
 paintAudioPosition();
 const dock=document.getElementById("audio-dock");
 const p=activePlayback||pausedAudio;
 if(dock){
  dock.hidden=!p;
  document.body.classList.toggle("audio-dock-open",!!p);
  const title=p && (questions.find(q=>q.id===p.questionId)?.question||"Practice audio");
  const mode=p?.kind==="take"?"Recording":p?.mode==="headings"?"Headings":"Answer";
  dock.querySelector("#audio-caption").textContent=p?(activePlayback?"Playing":"Paused")+" · "+mode+" · "+title:"";
 }
 for(const group of document.querySelectorAll('#audio-dock,[data-audio-kind]')){
  const id=group.closest(".card")?.id;
  const matches=x=>!!x&&(group===dock||(x.kind===group.dataset.audioKind&&x.questionId===id&&(x.kind!=="take"||x.takeId===group.dataset.takeId)));
  const playing=matches(activePlayback), paused=matches(pausedAudio)&&!activePlayback;
  const speechRow=group.dataset.audioKind==="speech";
  group.querySelector('[data-action="pause-listening"]').hidden=speechRow||!playing;
  group.querySelector('[data-action="continue-listening"]').hidden=speechRow||!paused;
  const stop=group.querySelector('[data-action="stop-listening"]');
  stop.hidden=!(playing||paused);
  if(speechRow){
   stop.textContent="■";stop.setAttribute("aria-label","Stop playback");stop.title="Stop playback";
   for(const [action,mode,label] of [["listen","answer","full answer"],["listen-headings","headings","headings"]]){
    const button=group.querySelector('[data-action="'+action+'"]');
    const on=playing&&activePlayback.mode===mode, rest=paused&&pausedAudio.mode===mode;
    button.textContent=(on?"❚❚":"▶")+(mode==="headings"?" ≡":"");
    const name=(on?"Pause ":rest?"Continue ":"Play ")+label;
    button.setAttribute("aria-label",name);button.title=name;
   }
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
 savePausedAudio(playbackPoint(state));
 activePlayback=null;
 suspendedPlayback=state;
 if(state.kind==='speech') speechSynthesis.pause(); else state.audio.pause();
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
 if(suspended&&suspended.kind===p.kind&&suspended.questionId===p.questionId&&
    (p.kind==="take"?suspended.takeId===p.takeId:suspended.mode===p.mode&&(speechSynthesis.paused||speechSynthesis.speaking||speechSynthesis.pending))){
  suspendedPlayback=null;activePlayback=suspended;savePausedAudio(null);syncAudioControls();
  if(p.kind==="speech") speechSynthesis.resume();
  else suspended.audio.play().catch(()=>{if(activePlayback===suspended){finishListening(suspended);recordingStatus(p.questionId,"This take could not be played.");}});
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
 const view=mode==="headings"?"headings":"full";
 const matchingStep=mode==="headings"?"heading-steps":"sentences";
 if(panel&&panel.dataset.recallMode!==matchingStep&&panel.dataset.recallMode!==view)displayRecallMode(panel,view);
 let text,ranges;
 if(mode==="headings"){
  const parts=question.rows.map(([heading])=>heading+".");
  let cursor=0;ranges=parts.map((part,paragraph)=>{const start=cursor;cursor+=part.length+1;return{start,end:cursor-1,paragraph};});
  text=parts.join(" ");
 }else ({text,ranges}=sentenceRanges(question));
 if(!ranges.length)return;
 if(position>=text.length)position=0;
 const state={kind:"speech",questionId:question.id,mode,offset:position,playButton,halt:()=>speechSynthesis.cancel()};
 function speakChunk(from){
  if(activePlayback!==state)return;
  if(from>=text.length){finishListening(state);return;}
  while(from<text.length&&/\s/.test(text[from]))from++;
  if(from>=text.length){finishListening(state);return;}
  const chunkIndex=ranges.findIndex(r=>from>=r.start&&from<r.end);
  const partEnd=ranges[chunkIndex]?.end??text.length;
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
 button.setAttribute("aria-label", label);
 button.title = label;
}
function recordingStatus(questionId, message) {
 const status=document.getElementById(questionId+"-recording")?.querySelector(".recording-status");
 if(status) status.textContent=message;
}
function downloadTake(take,questionId,number) {
 const type=(take.blob.type||"").toLowerCase();
 const extension=type.includes("mp4")||type.includes("aac")?"m4a":type.includes("ogg")?"ogg":type.includes("wav")?"wav":type.includes("mpeg")?"mp3":"webm";
 const cue=(questionById.get(questionId)?.cue||questionId).normalize("NFD").replace(/\p{M}/gu,"").replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"")||"Competency";
 const stamp=new Date(take.createdAt).toISOString().slice(0,19).replace(/:/g,"-").replace("T","_");
 const url=take.url??(take.url=URL.createObjectURL(take.blob));
 const link=document.createElement("a");
 link.href=url;
 link.download=cue+"-Take-"+number+"-"+stamp+"."+extension;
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
   row.innerHTML='<span></span><button type="button" data-action="play-take">Play</button><button type="button" data-action="download-take">Download audio</button><button type="button" data-action="pause-listening" hidden>Pause</button><button type="button" data-action="continue-listening" hidden>Continue</button><button type="button" data-action="stop-listening" hidden>Stop</button>';
   row.querySelector('[data-action="play-take"]').addEventListener("click",event=>playTake(take,questionId,event.currentTarget));
   row.querySelector('[data-action="download-take"]').addEventListener("click",()=>downloadTake(take,questionId,(recordings.get(questionId)||[]).findIndex(item=>item.id===take.id)+1));
   bindAudioControls(row);
  }
  row.querySelector("span").textContent="Take "+number;
  row.querySelector('[data-action="play-take"]').setAttribute("aria-label","Play take "+number);
  row.querySelector('[data-action="download-take"]').setAttribute("aria-label","Download audio for take "+number);
  if(container.children[index]!==row)container.insertBefore(row,container.children[index]||null);
 }
 syncAudioControls();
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
 try {
  localStream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(!button.isConnected){localStream.getTracks().forEach(track=>track.stop());return;}
  const captured=[];
  const mediaRecorder=new MediaRecorder(localStream);
  mediaRecorder.ondataavailable=event=>{if(event.data.size)captured.push(event.data);};
  mediaRecorder.onstop=async()=>{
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
  mediaRecorder.start();
  activeRecorder=mediaRecorder;
  activeRecordingQuestion=questionId;
  setRecordButton(button,true);
  recordingStatus(questionId,"Recording… press the red stop square when you’re done.");
 } catch {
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
