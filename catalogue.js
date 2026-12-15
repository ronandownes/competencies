"use strict";

const area = document.getElementById("question-area");
const reader = area.closest("main");
const search = document.getElementById("practice-search");
const alphabet = document.getElementById("alphabet");
const domains = document.getElementById("domain-picker");
const postsPanel = document.getElementById("posts-panel");
const applicationsPanel = document.createElement("section");
applicationsPanel.id = "applications-panel";
applicationsPanel.setAttribute("aria-label", "Applications and Interviews");
applicationsPanel.className = "application-documents";
applicationsPanel.hidden = true;
applicationsPanel.innerHTML = `<h2 class="domain-heading">Applications and Interviews</h2>
  <p><a href="./career.html"><strong>Career Documents</strong></a> · CVs, Maths and Science letters, and four printable application notes</p>
  <div id="school-prep"></div><h3>Public, anonymised documents</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:.8rem">
  <article class="card"><div class="answer" style="padding:1rem"><h2><a href="./science-maths-cv.html">Science and Maths CV</a></h2><p>Teaching experience, subjects and qualifications.</p></div></article>
  <article class="card"><div class="answer" style="padding:1rem"><h2><a href="./science-maths-cover-letter.html">Science and Maths Cover Letter</a></h2><p>A letter tailored to a Science and Maths teaching post.</p></div></article>
  <article class="card"><div class="answer" style="padding:1rem"><h2><a href="./science-maths-cv.html#qualifications">Qualifications and Registration</a></h2><p>What each qualification brings to teaching and what Teaching Council registration confirms.</p></div></article>
</div>`;
postsPanel.before(applicationsPanel);
const cpdPanel = document.getElementById("cpd-panel");
const contentPanels = new Map([["Applications", applicationsPanel]]);
const toolsMenu = document.getElementById("lookup-tools");
const sort = document.getElementById("sort-cues");
// The reading view keeps secondary controls in More.

const domainNames = new Map(interviewMap.map(d=>[d.key,d.label]));
domainNames.set("Applications","Applications and Interviews");
const domainShortNames = new Map(interviewMap.map(d=>[d.key,d.label]));
const domainNavNames = domainNames;
const domainSlugs = new Map(interviewMap.map(d=>[d.key,d.slug]));
domainSlugs.set("Applications","applications");

const cueKey = text => text.trim().normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("en-IE");
const entries = questions.map(question => ({
  question, key: cueKey(question.cue), index: searchableText(question), card: makeQuestionCard(question)
})).sort((a, b) => a.key.localeCompare(b.key, "en-IE") || a.question.question.localeCompare(b.question.question, "en-IE"));
function shortCue(question){
  return interviewCues[question.id] || question.cardTitle || question.cue;
}

function searchableText(q){
  const documents=Object.keys(sourceRegistry.references?.[q.id] || {}).map(id=>sourceRegistry.documents[id]);
  const titles=documents.flatMap(doc=>doc ? [doc.title,doc.issuer+" "+doc.title] : []);
  const readings=(q.highlightedReading||[]).flatMap(r=>[r.label,r.title,r.document?.replaceAll("-"," ")]);
  return cueKey([shortCue(q),q.cue,q.cardTitle,q.question,q.topic,...q.answer,...q.mediumAnswer,...q.longAnswer,
    ...(q.guideFor || q.study ? readGuide(q) : []),q.study?.title,q.study?.case,...(q.study?.pdfs||[]).map(id=>sourceRegistry.documents[id]?.title || id.label),
    ...q.signposts.map(s=>s.text),...(q.searchAliases||[]),q.sourceLabel,q.resourceLabel,
    ...(q.documentSummary||[]).map(d=>d.heading),...titles,...documents.flatMap(d=>[d?.focus,...(d?.passages||[]).map(p=>p.label)]),...readings].filter(Boolean).join(" ")).replaceAll("visualiz","visualis");
}
for(const {card,question} of entries){
  const title=card.querySelector(".question-title");
  title.title=title.textContent;
  title.replaceChildren(questionIndex(question),shortCue(question));
  const wording=document.createElement("span");
  wording.className="row-question";
  wording.textContent=question.question;
  title.after(wording);
}
const entryById = new Map(entries.map(e=>[e.question.id,e]));
const domainGroups = new Map();
let view = "cues";
let selectedDomain = "";
let selectedTopic = "";

let readingRoute = false;
const domainSlug = domain => domainSlugs.get(domain) || cueKey(domainNames.get(domain) || domain).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function syncRoute(question, domain) {
  if (readingRoute) return;
  const parts = question?.id
    ? [domain ? domainSlug(domain) : "cues", question.id]
    : domain ? [domainSlug(domain), ...(selectedTopic ? ["topic", topicSlug(selectedTopic)] : [])] : view === "domains" ? [] : [view];
  if (question?.study && openCardPosition?.card.querySelector('.deep-dive-toggle[aria-expanded="true"]')) parts.push("study");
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
  const {card} = openCardPosition;
  for(const [node,place] of openCardPosition.reading) place.replaceWith(node);
  const focused = card.contains(document.activeElement) ? document.activeElement : null;

  focused?.focus({preventScroll: true});
  openCardPosition = null;
}
function revealAnswer(card) {
  requestAnimationFrame(() => {
    if (openCardPosition?.card !== card) return;
    // Keep the domain menu (including the phone picker) above the answer.
    if (reader.classList.contains("reading-question")) {
      window.scrollTo({top: 0, behavior: "instant"});
      return;
    }
    document.documentElement.style.setProperty("--lookup-offset", (header.offsetHeight + 6) + "px");
    card.scrollIntoView({block: "start", behavior: "instant"});
  });
}
function prepareOpenCard(entry) {
  if (openCardPosition && openCardPosition.card !== entry?.card) {
    restoreCardPosition();
    if (!entry) window.scrollTo(0, 0);
  }
  if (!entry || openCardPosition) return;
  const {card, question} = entry;


  const focused = card.contains(document.activeElement) ? document.activeElement : null;

  // Keep the cards in the same order for the question menu and Read & next.
  const reading = [...card.querySelectorAll(".question-files,.answer-takeaways,.extra-reading")].filter(node=>!node.closest('[id$="-deep-dive"]')).map(node=>{
    const place=document.createComment("study material");
    node.before(place);
    return [node,place];
  });
  openCardPosition = {card,reading};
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
study.setAttribute("aria-label","Reference files");
area.after(study);
const documentsByTopic = {
 inclusion:[0,9,3,1,6,10,2,12,5,16,13],
 autism:[2,13,4,0,3,5,6], assessment:[7,14,8,5,12,15,0,9], teaching:[16,15,7,12,5,10],
 classroom:[16,13,3], planning:[4,7,5], contribution:[10,3], experience:[15,9,13,0,3,1,6,10], ethos:[10,3], safeguarding:[3,0,13], cpd:[15,9,6,10,13]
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
markedPages.push([29,6,16,17,21],[21,5,15,16]);
for(const topic of ["assessment","teaching","planning","safeguarding","experience","inclusion","contribution"]){
  documentsByTopic[topic].unshift(aiV2);
}
documentsByTopic["digital"]=[aiV2,15];
const senPolicy=studyFiles.length;
studyFiles.push("Community-School-SEN-Policy-Highlighted-V1.pdf");
markedPages.push([3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,20,21,22,23,24,25,26]);
documentsByTopic.inclusion.unshift(senPolicy);
const guidancePlan=studyFiles.length;
const guidanceSource=sourceRegistry.documents["caimins-guidance"];
studyFiles.push(guidanceSource.localPath.split("/").pop());
markedPages.push([5,6,7,8,9,10,11,13,15,16,18,19,25,27,28,31,32,35,38,40,41,42,45,46,48,49,50,53,54,56,57,58,59,61,62,65,68,69,70,73,74,75,76,77,81,84,86,88,89,91,92,94,95,97,98,99,100,101,102,103,105,107,108,109,110,111,112,115,116]);
documentsByTopic.contribution.unshift(guidancePlan);
// Each registered book has one destination for its cover, reading notes and page picker.
const registeredBooks=new Map();
const bookIndex=new Map();
for(const [id,doc] of Object.entries(sourceRegistry.documents)){
  if(!doc.localPath && !doc.cover)continue;
  const file=doc.localPath ? doc.localPath.split("/").pop() : id;
  let i=studyFiles.indexOf(file);
  if(i<0){
    i=studyFiles.push(file)-1;
    markedPages.push([...new Set(doc.passages.map(p=>p.page))].sort((a,b)=>a-b));
  }
  registeredBooks.set(i,{...doc,id});
  bookIndex.set(id,i);
}
const studyIndex = new Map(studyFiles.map((file,i)=>[file.split("-Highlighted")[0],i]));
function studyUrl(i,page){
  const doc=registeredBooks.get(+i);
  return (doc ? readingUrl(doc) : "./reading/"+studyFiles[i])+(page?"#page="+page:"");
}
// Keep the original publisher when a PDF is hosted by another organisation.
// Resolve each publication once, including copies already used by the cards.
const publications = new Map(Object.entries(nationalReading.other));
const publicationTitles=new Map();
const publisherList = Object.entries(nationalReading.publishers).map(([key, group])=>{
  const works=[];
  for(const entry of group.works){
    const fromRegistry=typeof entry==="string";
    const doc=fromRegistry ? sourceRegistry.documents[entry] : entry;
    if(!doc || (doc.reading && !studyIndex.has(doc.reading)))continue;
    const url=doc.card ? cardData[doc.card]?.[doc.field || "sourceHref"]?.split("#")[0]
      : doc.reading ? studyUrl(studyIndex.get(doc.reading)) : doc.url;
    if(!url)continue;
    const item={title:doc.title,url,issuer:key};
    const original=doc.originalCard ? cardData[doc.originalCard]?.[doc.field || "sourceHref"] : url;
    if(original)publicationTitles.set(original.split("#")[0],key+" · "+doc.title);
    publications.set(fromRegistry ? entry : doc.id,item);
    works.push(item);
  }
  return {...group,key,works};
}).sort((a,b)=>b.works.length-a.works.length);

function referenceLink(url,text,title){
  const link=document.createElement("a");
  link.href=url;
  link.target="_blank";
  link.rel="noopener";
  link.textContent=text;
  if(title)link.title=title;
  return link;
}

// Reuse the directory across questions, including the reader's chosen order.
function sourceDirectory(){
  const section=document.createElement("section");
  section.className="national-sources";
  section.setAttribute("aria-label","National sources");
  section.innerHTML='<div class="source-row"><strong>National sources</strong><div class="source-links"></div><button type="button"></button><button type="button" aria-expanded="false" aria-controls="publication-list">Browse PDFs</button></div><div id="publication-list" hidden><p>Each PDF edition counts once in this reading list. School copies are excluded. Joint publications appear under one source. NEPS is listed separately from the Department.</p></div>';
  const links=section.querySelector(".source-links");
  const list=section.querySelector("#publication-list");
  const [sort,browse]=section.querySelectorAll("button");
  const groups=publisherList.map(group=>{
    const {name,key,works,url,focus}=group;
    const quick=url && referenceLink(url,key,name+" · "+focus);
    if(quick){
      const count=document.createElement("span");
      count.textContent=works.length;
      quick.append(" ",count);
      quick.setAttribute("aria-label",name+" · "+works.length+" PDFs · Open website");
    }
    const groupList=document.createElement("details");
    const summary=document.createElement("summary");
    summary.textContent=(name.startsWith(key) ? name : key+" · "+name)+" ("+works.length+")";
    groupList.append(summary);
    if(focus){
      const description=document.createElement("p");
      description.textContent=focus+" · ";
      description.append(referenceLink(url,"Official website ↗"));
      groupList.append(description);
    }
    const items=document.createElement("ul");
    for(const doc of works){
      const item=document.createElement("li");
      item.append(referenceLink(doc.url,doc.title));
      items.append(item);
    }
    groupList.append(items);
    return {quick,groupList};
  });
  let mostFirst=readPreference("mostPdfsFirst",true);
  function order(){
    const main=groups.slice(0,6);
    if(!mostFirst)main.reverse();
    links.replaceChildren(...main.map(g=>g.quick).filter(Boolean));
    for(const g of [...main,...groups.slice(6)])list.append(g.groupList);
    sort.textContent=mostFirst ? "Fewest first ↑" : "Most first ↓";
  }
  sort.onclick=()=>{
    mostFirst=!mostFirst;
    savePreference("mostPdfsFirst",mostFirst);
    order();
  };
  browse.onclick=()=>{
    list.hidden=!list.hidden;
    browse.setAttribute("aria-expanded",String(!list.hidden));
    browse.textContent=list.hidden ? "Browse PDFs" : "Close list";
  };
  order();
  return section;
}
const nationalDirectory=sourceDirectory();
const coverIssuers=new Map();
for(const group of publisherList){
  for(const doc of group.works){
    const index=studyFiles.indexOf(doc.url.split("/").pop());
    if(index>=0)coverIssuers.set(index,group.key);
  }
}
for(const [index,issuer] of [[5,"NCCA / CCEA"],[6,"Department"],[8,"NEPS / ERC"],[14,"GL Assessment"],[15,"Well Connected"],[16,"Well Connected"],[aiV2,"Department"]]){
  coverIssuers.set(index,issuer);
}

function policyLinks(key,doc){
  const refs=nationalReading.policies[key] || [];
  const block=document.createElement("div");
  block.className="policy-sources";
  // A page on the left opens the school wording. The title opens its source.
  block.append(referenceLink(doc.url,(doc.shelfLabel || doc.title)+" · School original ↗",doc.title+" · "+doc.issuer));
  for(const [index,ref] of refs.entries()){
    const source=publications.get(ref.id);
    if(!source && !ref.note)continue;
    let parent=block;
    if(index>=3){
      if(!block.querySelector("details")){
        const more=document.createElement("details");
        const summary=document.createElement("summary");
        summary.textContent="More sources ("+(refs.length-3)+")";
        more.append(summary);
        block.append(more);
      }
      parent=block.querySelector("details");
    }
    const row=document.createElement("div");
    if(ref.schoolPage){
      const page=referenceLink(readingUrl(doc)+"#page="+ref.schoolPage,"p. "+ref.schoolPage);
      page.title=doc.shelfLabel+" · PDF p. "+ref.schoolPage;
      page.setAttribute("aria-label",page.title+" · "+(ref.label || ref.note));
      row.append(page);
    }else{
      const tag=document.createElement("em");
      tag.textContent="Related";
      row.append(tag);
    }
    if(ref.note){
      const note=document.createElement("small");
      note.textContent=ref.note;
      row.append(note);
      parent.append(row);
      continue;
    }
    const url=ref.at ? source.url.split("#")[0]+"#page="+ref.at : source.url;
    const title=source.title+(ref.at ? " · PDF p. "+ref.at : "")+(ref.printed ? " · printed p. "+ref.printed : "");
    const link=referenceLink(url,ref.label,title);
    link.setAttribute("aria-label",ref.label+" · "+title);
    row.append(link);
    parent.append(row);
  }
  return block;
}

function domainBooks(topic,domain,q) {
  const members=questions.filter(item=>item.domain===domain);
  const links=new Map();
  const guide=topic==="ethos" ? Object.keys(sourceRegistry.ethosGuide) : [];
  if(q?.summarySizes)guide.sort((a,b)=>Number(b===q.id)-Number(a===q.id));
  const keys=new Set([...guide,...(sourceRegistry.domainPdfs[topic]||[]),
    ...members.flatMap(item=>Object.keys(sourceRegistry.references[item.id]||{}))]);
  const school=[], covered=new Set();
  for(const id of keys){
    const doc=sourceRegistry.documents[id];
    if(!doc)continue;
    const url=doc.url.split("#")[0];
    if(bookIndex.has(id)){
      school.push(bookIndex.get(id));
      covered.add(url);
    }else if(/\.pdf$/i.test(url))links.set(url,doc.title+" · "+doc.issuer);
  }
  for(const item of members)for(const [href,label] of [[item.sourceHref,item.sourceLabel],[item.studyHref],[item.resourceHref,item.resourceLabel]]){
    const url=href?.split("#")[0];
    if(!url?.startsWith("https://") || !/\.pdf$/i.test(url) || url.includes("/competencies/reading/") || covered.has(url) || links.has(url))continue;
    links.set(url,publicationTitles.get(url)||label||decodeURIComponent(url.split("/").pop()).replace(/[-_]/g," ").replace(/\.pdf$/i,""));
  }
  const sse=["assessment","contribution"].includes(topic) ? sourceRegistry.sse.map(id=>bookIndex.get(id)) : [];
  const selected=Object.keys(sourceRegistry.references[q?.id]||{}).map(id=>bookIndex.get(id)).filter(i=>i!=null);
  // Keep the booklet and its two companions together even when the question has its own reading.
  const featured=topic==="autism"
    ? [studyIndex.get("Autism"),bookIndex.get("autism-indicators"),bookIndex.get("autism-note")]
    : guide.map(id=>bookIndex.get(id));
  const priority=["gdpr","secure"].includes(q?.id)
    ? [bookIndex.get("caimins-data"), bookIndex.get("toolkit"), bookIndex.get("gov-privacy"), aiV2, studyIndex.get("Continuum-of-Support"), studyIndex.get("Inclusive-Education")] : [];
  const other=[...new Set([...priority.filter(i=>i!=null),...featured.filter(i=>i!=null),...selected,...questionReadings(q).map(r=>r.index),...school,
    ...(documentsByTopic[topic]||[]),...members.flatMap(m=>questionReadings(m).map(r=>r.index))])].filter(i=>!sse.includes(i));
  return {sse,other,links};
}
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
  tile.dataset.readingKey=documentKey;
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

function ethosNotes(selected){
  const section=document.createElement("section");
  section.className="ethos-notes";
  section.innerHTML="<h3>Ethos in practice</h3>";
  const notes=Object.entries(sourceRegistry.ethosGuide);
  if(selected?.summarySizes)notes.sort(([a],[b])=>Number(b===selected.id)-Number(a===selected.id));
  for(const [id,indices] of notes){
    const doc=sourceRegistry.documents[id];
    const item=document.createElement("article");
    const title=document.createElement("h4");
    title.textContent=doc.localPath ? doc.issuer+" · "+doc.title : doc.title;
    item.append(title);
    for(const index of (selected?.id===id && sourceRegistry.references[id]?.[id]) || indices){
      const p=doc.passages[index];
      const row=document.createElement("p");
      const link=referenceLink(readingUrl(doc)+"#page="+p.page,"p. "+p.page,p.label);
      link.setAttribute("aria-label",doc.title+" · PDF p. "+p.page+" · "+p.label);
      const mark=document.createElement("mark");
      mark.textContent=p.phrase;
      row.append(link," ",mark,document.createElement("br"),p.note);
      item.append(row);
    }
    if(doc.profile) item.append(referenceLink(doc.profile.url,doc.profile.label));
    section.append(item);
  }
  return section;
}

// Put the current school plan and the later national guidance before the archive.
function currentSseReading(selected){
  const panel=document.createElement("section");
  panel.className="current-sse";
  const title=document.createElement("h3");
  title.textContent="St Caimin’s · School self-evaluation 2026–27";
  panel.append(title);
  const nav=document.createElement("nav");
  nav.className="study-links";
  nav.setAttribute("aria-label","Current SSE and AI questions");
  for(const id of ["sse-2026","sse-monitoring","digital-ai-current","sip-2026"]){
    if(selected!==id && questionById.has(id))nav.append(questionLink(id));
  }
  panel.append(nav);
  const sources=sourceRegistry.documents;
  const files=document.createElement("div");
  files.className="study-links";
  for(const [id,label,href] of [
    ["caimins-sse","2026–27 plan · Highlighted PDF",readingUrl(sources["caimins-sse"])+"#page=3"],
    ["ai-schools-v2","AI V2 · Highlighted PDF",studyUrl(aiV2,3)]
  ]){
    const row=document.createElement("div");
    const link=referenceLink(href,label,sources[id].title);
    link.dataset.publication=id;
    row.append(link);
    files.append(row);
  }
  panel.append(files);
  const pages=document.createElement("nav");
  pages.className="assessment-links";
  pages.setAttribute("aria-label","Department AI guidance V2 · PDF pages");
  const start=document.createElement("strong");
  start.textContent="Read AI V2";
  pages.append(start);
  const doc=sources["ai-schools-v2"];
  for(const [index,label] of [[0,"What changed"],[1,"Coursework"],[4,"Four Ps"],[2,"Teacher judgement"],[6,"Risk and privacy"],[5,"Checklist"]]){
    const {page,label:detail}=doc.passages[index];
    pages.append(referenceLink(readingUrl(doc)+"#page="+page,label+" · p. "+page,detail));
  }
  panel.append(pages);
  return panel;
}

// A study is a view of its existing question. Keep its number, audio and review history.
const guideBookmarks = new Set(readPreference("guideBookmarks", []));
const bookmarkMenu = document.createElement("section");
bookmarkMenu.className = "guide-bookmarks";
toolsMenu.querySelector(".lookup-menu").append(bookmarkMenu);
function studyLink(q) {
  const link = questionLink(q.id);
  link.href += "/study";
  link.onclick = () => {
    toolsMenu.open = false;
    if (location.hash === link.hash) focusStudy(entryById.get(q.id));
  };
  return link;
}
function focusStudy(entry) {
  if (openCardPosition?.card !== entry.card) return;
  const toggle = entry.card.querySelector(".deep-dive-toggle");
  if (toggle?.getAttribute("aria-expanded") === "false") toggle.click();
  else {
    entry.card.querySelector(".dive-play")?.focus({preventScroll:true});
    entry.card.querySelector(".extra-reading")?.scrollIntoView({block:"start"});
  }
}
function showBookmarks() {
  const title = document.createElement("strong");
  title.textContent = "Bookmarked studies";
  bookmarkMenu.replaceChildren(title);
  for (const id of guideBookmarks) {
    const q = questionById.get(id);
    if (q?.study) bookmarkMenu.append(studyLink(q));
  }
  bookmarkMenu.hidden = bookmarkMenu.childElementCount === 1;
}
showBookmarks();
area.addEventListener("click", event => {
  const q = questionById.get(openCardPosition?.card.id);
  if (q?.study && event.target.closest(".deep-dive-toggle")) syncRoute(q, q.domain);
});

function practiceStudy(q) {
  const section = document.createElement("section");
  section.className = "practice-study";
  section.setAttribute("aria-label",q.study.title);
  const bar = document.createElement("div");
  bar.className = "study-heading";
  const heading = document.createElement("h2");
  heading.textContent = q.study.title;
  const guide = studyLink(q);
  guide.textContent = "Open study guide";
  const bookmark = document.createElement("button");
  bookmark.type = "button";
  const paint = () => {
    const saved = guideBookmarks.has(q.id);
    bookmark.setAttribute("aria-pressed",String(saved));
    bookmark.textContent = saved ? "Bookmarked in More" : "Bookmark study";
    bookmark.title = saved ? "Remove this bookmark" : "Save in More on this device";
  };
  bookmark.onclick = () => {
    if (guideBookmarks.has(q.id)) guideBookmarks.delete(q.id);
    else guideBookmarks.add(q.id);
    savePreference("guideBookmarks",[...guideBookmarks]);
    paint();
    showBookmarks();
  };
  paint();
  bar.append(heading,guide,bookmark);
  const task = document.createElement("p");
  task.textContent = q.study.case;
  const comparison = document.createElement("div");
  comparison.className = "practice-comparison";
  for (const [label,example] of q.study.comparison) {
    const block = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = label;
    block.append(title,example);
    comparison.append(block);
  }
  const title = document.createElement("h3");
  title.textContent = "PDF references";
  const list = document.createElement("ul");
  list.className = "study-links topic-pdfs";
  for (const ref of q.study.pdfs) {
    const id = typeof ref === "string" ? ref : ref.id;
    const doc = sourceRegistry.documents[id] || publications.get(id);
    const passage = typeof ref === "string" ? doc?.passages?.[0] : ref;
    if (!doc?.url || !passage?.page) continue;
    const row = document.createElement("li");
    const link = referenceLink(readingUrl(doc)+"#page="+passage.page,
      (doc.shelfLabel || passage.label || doc.title)+" · p. "+passage.page,doc.title);
    link.dataset.publication = id;
    const note = document.createElement("p");
    note.textContent = passage.note;
    row.append(link,note);
    list.append(row);
  }
  section.append(bar,task,comparison,title,list);
  return section;
}

function showStudyMaterial(domain, entry){
  study.replaceChildren();
  study.hidden=!!entry?.question.inspectionPages || (area.hidden && domain!=="CPD") || (!domain && view!=="cues");
  if(study.hidden)return;
  const topic=domainSlug(domain);
  const notes=document.createDocumentFragment();
  if(entry && openCardPosition){
    const heading=document.createElement("h2");
    heading.textContent="Reference files";
    study.append(heading);
    for(const [node] of openCardPosition.reading){node.hidden=false;notes.append(node);}
  }
  const currentId=entry?.question.id;
  if((!currentId && ["assessment","contribution","digital"].includes(topic)) ||
     ["sse-numeracy","sse-reading","sse-2026","sse-monitoring","inspection-sse","sip-2026","sip-evolution","ai-plan","digital-ai-current","digital-ai-current-study","digital-ai-current-star","ai-approach","ai-assessment"].includes(currentId)){
    study.append(currentSseReading(currentId));
  }
  if(topic==="assessment"){
    const question=entry?.question;
    const topicId=question?.guideFor || question?.exampleFor || question?.id;
    const groups=[...document.getElementById("assessment-reading").content.querySelectorAll(".assessment-guide")];
    const chosen=groups.find(group=>group.dataset.cards.split(" ").includes(topicId)) || (!question && groups[0]);
    const links=document.createElement("nav");
    links.className="assessment-links";
    links.setAttribute("aria-label","Assessment reading");
    for(const group of groups.slice(0,3)){
      const a=document.createElement("a");
      a.href="#/assessment/"+group.dataset.cards.split(" ")[0];
      a.textContent=group.querySelector("h2").textContent;
      if(group===chosen)a.setAttribute("aria-current","true");
      links.append(a);
    }
    const all=document.createElement("a");
    all.href="./assessment-resources.html";
    all.textContent="All assessment resources →";
    links.append(all);
    if(chosen){
      study.querySelector("h2")?.remove();
      study.append(chosen.cloneNode(true));
    }
    study.append(links);
  }
  // Cross-domain links are study resources, separate from the numbered questions.
  const related={
    teaching:["reluctant","literacy","exceptionally-able"],inclusion:["working-in-a-special-class","referral"],
    safeguarding:["reluctant","gdpr"],assessment:["differentiating-upwards","assessment-cat4-iq"],
    cpd:["effectiveness","collegiality","studentvoice"],experience:["development","effectiveness"]
  }[topic];
  if(related && !entry){
    const links=document.createElement("nav");
    links.className="study-links";
    links.setAttribute("aria-label","Related questions");
    for(const id of related)if(questionById.has(id))links.append(questionLink(id));
    notes.append(links);
  }
  const relatedAI = {
    "digital":["contribution/ai-plan","St Caimin’s · AI and school improvement"],
    teaching:["digital/ai-differentiation","ICT, AI and Digital Learning · Differentiation"],
    inclusion:["digital/ai-differentiation","ICT, AI and Digital Learning · Differentiation"],
    assessment:["digital/ai-assessment","AI · Assessment"],
    planning:["digital/ai-authenticity","AI · Authenticity"],
    safeguarding:["digital/ai-privacy","AI · Data protection"],
    experience:["digital/ai-approach","AI · My approach"],
    contribution:["digital/ai-contribution","ICT, AI and Digital Learning · School contribution"]
  }[topic];
  if(relatedAI && !entry){
    const jump=document.createElement("a");
    jump.href="#/"+relatedAI[0];jump.textContent=relatedAI[1];
    jump.style.cssText="display:block;margin:.6rem 0;font-weight:600";
    notes.append(jump);
  }
  resources.linkTerms(notes, entry?.question);
  if (entry?.question.id === "dimensions") {
    const shortcut = document.querySelector(".ty-start").cloneNode(false);
    shortcut.textContent = "Read the four Student Dimensions · PDF p. 6";
    notes.append(shortcut);
  }
  const selected=entry?.question;
  const readings=questionReadings(selected);
  const cue=cueKey(selected?.cardTitle || selected?.cue || search.value);
  const {sse,other,links}=domainBooks(topic,domain,selected);
  const ids=[...sse,...other];
  if(domain && topic!=="applications")notes.append(nationalDirectory);
  if(!ids.length){
    study.append(notes);
    return;
  }
  const bar=document.createElement("div");
  bar.className="cover-tools";
  bar.innerHTML='<strong>Highlighted PDFs</strong><button type="button" aria-label="Smaller covers">−</button><button type="button" aria-label="Larger covers">+</button>';
  const grid=document.createElement("div");
  grid.className="cover-grid";
  const reports=document.createElement("div");
  reports.className="cover-grid sse-files";
  const citations=document.createElement("div");
  citations.className="policy-list";
  const size=delta=>{
    coverSize=Math.min(240,Math.max(64,coverSize+delta));
    study.style.setProperty("--cover",coverSize+"px");
    bar.children[1].disabled=coverSize===64;
    bar.children[2].disabled=coverSize===240;
  };
  bar.children[1].onclick=()=>size(-16);
  bar.children[2].onclick=()=>size(16);
  size(0);
  const picker=document.createElement("details");
  picker.innerHTML='<summary>Jump to a highlighted page</summary><select aria-label="Document"></select> <select aria-label="Highlighted page"></select> <a target="_blank" rel="noopener">Open PDF ↗</a>';
  const hasOriginal=ids.some(i=>registeredBooks.get(i)?.cover);
  if(hasOriginal)picker.querySelector("summary").textContent="Jump to a reading page";
  const [book,page]=picker.querySelectorAll("select");
  const voicePages={0:3,3:21,13:11,10:79};
  const chosen=i=>readings.find(ref=>ref.index===Number(i));
  const first = i => {
    if(registeredBooks.has(+i)){
      const doc=registeredBooks.get(+i);
      const index=sourceRegistry.references[selected?.id]?.[doc.id]?.[0] ?? (doc.cover ? 0 : undefined);
      const p=doc.passages[index]?.page;
      if(p && markedPages[i].includes(p) && !chosen(i))return p;
    }
    if(Number(i)===senPolicy && !chosen(i)) return 20;
    if(Number(i)===aiV2 && ["gdpr","secure"].includes(selected?.id))return 21;
    if(Number(i)===aiV2 && !chosen(i)) return ({planning:6,teaching:16,inclusion:17})[topic] || 29;
    const reading=chosen(i);
    if (reading) return reading.page;
    if (Number(i) === 5 && topic === "inclusion" && !cue.includes("differentiation")) return 80;
    return (cue.includes("voice") && voicePages[i]) || markedPages[i][0];
  };
  for(const i of ids){
    const doc=registeredBooks.get(i);
    const name=doc?.shelfLabel || doc?.title || studyFiles[i].split("-Highlighted")[0].replace("PPAD-E","PPAD‑E").replaceAll("-"," ");
    book.add(new Option(name,i));
    const a=document.createElement("a");
    const direct=doc?.cover || (topic==="ethos" && sourceRegistry.ethosGuide[doc?.id]);
    a.href=studyUrl(i,doc && !direct ? null : first(i));
    a.target="_blank";a.rel="noopener";
    const ref=chosen(i);
    a.title=ref ? ref.source+" · "+ref.heading+" · PDF p. "+ref.page : name;
    a.setAttribute("aria-label",direct ? name+" · PDF p. "+first(i) : doc ? name+" · Highlighted reading guide" : ref ? a.title : name+" — highlighted page "+first(i));
    const cover=document.createElement("span");
    cover.style.backgroundPosition=(i%5*25)+"% "+Math.floor(i/5)*50+"%";
    if(doc?.cover){
      cover.className="publisher-cover";
      cover.textContent=name;
      const image=new Image();
      image.alt="";
      image.onerror=()=>image.remove();
      image.src=doc.cover;
      cover.append(image);
    }else if(i>=15)cover.style.background="white url("+studyUrl(i,1).split("#")[0].replace(".pdf",".png")+") center/contain no-repeat";
    const tile = readingTile(a,cover,name,studyFiles[i].split("-Highlighted")[0]);
    const label=a.cloneNode(false);
    label.removeAttribute("aria-label");
    label.className="file-title";
    label.textContent=i===senPolicy?"A Community School SEN Policy":i===aiV2?"V2 · AI in Schools":i===aiV1?"V1 · AI in Schools":name;
    tile.insertBefore(label,a.nextSibling);
    if(doc){
      const focus=document.createElement("small");
      focus.textContent=doc.focus;
      if(direct){
        const page=document.createElement("mark");
        page.textContent="PDF p. "+first(i);
        label.append(page);
      }
      tile.dataset.book=doc.id;
      label.after(focus);
      if(doc.localPath && nationalReading.policies[doc.id])citations.append(policyLinks(doc.id,doc));
      (sse.includes(i)?reports:grid).append(tile);
    }else{
      const institution=document.createElement("small");
      institution.textContent=coverIssuers.get(i) || "";
      if(i===aiV2 && ["gdpr","secure"].includes(selected?.id)){
        label.textContent="Data protection and AI";
        institution.textContent="Department of Education and Youth · AI guidance V2 · PDF p. 21";
      }
      if(institution.textContent)label.after(institution);
      grid.append(tile);
    }
  }
  page.onchange=()=>picker.querySelector("a").href=studyUrl(book.value,page.value);
  book.onchange=()=>{
    const doc=registeredBooks.get(+book.value);
    const key=doc?.id;
    page.replaceChildren(...markedPages[book.value].map(p=>{
      const topic=sourceRegistry.references[selected?.id]?.[key]?.map(i=>doc.passages[i]).find(item=>item?.page===p)
        || doc?.passages.find(item=>item.page===p);
      return new Option("Page "+p+(topic ? " · "+topic.label : ""),p);
    }));
    page.value=first(book.value);
    page.onchange();
  };
  const preferred=Object.keys(sourceRegistry.references[selected?.id]||{}).map(id=>bookIndex.get(id)).find(i=>ids.includes(i));
  book.value=String(readings[0]?.index ?? preferred ?? ids[0]);
  book.onchange();
  const sections=[
    [reports,"School self-evaluation · "+sse.length+" reports and plans"],
    [grid,topic==="ethos" ? "Ethos · Reference files" : hasOriginal ? "Reference files" : "Highlighted PDFs"]
  ].filter(([node])=>node.childElementCount);
  let firstShelf=true;
  for(const [node,title] of sections){
    if(firstShelf){
      const heading=study.querySelector("h2");
      if(heading && sections.length===1)bar.querySelector("strong").replaceWith(heading);
      else bar.querySelector("strong").textContent=title;
      study.append(bar);
      firstShelf=false;
    }else{
      const heading=document.createElement("h3");
      heading.textContent=title;
      study.append(heading);
    }
    study.append(node);
  }
  // Preserve the full report collection and the original source notes.
  if(topic==="ethos")study.append(ethosNotes(selected));
  study.append(notes,picker);
  if(citations.childElementCount){
    const heading=document.createElement("h3");
    heading.textContent="School documents and their sources";
    const hint=document.createElement("p");
    hint.className="sources-hint";
    hint.textContent="Page numbers open the school policy. The links beside them open the guidance it cites.";
    study.append(heading,hint,citations);
  }
  // Expose the remaining PDFs without repeating a source already next to a policy.
  for(const link of study.querySelectorAll(".policy-sources a,.study-links a,.assessment-guide a")){
    links.delete(link.href.split("#")[0]);
  }
  if(links.size){
    const heading=document.createElement("h3");
    heading.textContent="Further PDF references";
    const list=document.createElement("ul");
    list.className="further-pdfs";
    for(const [url,label] of links){
      const row=document.createElement("li");
      row.append(referenceLink(url,label));
      list.append(row);
    }
    study.append(heading,list);
  }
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
  reader.classList.toggle("reading-question", Boolean(entry));
  prepareOpenCard(entry);
  const question = entry?.question;
  syncQuestionMenu(question?.id);
  const domain = question?.domain || (view === "domains" ? selectedDomain : "");
  inspectionReading.show(question?.inspectionPages ? "" : domainSlug(domain) === "contribution" ? "inspection" : domainSlug(domain), question);
  showWordWall(domain, question);
  resources.show(domainSlug(domain), domainNavNames.get(domain) || domain, question);
  showStudyMaterial(domain,entry);
  if (question?.study) study.prepend(practiceStudy(question));
  const sectionName = domainNames.get(domain) || domain || (view === "cues" ? "Cues" : "Home");
  const cardName = question && questionTitle(question);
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
  const waitingForDomain = view === "domains" && !selectedDomain && !search.value.trim();
  document.getElementById("home-prompt").hidden = !waitingForDomain;
  const selectedPanel = view === "domains" && contentPanels.get(selectedDomain);
  for (const panel of contentPanels.values()) panel.hidden = panel !== selectedPanel;
  postsPanel.hidden = selectedPanel !== applicationsPanel;
  cpdPanel.hidden = view !== "domains" || selectedDomain !== "CPD";
  area.hidden = Boolean(selectedPanel);
  search.hidden = document.getElementById("search-label").hidden = area.hidden;
  const prefix = cueKey(search.value);
  const byNumber = /^\d+\.\d+$/.test(prefix);
  let count = 0;
  const visibleDomains = new Set();
  const terms=prefix.replaceAll("visualiz","visualis").split(/\s+/);
  for (const {key, index, question, card} of entries) {
    const matches = byNumber ? question.questionNumber===prefix : terms.every(term=>index.includes(term));
    const show = !waitingForDomain && !area.hidden && (letterFilter ? key.startsWith(prefix) : matches)
      && (prefix || view !== "domains" || !selectedDomain || (question.domain === selectedDomain && (!selectedTopic || question.topic === selectedTopic)));
    if (!show && !card.hidden) card.querySelector('.question-toggle[aria-expanded="true"]')?.click();
    card.hidden = !show;
    if (show) {
      count++;
      visibleDomains.add(question.domain);
    }
  }
  // Use one snapshot of the displayed order. Recently studied dates can change
  // while a card is open, without moving that card under the reader.
  const domain=interviewMap.find(d=>d.key===selectedDomain);
  const cards=[...area.querySelectorAll(".card:not([hidden])")];
  if(prefix){
    // Put exact cues and aliases first, retaining priority order for equal matches.
    const rank=card=>{
      const q=questionById.get(card.id);
      if([shortCue(q),q.cue,...(q.searchAliases||[])].some(label=>cueKey(label)===prefix))return 0;
      if(cueKey(q.question).includes(prefix))return 1;
      return entryById.get(card.id).index.includes(prefix) ? 2 : 3;
    };
    cards.sort((a,b)=>rank(a)-rank(b));
  }
  reader.classList.toggle("searching",Boolean(prefix));
  const aside=document.getElementById("topics");
  aside.hidden=!cards.length;
  const numbers=document.getElementById("number-cues");
  document.getElementById("number-control").hidden=!!selectedDomain;
  area.classList.toggle("numbered",!!domain || numbers.checked);
  // Keep the selected section's reading material while offering every section
  // of the domain in the same menu, in the chosen study order.
  const navigation=navigationBySection.get(selectedDomain);
  if(navigation && !prefix && !selectedTopic && navigation.sections.length>1){
    const members=orderedEntries().filter(({question})=>navigationBySection.get(question.domain)===navigation);
    count=members.length;
    renderQuestionMenu(domain,members.map(entry=>entry.card));
  }
  else if(cards.length)renderQuestionMenu(prefix || !domain ? null : domain,cards);
  else aside.replaceChildren();
  for (const [domain, heading] of domainGroups) heading.hidden = !visibleDomains.has(domain);
  document.getElementById("no-matches").hidden = waitingForDomain || area.hidden || count > 0;
  document.getElementById("empty-label").textContent = prefix ? "No matching cues." : "No cues in this selection yet.";
  const tally = (n, item) => n + " " + item + (n === 1 ? "" : "s");
  document.getElementById("result-count").textContent =

    selectedPanel === applicationsPanel ? tally(postData.length, "post") :

    waitingForDomain ? "" : tally(count, "question");
  paintReview();
  updateLocationTrail();
}

function arrangeCards() {
  restoreCardPosition();
  const ordered=orderedEntries();
  for (const heading of domainGroups.values()) heading.remove();
  domainGroups.clear();
  if (view === "domains") {
    for (const [domain, label] of domainNames) {
      const members = ordered.filter(entry => entry.question.domain === domain);
      if (!members.length) continue;
      const heading = document.createElement("h2");
      heading.className = "domain-heading";
      const backToDomain = document.createElement("button");
      backToDomain.type = "button";
      backToDomain.className = "domain-heading-button";
      backToDomain.textContent = domainTitle(interviewMap.find(d=>d.key===domain));
      backToDomain.title = "Return to the " + label + " questions";
      backToDomain.addEventListener("click", () => showDomain(domain));
      heading.append(backToDomain);
      if (domainSlug(domain) === "contribution") {
        const reports = document.createElement("a");
        reports.className = "ty-jump";
        reports.href = "#/inspection/reports/caimins";
        reports.textContent = "School reports";
        reports.onclick = () => { if (location.hash === reports.hash) inspectionReading.openReports("caimins"); };
        const findings = document.createElement("a");
        findings.className = "ty-jump";
        findings.href = "./inspection-findings.html#science";
        findings.textContent = "Findings · 40 reports";
        heading.append(findings, reports);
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
        for(const activity of document.querySelectorAll("#subjects-panel a[data-activity]")){
          const link=activity.cloneNode(true);
          link.className="ty-jump";
          heading.append(link);
        }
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
    area.append(...ordered.map(entry => entry.card));
  }
  filterCues();
}

function setDomain(name, topic = "") {
  selectedDomain = name;
  selectedTopic = topic;
  document.getElementById("topics").scrollTop=0;
  const groupKey=navigationBySection.get(name)?.key;
  const activeTab=[...domains.children].find(button=>button.dataset.domain===groupKey);
  if(activeTab && domains.scrollWidth>domains.clientWidth) domains.scrollLeft=activeTab.offsetLeft-domains.offsetLeft-16;
  for (const button of domains.children) button.setAttribute("aria-current", String(button.dataset.domain === groupKey));
}

function openFirstQuestion(){
  area.querySelector('.card:not([hidden]) .question-toggle[aria-expanded="false"]')?.click();
}

function showDomain(domain, topic = "") {
  collapseCard();
  setDomain(domain, topic);
  letterFilter = false;
  search.value = "";
  if (sort.value === "recent") arrangeCards();
  applySearch();
}

function selectView(next, destination, topic) {
  const active = openCardPosition?.card.id;
  // An explicit empty destination is home. Other view changes may keep their current domain.
  const domain = destination ?? (questionById.get(active)?.domain || (selectedDomain !== "Applications" && selectedDomain) || "");
  collapseCard();
  view = next;
  search.value = "";
  letterFilter = false;
  setDomain(next === "domains" ? domain : "", topic);
  alphabet.querySelector("[aria-current]")?.removeAttribute("aria-current");
  for (const button of document.getElementById("views").children) {
    button.setAttribute("aria-pressed", String(button.dataset.view === next));
  }
  alphabet.hidden = next !== "cues";
  domains.hidden = false;
  document.getElementById("sort-label").hidden = domain === "Applications" && next === "domains";
  toolsMenu.open = false;
  arrangeCards();
  window.scrollTo(0, 0);
}

function applySearch() {
  collapseCard();
  toolsMenu.open = false;
  alphabet.querySelector("[aria-current]")?.removeAttribute("aria-current");
  filterCues();
  if(!search.value.trim() && selectedDomain) openFirstQuestion();
  window.scrollTo(0, 0);
}

function focusReading(){
  study.tabIndex=-1;
  study.focus({preventScroll:true});
  study.scrollIntoView({block:"start"});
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

function showHome() {
  stopListening();
  if(activeRecorder?.state==="recording")activeRecorder.stop();
  closeQuestionScreen();
  for(const dialog of document.querySelectorAll("dialog[open]"))dialog.close();
  for(const details of document.querySelectorAll("details[open]"))details.open=false;
  for(const dive of area.querySelectorAll('.deep-dive-toggle[aria-expanded="true"]'))dive.click();
  sort.value="priority";
  selectView("domains","");
  domains.scrollLeft=0;
  document.getElementById("competencies-home").focus({preventScroll:true});
}
document.getElementById("competencies-home").addEventListener("click",event=>{
  if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button!==0)return;
  event.preventDefault();
  showHome();
});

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
  if(!hash || hash==="#/"){
    selectView("domains","");
    return;
  }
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
  const aliases = {posts:"applications",jobs:"applications",inspection:"contribution",welfare:"safeguarding",reflection:"cpd",development:"cpd","whole-school":"contribution"};
  const route = aliases[section] || section;
  const entry = id === "topic" || section === "rehearsal" ? null : entries.find(item => item.question.id === id);
  const domain = entry?.question.domain || [...domainNames.keys()].find(name => domainSlug(name) === route);
  // Former combined topic bookmarks start with Literacy. The card ID stays stable.
  if (hash === "#/teaching/topic/literacy-and-numeracy" || hash === "#/rehearsal/teaching/literacy-and-numeracy") {
    const target = section === "rehearsal" ? "rehearsal" : "teaching";
    history.replaceState(history.state, "", location.pathname + location.search + "#/" + target + "/literacy-numeracy");
    return openLinkedQuestion();
  }
  if (section==="teaching" && id==="topic" && path[2]==="reluctant-learners") {
    history.replaceState(history.state,"","#/inclusion/topic/reluctant-learners");
    return openLinkedQuestion();
  }
  if ((section==="assessment" || section==="teaching") && entry && domainSlug(domain)==="inclusion") {
    history.replaceState(history.state,"","#/inclusion/"+entry.question.id);
  }
  if (section === "rehearsal") {
    // Share a whole topic using the same ordered cards as the question menu.
    const group=interviewMap.find(d=>d.slug===id);
    const set=group?.topics.find(t=>topicSlug(t.title)===path[2]);
    if (set) {
      readingRoute=true;
      try { selectView("domains",group.key,set.title); }
      finally { readingRoute=false; }
      startRehearsal({domain:group.key,topic:set.title,showQuestion:true});
      return;
    }
    readingRoute=true;
    try { selectView("domains", id === "caimins" ? "Applications" : questionById.get(id)?.domain || interviewMap[0].key); }
    finally { readingRoute=false; }
    startRehearsal(id === "caimins" ? {school:true} : questionById.has(id) ? {id} : {all:true});
    return;
  }
  if (!entry && !domain && hash && section !== "cues") return;
  const rehearsal = document.getElementById("rehearsal");
  if (rehearsal.open) rehearsal.close();
  readingRoute = true;
  try {
    const topicKey = route === "ethos" && path[2] === "values-in-practice" ? "values-philosophy-and-ethos" : path[2];
    const topic = section === "inspection" && !entry ? "Inspection" :
      id === "topic" ? interviewMap.find(d=>d.key===domain)?.topics.find(t=>topicSlug(t.title)===topicKey)?.title : "";
    selectView(!domain && section === "cues" ? "cues" : "domains", domain, topic);
    if (!entry && domain && !id && !wantsSubjects) openFirstQuestion();
    if (entry) {
      entry.card.querySelector(".question-toggle").click();
      focusCard(entry.card);
    }
  } finally {
    readingRoute = false;
  }
  updateLocationTrail();
  if (entry?.question.study && path[2] === "study") requestAnimationFrame(() => focusStudy(entry));
  if (route === "ethos" && id === "reading" && !entry) {
    history.replaceState(history.state, "", hash);
    requestAnimationFrame(focusReading);
  }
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
      link.append(questionIndex(question),wording);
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
    letterFilter = true;
    search.value = letter;
    applySearch();
    collapseCard();
    button.setAttribute("aria-current", "location");
    focusCard(first.card);
  });
  alphabet.append(button);
}

for (const item of navigationDomains) {
  const {key:domain,label}=item;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "domain";
  const number=document.createElement("span");
  number.className="domain-number";
  number.textContent=item.number;
  button.append(number,label);
  button.append(document.createElement("small"));
  button.title = label;
  button.setAttribute("aria-label", label);
  button.dataset.domain = domain;
  button.addEventListener("click", () => view==="domains" ? showDomain(domain) : selectView("domains",domain));
  domains.append(button);
}
for (const button of document.getElementById("views").children) {
  button.addEventListener("click", () => selectView(button.dataset.view));
}
sort.addEventListener("change", () => { collapseCard(); arrangeCards(); });
search.addEventListener("input", () => { letterFilter = false; applySearch(); });
document.getElementById("clear-search").addEventListener("click", () => {
  search.value = "";
  letterFilter = false;
  if(selectedTopic) showDomain(selectedDomain); else applySearch();
  search.focus();
});
search.addEventListener("keydown", event => {
  if (event.isComposing) return;
  if (event.key === "Escape") {
    search.value = "";
    letterFilter=false;
    applySearch();
  } else if (event.key === "ArrowDown" || event.key === "Enter") {
    const first = document.querySelector("#topics button[data-question]");
    if (!first) return;
    event.preventDefault();
    goToQuestion(questionById.get(first.dataset.question));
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
    letterFilter = false;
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
setupInterview();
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
