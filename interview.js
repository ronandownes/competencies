"use strict";
// One question object for the catalogue, Phrase Wall, posts, recordings and rehearsal.
const byElementId = id => document.getElementById(id);
const topicSlug = label => cueKey(label).replace(/[^a-z0-9]+/g,"-").replace(/-$/,"");
let letterFilter = false;
let priority = 0;
for (const domain of interviewMap) {
  for (const topic of domain.topics) {
    for (const id of topic.cards) {
      const q = questionById.get(id);
      if (q) Object.assign(q, {domain:domain.key, topic:topic.title, priority:priority++});
    }
  }
}
const schoolSet = [
  "tell-us-about-yourself","school-community","recent-science-maths","active-learning","lab-safety",
  "differentiation","aen","adhd-support","adhd","working-in-a-special-class","formative",
  "entry-routine","safeguarding","disclosure","bi-cinealta","ai-plan","contribution-school","effectiveness"
];
const relatedQuestions = {
  "aen":["adhd-support","working-in-a-special-class","literacy"],
  "adhd-support":["aen","adhd"], "adhd":["adhd-support","aen"],
  "working-in-a-special-class":["autism-strengths-and-needs","aen","joint-attention","collaboration"],
  "autism-strengths-and-needs":["autism-communication","autism-sensory-needs","autism-emotional-regulation"],
  "exceptionally-able":["differentiating-upwards","assessment-cat4-iq"],
  "differentiating-upwards":["exceptionally-able","assessment-recognise-maths-potential"],
  "literacy-numeracy":["literacy","numeracy","scientific-literacy"],
  "literacy":["literacy-numeracy","assessment-ppad-e"],
  "reluctant":["school-avoidance","prevention","motivation"],
  "school-avoidance":["clare-toolkit","prevention","reluctant"],
  "clare-toolkit":["school-avoidance","prevention"],
  "safeguarding":["disclosure","gdpr","secure"],
  "formative":["reassessment","school-systems","self-assessment"],
  "school-community":["living-school-ethos","ai-plan","school-systems"],
  "digital-tools":["visualiser-teaching","school-systems"],
  "assessment-cat4-iq":["cat4","assessment-ppad-e","exceptionally-able"],
  "development":["autism-strengths-and-needs","reflection","effectiveness","digital-ai-current"]
};
const readPreference = (key, fallback) => {
  try {return JSON.parse(localStorage.getItem("competencies."+key)) ?? fallback;} catch {return fallback;}
};
function savePreference(key,value) {
  try {localStorage.setItem("competencies."+key,JSON.stringify(value));} catch {}
}
const studied = readPreference("studied", {});
function markStudied(id) {
  studied[id] = Date.now();
  savePreference("studied",studied);
}
const byPriority = (a,b) => (a.priority ?? Infinity)-(b.priority ?? Infinity) ||
  (a.practice_order ?? Infinity)-(b.practice_order ?? Infinity) || a.cue.localeCompare(b.cue,"en-IE");
function orderedEntries() {
  return [...entries].sort(({question:a},{question:b})=>{
    if (sort.value==="az") return shortCue(a).localeCompare(shortCue(b),"en-IE");
    if (sort.value==="recent") return (studied[b.id]||0)-(studied[a.id]||0) || byPriority(a,b);
    return byPriority(a,b);
  });
}
function questionLink(id) {
  const q = questionById.get(id);
  const a = document.createElement("a");
  a.href = "#/"+domainSlug(q.domain)+"/"+id;
  a.textContent = shortCue(q);
  return a;
}
// Keep topic filters for rehearsal and old links. Here each choice opens its answer directly.
function buildQuestionMenu(domain,select,list) {
  const all=document.createElement("button");
  all.type="button";
  all.textContent="All questions";
  all.dataset.question="";
  const count=document.createElement("small");
  count.dataset.topic="";
  all.append(count);
  list.append(all);
  select.add(new Option("All questions",""));
  select.setAttribute("aria-label","Choose a question");
  list.setAttribute("aria-label",domain.label+" questions");
  const choose=id=>{
    if(!id)return showDomain(domain.key);
    if(selectedTopic || search.value)showDomain(domain.key);
    const q=questionById.get(id);
    goToQuestion(q);
    const panel=byElementId(id+"-answer");
    if(q.answer.length && !q.starOnly)displayRecallMode(panel,"paragraphs");
  };
  all.onclick=()=>choose("");
  select.onchange=()=>choose(select.value);
  const numbered=byElementId("number-cues").checked;
  const rows=orderedEntries().filter(({question:q})=>q.domain===domain.key);
  rows.forEach(({question:q},i)=>{
    const label=shortCue(q);
    const button=document.createElement("button");
    button.type="button";
    button.dataset.question=q.id;
    button.setAttribute("aria-controls",q.id+"-answer");
    button.title=q.question;
    button.onclick=()=>choose(q.id);
    if(numbered){
      const num=document.createElement("span");
      num.className="question-index";
      num.textContent=i+1;
      button.append(num);
    }
    const check=document.createElement("span");
    check.className="question-check";
    button.append(label,check);
    list.append(button);
    const option=new Option((numbered?(i+1)+". ":"")+label,q.id);
    option.dataset.label=option.textContent;
    select.add(option);
  });
}
function syncQuestionMenu(id="") {
  const aside=byElementId("topics");
  if(!aside.hasAttribute("data-questions"))return;
  for(const button of aside.querySelectorAll("button[data-question]"))
    button.setAttribute("aria-current",String(button.dataset.question===id));
  aside.querySelector("select").value=id;
}
function renderTopics(name) {
  const aside=byElementId("topics"), domain=interviewMap.find(d=>d.key===name);
  aside.replaceChildren();
  aside.hidden=!domain;
  aside.toggleAttribute("data-questions",!!domain?.questionMenu);
  aside.setAttribute("aria-label",domain?.questionMenu?domain.label+" questions":"Subdomains");
  byElementId("number-control").hidden=name==="Applications";
  if(!domain) return;
  const heading=document.createElement("strong");
  heading.textContent=domain.label;
  const select=document.createElement("select");
  select.setAttribute("aria-label","Choose subdomain");
  select.onchange=()=>showDomain(name,select.value);
  const list=document.createElement("nav");
  list.setAttribute("aria-label",domain.label+" topics");
  if(domain.questionMenu)buildQuestionMenu(domain,select,list);
  else for(const title of ["",...domain.topics.map(t=>t.title)]) {
    const n=questions.filter(q=>q.domain===name && (!title||q.topic===title)).length;
    if(!n)continue;
    const label=title||"All questions";
    const button=document.createElement("button");
    button.textContent=label;
    button.setAttribute("aria-current",String(title===selectedTopic));
    button.onclick=()=>showDomain(name,title);
    const count=document.createElement("small");
    count.dataset.topic=title;
    count.textContent=n;
    button.append(count);
    list.append(button);
    select.add(new Option(label+" ("+n+")",title,false,title===selectedTopic));
  }
  aside.append(heading,select,list);
  const related={
    teaching:["literacy","exceptionally-able"],inclusion:["working-in-a-special-class","referral"],
    safeguarding:["reluctant","gdpr"],assessment:["differentiating-upwards"],
    cpd:["collegiality","studentvoice"],experience:["development","effectiveness"]
  }[domain.slug];
  if(related) for(const id of related) if(questionById.has(id)) aside.append(questionLink(id));
}
function addInterviewTools(panel,q) {
  const box=document.createElement("div");
  box.className="answer-map";
  const type=document.createElement("strong");
  type.textContent=q.kind || (q.starOnly || /^STAR/.test(q.question) ? "Classroom example" : q.topic);
  box.append(type);
  const go=document.createElement("button");
  go.type="button"; go.className="primary-action";
  go.textContent="Rehearse this answer";
  go.onclick=()=>startRehearsal({id:q.id});
  if(q.answer.length)box.append(go);
  panel.querySelector(".question-heading").after(box);
  const links=document.createElement("div");
  links.className="study-links";
  for(const key of q.activities || []){
    const activity=document.querySelector('#subjects-panel a[data-activity="'+key+'"]');
    if(activity)links.append(activity.cloneNode(true));
  }
  for(const id of relatedQuestions[q.id]||[]) if(questionById.has(id)) links.append(questionLink(id));
  const sources=document.createElement("details");
  const title=document.createElement("summary");
  title.textContent="Sources and highlighted passages";
  sources.append(title);
  for(const [id,indices] of Object.entries(sourceRegistry?.references?.[q.id]||{})) {
    const doc=sourceRegistry.documents[id];
    if(!doc)continue;
    const block=document.createElement("div");
    const citation=document.createElement("a");
    citation.href=doc.url; citation.target="_blank"; citation.rel="noopener";
    citation.textContent=[doc.title,doc.issuer,doc.date].filter(Boolean).join(" · ");
    block.append(citation);
    for(const i of indices) {
      const p=doc.passages[i];
      if(!p)continue;
      const row=document.createElement("p");
      const link=document.createElement("a");
      link.textContent="PDF p. "+p.page+" · "+p.label;
      link.href=doc.url.split("#")[0]+"#page="+p.page;
      link.target="_blank";link.rel="noopener";
      row.append(link);
      if(p.phrase) {
        const mark=document.createElement("mark");mark.textContent=p.phrase;
        row.append(" ",mark);
      }
      block.append(row);
    }
    sources.append(block);
  }
  if(sources.childElementCount>1)links.prepend(sources);
  const actions=document.createElement("div");
  actions.className="review-actions";
  actions.innerHTML='<button type="button" class="primary-action read-next">Read &amp; next →</button><button type="button" class="toggle-read"></button>';
  actions.querySelector(".read-next").onclick=()=>reviewNext(q);
  actions.querySelector(".toggle-read").onclick=()=>setRead(q,!reviewed[q.id]);
  panel.querySelector(".short-answer").after(actions);
  if(links.childElementCount) actions.after(links);
  const modes=panel.querySelector(".practice-modes");
  box.after(modes);
  paintReview();
}

function setupInterview() {
  byElementId("resume-reading").onclick=()=>jumpToUnread();
  const numbers=byElementId("number-cues");
  numbers.checked=readPreference("numbers",true);
  numbers.onchange=()=>{
    area.classList.toggle("numbered",numbers.checked);
    savePreference("numbers",numbers.checked);
    if(byElementId("topics").hasAttribute("data-questions")){
      renderTopics(selectedDomain);
      paintReview();
      syncQuestionMenu(openCardPosition?.card.id);
    }
  };
  numbers.onchange();
  byElementId("rehearse").onclick=()=>startRehearsal(selectedDomain==="Applications"?{school:true}:
    {id:openCardPosition?.card.id,domain:selectedDomain,topic:selectedTopic});
  const prep=byElementId("school-prep");
  prep.innerHTML=`
    <h3>St Caimin’s Community School · Shannon</h3>
    <p>Prepare one Science investigation, one example of removing a barrier and one way to check independent learning.</p>
    <button class="primary-action" type="button">Rehearse St Caimin’s</button>
    <nav aria-label="School research">
      <a href="https://www.educationposts.ie/post/view/264523">Advertisement</a>
      <a href="https://www.saintcaimins.ie/about-us">Ethos and facilities</a>
      <a href="https://www.saintcaimins.ie/policies">Policies</a>
      <a href="https://www.saintcaimins.ie/sse">School improvement</a>
      <a href="#/inspection/reports/caimins">Inspection reports</a>
    </nav>
    <h3>ETB interview practice</h3>
    <p>Use these four areas to check your examples. Each panel sets its own criteria.</p>
    <dl></dl>
    <h3>Private application record</h3>
    <p><a rel="noopener noreferrer" target="_blank" href="https://drive.google.com/drive/search?q=type%3Adocument%20title%3A%22Applications%20and%20Interviews%22">Find Applications and Interviews in your Google Drive ↗</a> · Sign in for application documents, feedback and scores. Keep personal details off this public site.</p>`;
  prep.querySelector("button").onclick=()=>startRehearsal({school:true});
  for(const [area,ids] of Object.entries({
    "Professional qualifications":["tell-us-about-yourself","development"],
    "Interpersonal skills":["conflict","parent-teacher-meeting","adhd"],
    "Contribution to the learning organisation":["contribution-school","ai-plan","inspection-sse"],
    "Relevant experience":["recent-science-maths","lab-safety","working-in-a-special-class"]
  })) {
    const dt=document.createElement("dt"), dd=document.createElement("dd");
    dt.textContent=area;
    ids.filter(id=>questionById.has(id)).forEach(id=>dd.append(questionLink(id)));
    prep.querySelector("dl").append(dt,dd);
  }
  Object.assign(domainWordWalls.contribution,domainWordWalls.inspection);
  Object.assign(domainWordWalls.applications,domainWordWalls.posts);
  setupRehearsal();
}

let startRehearsal;
function setupRehearsal() {
  const ui=byElementId, dialog=ui("rehearsal"), domain=ui("set-domain"), topic=ui("set-topic"), picker=ui("set-question");
  let deck=[], index=0, part=0, headings=true, reveal=false, resumeFocus;
  const bank=questions.filter(q=>q.answer.length).sort(byPriority);
  const scope=()=>domain.value==="school" ? schoolSet.map(id=>questionById.get(id)).filter(q=>q?.answer.length)
    : bank.filter(q=>!domain.value||q.domain===domain.value);
  const available=()=>scope().filter(q=>!topic.value||q.topic===topic.value);
  const previous=ui("previous-set"),next=ui("next-set");
  function paint() {
    const q=deck[index];
    if(!q)return;
    const map=headings && q.rows.length>0;
    const lines=q.answer;
    const first=index===0 && part===0;
    const last=(map || part===lines.length-1) && index===deck.length-1;
    markStudied(q.id);
    ui("set-label").textContent=domainNames.get(q.domain)+"   /   "+(q.kind||q.topic||"");
    ui("set-title").textContent=reveal?q.question:shortCue(q);
    const text=ui("set-text");text.replaceChildren();
    if(map) {
      for(const [i,[heading]] of q.rows.entries()){
        const span=document.createElement("span");
        span.textContent=(i+1)+". "+heading;text.append(span);
      }
    } else text.textContent=lines[part];
    text.classList.toggle("heading-list",!!map);
    ui("slide-body").scrollTop=0;
    ui("set-count").textContent="Question "+(index+1)+" / "+deck.length+" · "+
      (map?"Signposts":"Paragraph "+(part+1)+" / "+lines.length);
    ui("set-progress").firstElementChild.style.width=(100*(index+(map?1:(part+1)/lines.length))/deck.length)+"%";
    ui("show-question").textContent=reveal?"Hide question":"Show question";
    ui("show-question").setAttribute("aria-pressed",String(reveal));
    ui("set-mode").textContent=map?"Show answer":"Show signposts";
    ui("set-mode").disabled=!q.rows.length;
    ui("set-mode").setAttribute("aria-pressed",String(!!map));
    previous.disabled=first;
    next.textContent=last?"Finish ✓":map||part===lines.length-1?"Next question →":"Next →";
  }
  function move(step) {
    const q=deck[index];
    if(!headings || !q.rows.length) {
      if(part+step>=0 && part+step<q.answer.length){part+=step;paint();return;}
    }
    if(index+step<0)return;
    if(step>0 && !headings)setRead(q,true);
    if(index+step===deck.length){dialog.close();return;}
    index+=step;
    part=step<0 && (!headings||!deck[index].rows.length)?deck[index].answer.length-1:0;
    paint();
  }
  function reset(){
    deck=available().filter(q=>!picker.value||q.id===picker.value);
    index=part=0;paint();
  }
  function chooseQuestion(id) {
    picker.replaceChildren(new Option("All questions",""));
    for(const q of available())picker.add(new Option(shortCue(q),q.id,false,q.id===id));
    reset();
  }
  function chooseTopic(title,id) {
    topic.replaceChildren(new Option("All subdomains",""));
    for(const t of new Set(scope().map(q=>q.topic).filter(Boolean)))topic.add(new Option(t,t,false,t===title));
    chooseQuestion(id);
  }
  function filters(open) {
    ui("rehearsal-filters").hidden=!open;
    ui("choose-set").setAttribute("aria-expanded",String(open));
  }
  domain.add(new Option("All domains",""));
  domain.add(new Option("St Caimin’s","school"));
  for(const d of interviewMap)if(bank.some(q=>q.domain===d.key))domain.add(new Option(d.label,d.key));
  domain.onchange=()=>chooseTopic();
  topic.onchange=()=>chooseQuestion();
  picker.onchange=reset;
  ui("restart-set").onclick=reset;
  previous.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  ui("show-question").onclick=()=>{reveal=!reveal;paint();};
  ui("set-mode").onclick=()=>{headings=!headings;part=0;paint();};
  ui("close-set").onclick=()=>dialog.close();
  ui("choose-set").onclick=()=>filters(ui("rehearsal-filters").hidden);
  dialog.addEventListener("keydown",event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.target.tagName==="SELECT")return;
    const key=event.key.toLowerCase();
    if(["arrowright","pagedown"].includes(key))move(1);
    else if(["arrowleft","pageup"].includes(key))move(-1);
    else if(key==="home")reset();
    else if(key==="q")ui("show-question").click();
    else if(key==="h")ui("set-mode").click();
    else return;
    event.preventDefault();
  });
  let openedFrom;
  dialog.onclose=()=>{
    if(dialog.open || openedFrom!==location.hash)return;
    if(location.hash.startsWith("#/rehearsal"))updateLocationTrail();
    if (!openCardPosition) resumeFocus?.focus({preventScroll:true});
  };
  startRehearsal=({domain:name,topic:title,id,school}={})=>{
    if(activePlayback)pauseListening();
    if(questionScreen)closeQuestionScreen();
    openedFrom=location.hash;
    resumeFocus=document.activeElement;
    const q=questionById.get(id);
    domain.value=school?"school":q?.domain||name||"";
    headings=true;reveal=false;filters(false);
    chooseTopic(title,id);
    if(!deck.length){domain.value="";chooseTopic();}
    if(!dialog.open)dialog.showModal();
    ui("set-mode").focus({preventScroll:true});
  };
}


// Reading is an explicit action. Opening a question only updates its study date.
const reviewed=readPreference("reviewed", {});
function setRead(q,value) {
  if(value) reviewed[q.id]=true;
  else delete reviewed[q.id];
  savePreference("reviewed",reviewed);
  paintReview();
}
function reviewTally(items) {
  return items.filter(q=>reviewed[q.id]).length+"/"+items.length;
}
function paintReview() {
  const resume=byElementId("resume-reading");
  const done=questions.every(q=>reviewed[q.id]);
  resume.textContent=done?"All answers read ✓":reviewTally(questions)+" read · Continue →";
  resume.disabled=done;
  for(const button of domains.children){
    const members=questions.filter(q=>q.domain===button.dataset.domain);
    const count=reviewTally(members);
    button.querySelector("small").textContent=count;
    button.title=domainNames.get(button.dataset.domain)+" · "+count+" read";
    button.setAttribute("aria-label",button.title);
  }
  for(const counter of byElementId("topics").querySelectorAll("small")) {
    const t=counter.dataset.topic;
    counter.textContent=reviewTally(questions.filter(q=>q.domain===selectedDomain&&(!t||q.topic===t)));
  }
  for(const check of byElementId("topics").querySelectorAll(".question-check")){
    const read=!!reviewed[check.parentElement.dataset.question];
    check.textContent=read?"✓":"";
    check.setAttribute("aria-label",read?"Read":"Unread");
  }
  for(const opt of byElementId("topics").querySelectorAll("option")){
    if(opt.dataset.label){
      opt.textContent=opt.dataset.label+(reviewed[opt.value]?" ✓":"");
      continue;
    }
    const members=questions.filter(q=>q.domain===selectedDomain&&(!opt.value||q.topic===opt.value));
    opt.textContent=(opt.value||"All questions")+" · "+reviewTally(members)+" read";
  }
  for(const {card,question:q} of entries) {
    const checked=!!reviewed[q.id];
    card.classList.toggle("reviewed",checked);
    const toggle=card.querySelector(".toggle-read");
    if(toggle){
      toggle.textContent=checked?"Mark unread":"Mark as read";
      card.querySelector(".read-next").textContent=checked?"Next →":"Read & next →";
    }
  }
}
function goToQuestion(q) {
  const entry=entries.find(e=>e.question===q);
  if(!entry)return;
  if(entry.card.hidden)selectView("domains",q.domain);
  const button=entry.card.querySelector(".question-toggle");
  if(button.getAttribute("aria-expanded")!=="true")button.click();
  focusCard(entry.card);
}
function jumpToUnread() {
  const next=[...questions].sort(byPriority).find(q=>!reviewed[q.id]);
  if(next)goToQuestion(next);
}
function reviewNext(q) {
  if(questionScreen)closeQuestionScreen();
  const shown=Array.from(area.querySelectorAll(".card:not([hidden])"),card=>questionById.get(card.id));
  const next=shown[shown.indexOf(q)+1];
  setRead(q,true);
  if(next)return goToQuestion(next);
  if(sort.value==="priority" && !search.value && view==="domains"){
    const all=[...questions].sort(byPriority);
    const following=all[all.indexOf(q)+1];
    if(following)return goToQuestion(following);
  }
  collapseCard();
  if(questions.some(item=>!reviewed[item.id]))jumpToUnread();
  else window.scrollTo(0,0);
}
