"use strict";
// One question object for the catalogue, Phrase Wall, posts, recordings and rehearsal.
const byElementId = id => document.getElementById(id);
const topicSlug = label => cueKey(label).replace(/[^a-z0-9]+/g,"-").replace(/-$/,"");
let letterFilter = false;
// Navigation groups share a reading order. Section keys still select the right
// route, phrase wall, reference files and notes for every individual answer.
const navigationDomains = interviewMap.filter(d=>!d.parent).map((d,i)=>({
  key:d.key, label:d.navigationLabel || d.label, number:i+1,
  sections:[d,...interviewMap.filter(section=>section.parent===d.slug)], questions:[]
}));
const navigationBySection = new Map();
const answerSets = new Map();
let priority = 0;
for (const group of navigationDomains) {
  for (const section of group.sections) {
    navigationBySection.set(section.key,group);
    section.number=group.number;
    let menu=section.label;
    for (const topic of section.topics) {
      menu=topic.menu || menu;
      for (const id of topic.cards) {
        const q=questionById.get(id);
        if (!q) continue;
        group.questions.push(q);
        Object.assign(q,{domain:section.key,topic:topic.title,menu,priority:priority++,
          questionNumber:group.number+"."+group.questions.length});
        // Only group linked examples and guides that follow their main answer.
        // Standalone reports can refer to a later card for study material.
        const parent=questionById.get(q.exampleFor || q.guideFor);
        if (parent?.menu===menu && parent.domain===section.key && !q.report) {
          const set=answerSets.get(parent.id) || [parent];
          set.push(q);
          answerSets.set(parent.id,set);
          answerSets.set(q.id,set);
        }
      }
    }
  }
}
const groupQuestions=q=>navigationBySection.get(q.domain)?.questions || [q];
const domainTitle=d=>d.number+". "+d.label;
const questionTitle=(q,label=shortCue(q))=>q.questionNumber ? q.questionNumber+" "+label : label;
function questionIndex(q) {
  const num=document.createElement("span");
  num.className="question-index";
  num.textContent=q.questionNumber ? q.questionNumber+" " : "";
  return num;
}
const schoolSet = [
  "know-our-school", "planning-learning", "differentiation", "formative", "feedback", "autism-asiam", "school-systems",
  "homework", "whole-school-guidance", "tell-us-about-yourself", "application-strengths", "why-teach-maths", "why-teach-science", "good-teacher",
  "teaching-evolution", "why-st-caimins", "living-school-ethos", "teaching-philosophy", "school-community", "recent-science-maths", "pedagogy",
  "group-work", "abstract-maths", "maths-difficulties", "science-difficulties", "maths-numeracy", "planning-science", "atom-model-star",
  "scientific-literacy", "scientific-literacy-star", "physics-investigation", "ty-maths-plan", "physics-assessment", "physics-aac-preparation", "physics-aac-brief",
  "physics-aac-authentication", "physics-aac-ai", "physics-aac-professional", "active-learning", "lab-safety", "aen", "sen-policy",
  "continuum", "support-for-all", "school-support-for-some", "school-support-plus", "complex-needs", "adhd-support", "adhd",
  "working-in-a-special-class", "dun-chaoin", "pre-teaching-vocabulary", "sen-department", "formative-star", "reassessment", "parent-teacher-meeting",
  "assessment-recognise-maths-potential", "sse-numeracy", "sse-reading", "sse-2026", "sse-monitoring", "digital-tools", "digital-tools-star",
  "digital-responsibilities", "relate", "relate-star", "names-star", "entry-routine", "challenging", "code-values",
  "code-expectations", "code-homework", "code-recognition", "code-disruption", "safeguarding", "disclosure", "gdpr",
  "secure", "bi-cinealta", "sip-evolution", "ai-plan", "digital-ai-classroom", "digital-ai-current", "contribution-school",
  "effectiveness", "development", "cpd-current", "cpd-selection"
];
const relatedQuestions = {
  "ty-maths-plan":["ty-programme-statement","dimensions","planning-learning"],
  "physics-assessment":["physics-aac-preparation","physics-aac-brief","physics-aac-authentication","physics-aac-ai","physics-aac-professional"],
  "physics-aac-authentication":["physics-aac-ai","ai-authenticity","physics-assessment"],
  "physics-aac-ai":["physics-aac-authentication","physics-aac-professional","maths-reform-aac"],
  "gdpr":["secure","ai-privacy","safeguarding"],
  "secure":["gdpr","ai-privacy","digital-responsibilities"],
  "know-our-school":["why-st-caimins","living-school-ethos","autism-asiam","ai-plan"],
  "tell-us-about-yourself":["application-strengths","why-teach-maths","why-teach-science","good-teacher"],
  "application-strengths":["tell-us-about-yourself","reassessment","teaching-philosophy"],
  "why-teach-maths":["why-teach-science","abstract-maths","maths-difficulties","teaching-philosophy"],
  "why-teach-science":["why-teach-maths","scientific-literacy","scientific-literacy-star","recent-science-maths"],
  "good-teacher":["reassessment","professional-conduct","relate","effectiveness"],
  "reading-attainment":["reading-attainment-star","reading-attainment-study","literacy-numeracy","teaching-reading","assessment-ppad-e"],
  "reading-attainment-star":["reading-attainment-study","science-difficulties","scientific-literacy"],
  "reading-attainment-study":["reading-attainment","reading-attainment-star","assessment-ppad-e-study","assessment-reading-in-maths","sse-reading"],
  "differentiation":["reading-attainment","teaching-reading","scaffolding"],
  "pedagogy":["group-work","digital-tools","formative","reading-attainment","abstract-maths","visualiser-teaching"],
  "group-work":["pedagogy","questioning","active-learning","formative"],
  "maths-difficulties":["reading-attainment","abstract-maths","maths-anxiety","science-difficulties","planning-learning"],
  "science-difficulties":["reading-attainment","maths-difficulties","scientific-literacy","planning-science"],
  "abstract-maths":["planning-learning","planning-science","scaffolding","visualiser-teaching"],
  "planning-learning":["entry-routine","abstract-maths","primary-to-post-primary-maths","venn-diagrams","planning-science"],
  "primary-to-post-primary-maths":["venn-diagrams","planning-learning"],
  "venn-diagrams":["primary-to-post-primary-maths","planning-learning","abstract-maths"],
  "planning-science":["active-learning","scientific-literacy-star","atom-model-star","atom-model-study","scientific-literacy","planning-learning","abstract-maths"],
  "atom-model-star":["atom-model-study","formative","scientific-literacy-star"],
  "atom-model-study":["planning-science","atom-model-star","scientific-literacy-star"],
  "scientific-literacy":["reading-attainment-star","scientific-literacy-star","planning-science"],
  "scientific-literacy-star":["planning-science","physics-investigation"],
  "etbi-ethos":["living-school-ethos","teaching-philosophy","relate"],
  "names":["names-star","names-study","cob","relate"],
  "names-star":["names-study","reflection","effectiveness"],
  "names-study":["names-star","digital-tools","professional-conduct"],
  "reflection":["names-star","effectiveness","studentvoice"],
  "relate":["positive","low","persistent-disruption","names","relate-star","relate-study","challenging","backfire"],
  "positive":["relate","entry-routine","names","low","persistent-disruption"],
  "relate-star":["relate-study","low","code-disruption"],
  "low":["persistent-disruption","positive","relate","challenging","code-disruption"],
  "persistent-disruption":["low","challenging","code-disruption","safety","relate"],
  "challenging":["relate-study","code-disruption","referral"],
  "cob":["relate","code-values","code-expectations","code-homework","code-recognition","code-disruption"],
  "code-values":["cob","living-school-ethos"],
  "code-expectations":["entry-routine","names","lab-safety"],
  "code-homework":["homework","code-disruption"],
  "code-recognition":["positive","code-values"],
  "code-disruption":["low","challenging","persistent-disruption"],
  "assessment-recognise-maths-potential":["exceptionally-able","assessment-cat4-iq","assessment-confidence"],
  "assessment-numeracy-interpret":["assessment-confidence","maths-numeracy","low-numeracy","assessment-reading-in-maths","sse-numeracy"],
  "assessment-confidence":["cat4","assessment-cat4-percentile","assessment-numeracy-interpret"],
  "assessment-cat4-percentile":["assessment-confidence","assessment-recognise-maths-potential"],
  "cat4":["assessment-confidence","assessment-cat4-iq","assessment-numeracy-interpret"],
  "sse-numeracy":["maths-numeracy","numeracy","self-assessment","sse-reading","inspection-sse"],
  "sse-2026":["sse-monitoring","digital-ai-current","ai-plan","sip-2026","inspection-sse"],
  "sse-monitoring":["sse-2026","sip-2026","sip-evolution","studentvoice"],
  "sse-reading":["reading-attainment-study","sse-2026","effectiveness","assessment-reading-in-maths","studentvoice"],
  "effectiveness":["self-assessment","studentvoice","inspection-sse","reflection"],
  "self-assessment":["effectiveness","sse-numeracy","reassessment"],
  "inspection-sse":["sip-2026","sip-evolution","sse-numeracy","sse-reading","digital-responsibilities"],
  "sip-2026":["sse-2026","sse-monitoring","digital-ai-current","digital-ai-classroom"],
  "digital-ai-classroom":["sip-2026","ai-plan","digital-ai-current"],
  "sip-evolution":["sip-2026","inspection-sse","cpd-selection","reassessment","ai-plan","digital-ai-classroom","digital-ai-current"],
  "ai-plan":["sip-2026","sip-evolution","digital-ai-classroom","digital-ai-current"],
  "digital-ai-current":["sse-2026","ai-approach","ai-authenticity","sip-2026"],
  "digital-responsibilities":["school-systems","ai-plan","ai-authenticity"],
  "school-systems":["digital-responsibilities","ai-plan","secure"],
  "whole-school-guidance":["pastoral","continuum","contribution-school"],
  "contribution-school":["whole-school-guidance"],
  "pastoral":["whole-school-guidance"],
  "teaching-philosophy":["living-school-ethos","teaching-evolution","why-st-caimins"],
  "living-school-ethos":["etbi-ethos","school-community","working-in-a-special-class","differentiating-upwards"],
  "visualiser-teaching":["visualiser-inclusion","visualiser-assessment"],
  "continuum":["support-for-all","school-support-for-some","school-support-plus"],
  "support-for-all":["continuum","school-support-for-some","visualiser-inclusion"],
  "school-support-for-some":["continuum","school-support-plus","student-support-file"],
  "school-support-plus":["continuum","complex-needs","collaboration"],
  "aen":["assessment-cat4-iq","adhd-support","working-in-a-special-class","literacy"],
  "dyslexia":["dyslexia-star","dyslexia-study","teaching-reading","literacy","assessment-ppad-e"],
  "dyscalculia":["dyscalculia-star","dyscalculia-study","low-numeracy","assessment-numeracy-interpret"],
  "dyscalculia-star":["dyscalculia-study","low-numeracy"],
  "low-numeracy":["low-numeracy-star","low-numeracy-study","dyscalculia","numeracy"],
  "low-numeracy-star":["low-numeracy-study","dyscalculia"],
  "general-learning-disability":["general-learning-disability-star","general-learning-disability-study","complex-needs","assessment-cat4-iq"],
  "general-learning-disability-star":["general-learning-disability-study","school-support-plus"],
  "autism-general":["autism-star","autism-study","autism-strengths-and-needs","autism-learning-environment","autism-training","autism-asiam","autism-review","continuum"],
  "autism-training":["autism-strengths-and-needs","development","autism-review","autism-asiam"],
  "autism-asiam":["autism-star","why-st-caimins","autism-training","working-in-a-special-class","autism-learning-environment"],
  "autism-learning-environment":["autism-learning-environment-star","autism-learning-environment-study","autism-asiam","entry-routine"],
  "entry-routine":["explicit-instruction","planning-learning","relate","positive","autism-learning-environment"],
  "autism-star":["autism-asiam","autism-emotional-regulation","autism-sensory-needs","autism-study","autism-review"],
  "dyslexia-star":["dyslexia"],
  "dyspraxia":["dyspraxia-star","handwriting","visualiser-inclusion"],
  "dyspraxia-star":["dyspraxia","handwriting"],
  "handwriting":["dyspraxia","dyspraxia-star"],
  "visualiser-inclusion":["dyspraxia","scaffolding","visualiser-teaching"],
  "adhd-support":["aen","adhd"], "adhd":["adhd-support","aen"],
  "dun-chaoin":["pre-teaching-vocabulary","special-class-study","sen-department","autism-communication","student-support-file"],
  "pre-teaching-vocabulary":["reinforce-key-terms","teaching-reading","student-support-file","sen-department"],
  "sen-department":["sen-policy","student-support-file","collaboration","working-in-a-special-class","dun-chaoin","pre-teaching-vocabulary"],
  "student-support-file":["autism-communication","autism-review","sen-department","pre-teaching-vocabulary"],
  "autism-communication":["student-support-file","dun-chaoin","autism-collaboration"],
  "active-learning":["scientific-literacy-star","planning-science","feedback","explicit-instruction"],
  "working-in-a-special-class":["dun-chaoin","pre-teaching-vocabulary","autism-general","school-support-plus","general-learning-disability","autism-strengths-and-needs","aen","joint-attention","collaboration"],
  "autism-strengths-and-needs":["autism-communication","autism-sensory-needs","autism-emotional-regulation"],
  "exceptionally-able":["differentiating-upwards","assessment-cat4-iq"],
  "differentiating-upwards":["exceptionally-able","assessment-recognise-maths-potential"],
  "literacy-numeracy":["reading-attainment","reinforce-key-terms","scientific-literacy","literacy","numeracy-across-subjects"],
  "numeracy-across-subjects":["maths-numeracy","numeracy","sse-numeracy","low-numeracy","literacy-numeracy"],
  "maths-numeracy":["maths-numeracy-star","maths-numeracy-study","numeracy-across-subjects","numeracy","sse-numeracy"],
  "maths-numeracy-star":["maths-numeracy","maths-numeracy-study","formative"],
  "maths-numeracy-study":["maths-numeracy","maths-numeracy-star","abstract-maths"],
  "numeracy":["maths-numeracy","numeracy-across-subjects","scientific-literacy-star"],
  "literacy":["reading-attainment","literacy-star","literacy-study","teaching-reading","dyslexia","assessment-ppad-e"],
  "literacy-study":["teaching-reading-study","teaching-reading"],
  "teaching-reading":["reading-attainment","teaching-reading-star","teaching-reading-study","literacy","assessment-ppad-e"],
  "teaching-reading-star":["teaching-reading-study","scientific-literacy"],
  "teaching-reading-study":["teaching-reading","teaching-reading-star","assessment-reading-in-maths","dyslexia"],
  "assessment-reading-in-maths":["reading-attainment","teaching-reading","literacy","assessment-ppad-e"],
  "literacy-star":["literacy-study","dyslexia"],
  "maths-anxiety":["maths-anxiety-star","maths-anxiety-study","maths-difficulties","continuum"],
  "maths-anxiety-star":["maths-anxiety-study","autism-review"],
  "maths-anxiety-study":["maths-anxiety","maths-anxiety-star","abstract-maths","low-numeracy"],
  "reluctant":["reluctant-star","reluctant-study","school-avoidance","prevention","motivation"],
  "reluctant-star":["reluctant-study","motivation"],
  "reluctant-study":["reluctant","reluctant-star"],
  "motivation":["reluctant","reluctant-star"],
  "school-avoidance":["clare-toolkit","prevention","reluctant"],
  "clare-toolkit":["school-avoidance","prevention"],
  "safeguarding":["disclosure","gdpr","secure"],
  "formative":["formative-star","formative-study","feedback","reassessment","school-systems","self-assessment"],
  "feedback":["active-learning","reassessment","feedback-study","parent-teacher-meeting","self-assessment"],
  "reassessment":["feedback-study","parent-teacher-meeting","summative"],
  "parent-teacher-meeting":["feedback","reassessment","self-assessment"],
  "formative-star":["formative","questioning","effectiveness"],
  "school-community":["living-school-ethos","ai-plan","school-systems"],
  "digital-tools":["digital-tools-star","digital-tools-study","handwriting","visualiser-teaching","school-systems","relate-study"],
  "digital-tools-star":["formative-star","visualiser-assessment"],
  "assessment-cat4-iq":["assessment-iq-star","assessment-iq-study","cat4","assessment-ppad-e","exceptionally-able"],
  "assessment-iq-star":["assessment-cat4-iq","assessment-iq-study","visualiser-inclusion"],
  "assessment-ppad-e":["reading-attainment-study","assessment-ppad-e-star","assessment-ppad-e-study","teaching-reading","literacy","dyslexia"],
  "assessment-ppad-e-star":["assessment-ppad-e","assessment-ppad-e-study","scientific-literacy"],
  "development":["cpd-current","cpd-selection","autism-training","reflection","effectiveness"],
  "cpd-current":["development","cpd-selection","physics-assessment","maths-reform-current","digital-ai-current"],
  "cpd-selection":["development","cpd-current","sip-evolution","autism-training","inspection-looking-at-our-school","effectiveness"]
};
const supportLinks = {
  "Support for All":"support-for-all",
  "School Support for Some":"school-support-for-some",
  "School Support Plus for a Few":"school-support-plus"
};
const signpostLinks = {
  pedagogy:{"group work":"group-work","visualiser":"visualiser-teaching","digital learning technologies":"digital-tools","Formative assessment":"formative"},
  "autism-communication":{"Student Support Plan":"student-support-file"},
  "dun-chaoin":{"Learning Support":"sen-department","Then I’d wait":"autism-communication"},
  "sen-department":{"Student Support File":"student-support-file","pre-teach":"pre-teaching-vocabulary"},
  "student-support-file":{"preferred way of communicating":"autism-communication"},
  "pre-teaching-vocabulary":{"specialist vocabulary":"reinforce-key-terms"},
  "entry-routine":{"plan that transition":"explicit-instruction"},
  "planning-science":{"assessment task":"active-learning"},
  "active-learning":{"feedback at the bench":"feedback","choose the equipment":"scientific-literacy-star"},
  aen:supportLinks, continuum:supportLinks,
  "autism-general":{
    ...supportLinks,
    "find out about sensory difficulties":"autism-sensory-needs",
    "know their individual learning strengths":"autism-strengths-and-needs",
    "differentiate the support":"differentiation",
    "plan transitions":"entry-routine",
    "special class":"working-in-a-special-class"
  },
  "autism-learning-environment":{"Transitions":"entry-routine","gather information":"autism-strengths-and-needs","Sensory sensitivities":"autism-sensory-needs"},
  "autism-training":{"communication checklist":"autism-communication","sensory differences":"autism-sensory-needs"},
  "autism-asiam":{"Science practical":"autism-star"},
  "autism-star":{"break card":"autism-emotional-regulation","uncertainty":"autism-sensory-needs"},
  "know-our-school":{"Solas":"autism-asiam","Christian care":"living-school-ethos"},
  "why-st-caimins":{"LCA":"lca","special class":"working-in-a-special-class"},
  positive:{"plan every transition":"entry-routine"},
  relate:{"plan every transition":"entry-routine"},
  "working-in-a-special-class":{"School Support Plus for a Few":"school-support-plus","discuss sensory difficulties explicitly":"autism-sensory-needs"},
  "dyspraxia-star":{"School Support Plus for a Few":"school-support-plus"},
  dyslexia:{"Low literacy":"literacy"},
  literacy:{Dyslexia:"dyslexia"},
  dyscalculia:{"Low numeracy":"low-numeracy",dyslexia:"dyslexia"},
  "low-numeracy":{dyscalculia:"dyscalculia"},
  development: {"timing of my interventions":"autism-training","changed my questioning":"questioning"},
  "cpd-current": {"Physics in Practice Investigation":"physics-assessment"},
  "cpd-selection": {"school improvement plan":"inspection-sse","identified need":"autism-training"}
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
  a.append(questionIndex(q),shortCue(q));
  return a;
}
function planningOutcomes(){
  const section=document.createElement("section");
  section.className="planning-outcomes";
  section.setAttribute("aria-label","Learning outcomes");
  const title=document.createElement("h3");
  title.textContent="Learning outcomes";
  section.append(title);
  const catalogue=byElementId("outcomes-catalogue").href;
  for(const [key,label] of [
    ["","All subjects"],
    ["primary-maths","Primary Maths"],["primary-science","Primary Science"],["primary-coding","Primary Coding"],
    ["jc-science","Junior Cycle Science"],["physics","LC Physics"],
    ["jc-maths","Junior Cycle Maths"],["lc-higher","LC Maths · Higher"],
    ["lc-ordinary","LC Maths · Ordinary"],["lc-foundation","LC Maths · Foundation"],
    ["ty-maths","TY Maths · Sample"],["lca-maths","LCA Maths"]
  ]){
    const link=document.createElement("a");
    const url=new URL(catalogue);
    if(key)url.searchParams.set("subject",key);
    link.href=url.href;
    link.textContent=label;
    link.setAttribute("aria-haspopup","dialog");
    link.onclick=event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      const dialog=document.createElement("dialog");
      if(!dialog.showModal)return;
      event.preventDefault();
      dialog.className="curriculum-reader";
      dialog.setAttribute("aria-label","Learning outcomes");
      dialog.innerHTML='<header><a target="_blank" rel="noopener">Open in new tab ↗</a><button type="button" autofocus>Close</button></header><iframe title="Learning outcomes" allowfullscreen></iframe>';
      const frame=dialog.querySelector("iframe");
      const external=dialog.querySelector("a");
      external.href=link.href;
      external.onclick=()=>{try{external.href=frame.contentWindow.location.href;}catch{external.href=link.href;}};
      frame.src=link.href;
      dialog.querySelector("button").onclick=()=>dialog.close();
      dialog.onclose=()=>dialog.remove();
      document.body.append(dialog);
      dialog.showModal();
    };
    section.append(link);
  }
  return section;
}

// The sidebar and phone picker share one entry per answer set. Search still
// returns every individual answer, including its number and original cue.
function renderQuestionMenu(domain, cards) {
  const aside=byElementId("topics");
  const navigation=navigationBySection.get(domain?.key);
  const heading=document.createElement("strong");
  heading.textContent=navigation ? domainTitle(navigation) : "Results ("+cards.length+")";
  const list=document.createElement("nav");
  const select=document.createElement("select");
  select.setAttribute("aria-label","Choose a question");
  aside.setAttribute("aria-label",(navigation?.label || "Matching")+" questions");
  list.setAttribute("aria-label",aside.getAttribute("aria-label"));
  select.onchange=()=>goToQuestion(questionById.get(select.value));
  select.add(new Option("Choose a question",""));
  select.options[0].disabled=true;
  const rows=new Map();
  for(const card of cards){
    const q=questionById.get(card.id);
    const set=navigation && answerSets.get(q.id);
    const root=set ? set[0] : q;
    if(rows.has(root.id))continue;
    rows.set(root.id,{root,set});
  }
  const sections=new Map();
  const grouped=navigation && new Set([...rows.values()].map(({root})=>root.menu)).size>1;
  for(const {root:q,set} of rows.values()){
    let container=list, options=select;
    if(grouped){
      if(!sections.has(q.menu)){
        const part=document.createElement("details");
        part.className="question-section";
        part.name="question-sections";
        const title=document.createElement("summary");
        title.textContent=q.menu;
        part.append(title);
        part.open=!sections.size;
        list.append(part);
        const group=document.createElement("optgroup");
        group.label=q.menu;
        select.append(group);
        sections.set(q.menu,[part,group]);
      }
      [container,options]=sections.get(q.menu);
    }
    const button=document.createElement("button");
    button.type="button";
    button.dataset.question=q.id;
    button.setAttribute("aria-controls",q.id+"-answer");
    button.title=q.question;
    button.onclick=()=>goToQuestion(q);
    const check=document.createElement("span");
    check.className="question-check";
    const cue=set ? shortCue(q).replace(/(?: ·)? General$/i,"") : shortCue(q);
    if(set){
      button.dataset.set=q.id;
      button.title=set.map(item=>questionTitle(item)).join(" · ");
    }
    button.append(questionIndex(q),cue,check);
    container.append(button);
    const option=new Option(questionTitle(q,cue),q.id);
    option.dataset.label=option.textContent;
    if(set)option.dataset.set=q.id;
    options.append(option);
    if(navigation && q.id==="secure"){
      const story=questionById.get("bullying-star");
      if(story){
        const link=questionLink(story.id);
        link.title=story.question;
        container.append(link);
        const shortcut=new Option(questionTitle(story),story.id);
        shortcut.dataset.label=shortcut.textContent;
        options.append(shortcut);
      }
    }
  }
  // IQ belongs to Support. Keep the literacy assessment shortcuts for PPAD-E.
  if(domain?.slug==="inclusion"){
    const related=["assessment-ppad-e","assessment-ppad-e-star","assessment-ppad-e-study"]
      .map(id=>questionById.get(id)).filter(Boolean);
    if(related.length){
      const label=document.createElement("strong");
      label.textContent="Related assessment questions";
      const shortcuts=document.createElement("optgroup");
      shortcuts.label=label.textContent;
      list.append(label);
      for(const q of related){
        const link=questionLink(q.id);
        link.title=q.question;
        list.append(link);
        const option=new Option(questionTitle(q),q.id);
        option.dataset.label=option.textContent;
        shortcuts.append(option);
      }
      select.append(shortcuts);
    }
  }
  aside.replaceChildren(heading,select,list);
  if(domain?.slug==="autism"){
    const link=document.createElement("a");
    link.className="autism-wall";
    link.href="./autism-phrase-wall/";
    link.textContent="Autism Phrase Wall";
    select.after(link);
  }
  if(domain?.slug==="autism" || domain?.slug==="inclusion"){
    const autism=domain.slug==="autism";
    const shortcuts=document.createElement("div");
    shortcuts.className="sen-shortcuts";
    const main=autism ? "./sen-inspections.html#special" : "./sen-inspections.html#sen";
    const items=autism ? [
      ["Inspection findings",main],
      ["Senior Cycle","./sen-inspections.html#senior"],
      ["Post-primary SEN","./sen-inspections.html#sen"],
      ["All ages","./inspection-findings.html#special"],
      ["Recommendations","./inspection-findings.html#special/recommendations"],
      ["Dún Chaoin","#/autism/dun-chaoin"],
      ["SEN department","#/inclusion/sen-department"]
    ] : [
      ["Post-primary SEN inspections",main],
      ["Senior Cycle","./sen-inspections.html#senior"],
      ["SEN department","#/inclusion/sen-department"]
    ];
    for(const [text,href] of items){
      const a=document.createElement("a");
      a.href=href;a.textContent=text;
      if(autism && href===main)a.title="Special schools · Senior Cycle";
      shortcuts.append(a);
    }
    select.after(shortcuts);
  }
  if(domain?.slug==="ethos"){
    const link=document.createElement("a");
    link.className="ethos-reading";
    link.href="#/ethos/reading";
    link.textContent="Ethos PDFs and reading notes";
    link.onclick=()=>{if(location.hash===link.hash)focusReading();};
    select.after(link);
  }
  if(domain?.slug==="planning"){
    const row=document.createElement("div");
    row.className="planning-title";
    const catalogue=byElementId("outcomes-catalogue");
    const outcomes=document.createElement("a");
    outcomes.href=catalogue.href;
    outcomes.target="_blank";
    outcomes.rel="noopener";
    outcomes.textContent=catalogue.textContent;
    outcomes.title="Open all learning outcomes in a new tab";
    outcomes.setAttribute("aria-label",outcomes.textContent+" (opens in a new tab)");
    row.append(heading,select,outcomes);
    aside.prepend(row);
    const plan=questionById.get("sip-2026");
    if(plan){
      const crosslink=questionLink(plan.id);
      crosslink.className="planning-sip";
      crosslink.title=plan.question+" · Whole School";
      aside.append(crosslink);
    }
    aside.append(planningOutcomes());
  }
}
function syncQuestionMenu(id="") {
  const aside=byElementId("topics");
  if(aside.hidden)return;
  const root=answerSets.get(id)?.[0];
  const grouped=root && aside.querySelector('button[data-set="'+root.id+'"]');
  const currentId=grouped ? root.id : id;
  for(const button of aside.querySelectorAll("button[data-question]")){
    const current=button.dataset.question===currentId;
    const section=button.closest("details");
    if(current && section) section.open=true;
    button.setAttribute("aria-current",String(!!current));
    if(current && button.offsetHeight){
      const box=button.getBoundingClientRect(), bounds=aside.getBoundingClientRect();
      if(box.top<bounds.top)aside.scrollTop+=box.top-bounds.top;
      else if(box.bottom>bounds.bottom)aside.scrollTop+=box.bottom-bounds.bottom;
    }
  }
  aside.querySelector("select").value=currentId;
}
function readingUrl(doc){
  return doc.localPath ? doc.localPath+"?v="+(doc.version || "guide2") : doc.url.split("#")[0];
}

// One card per number, even when both membership tests succeed.
function vennExample(){
  const figure=document.createElement("figure");
  figure.style.cssText="max-width:35rem;margin:1.2rem auto;color:#183a50";
  figure.innerHTML=`<figcaption style="font-weight:700">One card for each number from 1 to 12</figcaption>
  <svg viewBox="0 0 420 268" style="width:100%;display:block" role="img" aria-label="Multiples of 2 only are 2, 4, 8 and 10. Multiples of 3 only are 3 and 9. Both sets contain 6 and 12. Neither contains 1, 5, 7 or 11.">
    <rect x="2" y="6" width="416" height="255" fill="white" stroke="#516877" stroke-width="1.5" rx="4"/>
    <g fill="#183a50" font-size="16" font-weight="650" text-anchor="middle">
      <text x="21" y="30">U</text><text x="122" y="30">A · Multiples of 2</text><text x="299" y="30">B · Multiples of 3</text>
      <circle cx="142" cy="134" r="92" stroke="#185982" stroke-width="2.5" fill="#eaf4fb"/>
      <circle cx="278" cy="134" r="92" stroke="#12664f" stroke-width="2.5" fill="#71cba0" fill-opacity=".15"/>
      <g class="venn-values" font-size="21"></g>
    </g>
  </svg>
  <div class="study-links" role="group" aria-label="Highlight a region"></div>
  <p aria-live="polite" style="margin:.6rem 0 0"></p>`;
  const dots=figure.querySelector(".venn-values");
  const caption=figure.querySelector("p");
  const controls=figure.querySelector(".study-links");
  const points=[[56,243],[106,105],[302,105],[149,105],[97,243],[210,112],[323,243],[106,163],[302,163],[149,163],[364,243],[210,156]];
  const options=[
    ["All cards",()=>true,"Why does 6 need only one card? Where does 5 belong?"],
    ["Both · A ∩ B",(a,b)=>a&&b,"6 and 12 satisfy both rules. These two cards form the intersection."],
    ["At least one · A ∪ B",(a,b)=>a||b,"There are 8 different cards in the union. Adding 6 and 4 would count 6 and 12 twice."],
    ["Neither",(a,b)=>!a&&!b,"1, 5, 7 and 11 are outside both hoops and still in the universal set."]
  ];
  function draw(index){
    const [,matches,explanation]=options[index];
    dots.innerHTML=points.map(([x,y],i)=>{
      const n=i+1, on=index!==0 && matches(n%2===0,n%3===0);
      return (on?'<circle cx="'+x+'" cy="'+y+'" r="16" fill="#ffdf58" stroke="#634c0d"/>':'')+
        '<text x="'+x+'" y="'+(y+7)+'" fill="'+(index&&!on?'#596975':'#122636')+'">'+n+'</text>';
    }).join("");
    Array.from(controls.children).forEach((b,i)=>{
      b.setAttribute("aria-pressed",String(index===i));
      b.style.textDecoration=index===i?"underline 3px #ae8100":"none";
    });
    caption.textContent=explanation;
  }
  options.forEach(([label],index)=>{
    const button=document.createElement("button");
    button.type="button";button.textContent=label;
    button.onclick=()=>draw(index);
    controls.append(button);
  });
  draw(0);
  return figure;
}

// Link to the exact reading view and report, keeping summaries in the collection.
const inspectionExamples={
  "pre-teaching-vocabulary":[["Scoil Bernadette · Vocabulary and technology","special/recommendations/31"]],
  "dun-chaoin":[["Peer learning · Waterford","special/recommendations/32"],["Time to respond · Kilkenny","special/recommendations/34"]],
  "student-support-file":[["St Nicholas · Communication targets","special/recommendations/33"]],
  "autism-communication":[["St Nicholas · Communication targets","special/recommendations/33"],["Communication across the day","special/recommendations/40"]],
  "autism-review":[["Reviewing progress · Offaly","special/recommendations/37"]],
  "group-work":[["Pairing complementary strengths","special/findings/31"]],
  "planning-learning":[["Consolidation · Drogheda","science/recommendations/02"]],
  "planning-science":[["Matching assessment to the verb","science/recommendations/06"]],
  "scientific-literacy-star":[["Student choice of apparatus","science/recommendations/03"]],
  "active-learning":[["Designing investigations","science/recommendations/04"],["Portlaoise CBS · Pair work, 2023","science/recommendations/05"]]
};
function addInterviewTools(panel,q) {
  const box=document.createElement("div");
  box.className="answer-map";
  const type=document.createElement("strong");
  type.textContent=q.kind || (q.starOnly || /^STAR/.test(q.question) ? "Classroom example" : q.topic);
  const set=answerSets.get(q.id);
  if(set){
    const choices=document.createElement("div");
    choices.className="answer-choices";
    choices.setAttribute("role","group");
    choices.setAttribute("aria-label","Choose an answer");
    let example=0;
    for(const item of set){
      const option=document.createElement("button");
      option.type="button";
      const label=item===set[0] ? "General" : item.guideFor ? "In Depth" :
        item.id==="pre-teaching-vocabulary" ? "Example" : ++example>1 ? "STAR "+example : "STAR";
      option.textContent=label;
      option.title=questionTitle(item)+" · "+item.question;
      option.setAttribute("aria-pressed",String(q===item));
      option.onclick=()=>goToQuestion(item);
      choices.append(option);
    }
    box.append(choices);
    const notes=panel.querySelector(".deep-dive-toggle");
    if(notes && set.some(item=>item.guideFor))notes.textContent="Study notes";
  }
  box.append(type);
  const siblings=groupQuestions(q);
  const position=siblings.indexOf(q);
  for(const [label,step] of [["Previous",-1],["Next",1]]){
    const button=document.createElement("button");
    button.type="button";
    button.textContent=label;
    const target=siblings[position+step];
    button.disabled=!target;
    if(target){
      button.title=questionTitle(target);
      button.onclick=()=>goToQuestion(target);
    }
    box.append(button);
  }
  const go=document.createElement("button");
  go.type="button"; go.className="primary-action";
  go.textContent="Rehearse this answer";
  go.onclick=()=>startRehearsal({id:q.id});
  if(q.answer.length && !q.guideFor)box.append(go);
  if(q.domain==="Curriculum and Planning" && ["Science and Physics","Mathematics Redevelopment"].includes(q.topic)){
    const series=document.createElement("button");
    series.type="button";
    series.textContent="Rehearse topic";
    series.title=q.topic;
    series.setAttribute("aria-haspopup","dialog");
    series.onclick=()=>startRehearsal({domain:q.domain,topic:q.topic,showQuestion:true});
    box.append(series);
  }
  panel.querySelector(".question-heading").after(box);
  const links=document.createElement("div");
  links.className="study-links question-files";
  const direct=document.createElement("div");
  direct.className="file-links";
  const seen=new Set();
  function addFile(link){
    if(seen.has(link.href)){link.remove();return;}
    seen.add(link.href);
    direct.append(link);
  }
  for(const [label,hash] of inspectionExamples[q.id] || []){
    const link=document.createElement("a");
    link.textContent=label;
    link.href="./inspection-findings.html#"+hash;
    addFile(link);
  }
  if(["dun-chaoin","sen-department","special-class-study","sen-inspection-findings","sen-inspection-recommendations"].includes(q.id)){
    const senior=document.createElement("a");
    senior.href="./sen-inspections.html#senior";
    senior.textContent="Senior Cycle inspections";
    const sen=document.createElement("a");
    sen.href="./sen-inspections.html#sen";
    sen.textContent="Post-primary SEN inspections";
    addFile(senior);addFile(sen);
  }
  for(const key of q.activities || []){
    const activity=document.querySelector('#subjects-panel a[data-activity="'+key+'"]');
    if(!activity)continue;
    const play=activity.cloneNode(true);
    if(q.id==="joint-attention" && key==="together"){
      play.href+="#share";
      play.textContent="Play Together · Share a choice ↗";
      play.className="primary";
      box.append(play);
    }else links.append(play);
  }
  const targets=signpostLinks[q.id];
  if(targets){
    for(const phrase of panel.querySelectorAll(".short-answer .sheet-body .signpost-phrase")){
      const target=questionById.get(targets[phrase.textContent]);
      if(!target)continue;
      const link=questionLink(target.id);
      link.title=target.domain+" · "+questionTitle(target);
      link.replaceChildren(...phrase.childNodes);
      phrase.replaceChildren(link);
    }
  }
  const prevalenceLinks={
    "venn-diagrams":[["Our connections · N.5","https://ronandownes.github.io/learning-outcomes/primary.html?subject=maths&outcome=N.5"],["Junior Cycle · N.5 · p. 16","https://www.curriculumonline.ie/getmedia/6a7f1ff5-9b9e-4d71-8e1f-6d4f932191db/JC_Mathematics_Speci-fication.pdf#page=16"],["Oide · Making Connections · pp. 16–17","https://oide.ie/wp-content/uploads/2023/09/Making-Connections-Document.pdf#page=16"]],
    "adhd-support":[["ADHD Ireland · Prevalence (p. 12)","https://adhdireland.ie/wp-content/uploads/2024/11/ADHD-Ireland-Annual-Report-2023-2.pdf#page=12"],["NICE · Recognising ADHD in girls","https://www.nice.org.uk/guidance/ng87/chapter/recommendations#recognition-identification-and-referral"]],
    dyslexia:[["Dyslexia Ireland · What is dyslexia?","https://dyslexia.ie/info-hub/about-dyslexia/what-is-dyslexia/"],["Dyslexia Ireland · Second-level factsheets (p. 4)","https://dyslexia.ie/wp-content/uploads/2024/03/Factsheets-for-second-level-school-2024.pdf#page=4"],["Quinn & Wagner · Identifying reading difficulties","https://pubmed.ncbi.nlm.nih.gov/24153403/"]],
    dyspraxia:[["Canadian Paediatric Society · DCD prevalence and co-occurrence","https://cps.ca/en/documents/position/developmental-coordination-disorder"]]
  };
  const readingId=q.guideFor || q.exampleFor || q.id;
  const parent=["Inclusion and Student Support","Autism"].includes(q.domain) && cardData[readingId];
  const sharedLinks=readingId===q.id || !parent ? [] : [
    [parent.sourceLabel || "Source",parent.sourceHref],
    [parent.resourceLabel || "Further reading",parent.resourceHref]
  ].filter(([,url])=>url?.startsWith("https://"));
  for(const [label,url] of [...(prevalenceLinks[readingId] || []),...sharedLinks]){
    const ref=document.createElement("a");
    ref.textContent=label;
    ref.href=url;
    ref.target="_blank";
    ref.rel="noopener";
    addFile(ref);
  }
  const related=[q.exampleFor,...(relatedQuestions[q.id] || [])].filter(id=>questionById.has(id));
  if(related.length){
    const nav=document.createElement("nav");
    nav.className="study-links";
    nav.setAttribute("aria-label","Related questions");
    nav.append(...related.map(questionLink));
    const dive=panel.querySelector(".deep-dive-toggle");
    if(q.report && panel.querySelector(".dive-bar")){
      panel.querySelector(".dive-bar").append(...nav.children);
    }else if(q.answer.length && dive){
      panel.querySelector(".extra-reading").append(nav);
      dive.hidden=false;
    }else links.append(nav);
  }
  // Show one relevant passage without asking the reader to open a PDF.
  // Keep the remaining passages grouped by document.
  const sources=document.createElement("details");
  const title=document.createElement("summary");
  title.textContent=q.sourceSummary || "More highlighted passages";
  sources.append(title);
  let keyReading;
  function showReading(row,link){
    row.className="reading-passage key-reading";
    seen.add(link.href);
    keyReading=row;
  }
  for(const [id,indices] of Object.entries(sourceRegistry?.references?.[q.id]||{})) {
    const doc=sourceRegistry.documents[id];
    if(!doc)continue;
    // The Ethos reading notes already display these passages under the covers.
    if(sourceRegistry.ethosGuide[id] && interviewMap.find(d=>d.key===q.domain)?.slug==="ethos")continue;
    const block=document.createElement("div");
    // The cover and the school source list already link to both editions.
    if(!doc.localPath && !doc.cover){
      addFile(referenceLink(doc.url,[doc.title,doc.issuer,doc.date].filter(Boolean).join(" · ")));
    }else{
      seen.add(new URL(doc.url,document.baseURI).href);
      seen.add(new URL(readingUrl(doc),document.baseURI).href);
    }
    for(const i of indices) {
      const p=doc.passages[i];
      if(!p)continue;
      const row=document.createElement("p");
      const url=readingUrl(doc)+"#page="+p.page;
      const link=referenceLink(url,"PDF p. "+p.page+" · "+p.label,doc.title);
      row.append(link);
      if(p.phrase) {
        const mark=document.createElement("mark");mark.textContent=p.phrase;
        row.append(" ",mark);
      }
      if(p.note){
        row.className="reading-passage";
        const note=document.createElement("span");
        note.textContent=p.note;
        row.append(note);
      }
      if(!keyReading && (p.phrase || p.note)){
        link.textContent=(doc.shelfLabel || doc.title)+" · p. "+p.page+" · "+p.label;
        showReading(row,link);
        // Keep separate shortcuts when the original has different pagination.
        if(doc.localPath && p.shortcut && !p.originalPage)seen.add(new URL(doc.url.split("#")[0]+"#page="+p.page,document.baseURI).href);
      }else block.append(row);
    }
    if(block.childElementCount){
      if(!q.sourceSummary){
        const label=document.createElement("strong");
        label.textContent=doc.title;
        block.prepend(label);
      }
      sources.append(block);
    }
  }
  if(!keyReading){
    const ref=questionReadings(q).find(item=>item.focus);
    if(ref){
      const row=document.createElement("p");
      const page="PDF p. "+ref.page+(ref.printed?" (printed p. "+ref.printed+")":"");
      const link=referenceLink(ref.href,ref.source+" · "+page+" · "+ref.heading);
      row.append(link,ref.focus);
      showReading(row,link);
    }
  }
  // Other sites, resources and inspection links stay available below the covers.
  for(const link of panel.querySelectorAll(".policy-source a"))addFile(link.cloneNode(true));
  for(const link of panel.querySelectorAll(".practice-modes a.highlighted-source,.practice-modes a.inspection-link,.answer-source-shortcut a"))addFile(link);
  panel.querySelector(".answer-source-shortcut")?.remove();
  if(!keyReading && !q.sourceSummary)title.textContent="Highlighted passages";
  if(direct.childElementCount)links.append(direct);
  if(sources.childElementCount>1)links.append(sources);
  if(keyReading)links.prepend(keyReading);
  const actions=document.createElement("div");
  actions.className="review-actions";
  actions.innerHTML='<button type="button" class="primary-action read-next">Read &amp; next →</button><button type="button" class="toggle-read"></button>';
  actions.querySelector(".read-next").onclick=()=>reviewNext(q);
  actions.querySelector(".toggle-read").onclick=()=>setRead(q,!reviewed[q.id]);
  panel.querySelector(".short-answer").after(actions);
  if(links.childElementCount) actions.after(links);
  if(q.id==="venn-diagrams")actions.before(vennExample());
  const modes=panel.querySelector(".practice-modes");
  box.after(modes);
  if(q.guideFor){
    const guide=panel.querySelector(".dive-guide");
    guide.querySelector("h3")?.remove();
    panel.querySelector(".short-answer").replaceChildren(guide);
    modes.hidden=true;
    panel.querySelector(".audio-workbench").hidden=true;
  }
  paintReview();
}

function setupInterview() {
  setSignpostEmphasis(readPreference("boldSignposts",true));
  byElementId("resume-reading").onclick=()=>jumpToUnread();
  const numbers=byElementId("number-cues");
  numbers.checked=readPreference("numbers",true);
  numbers.onchange=()=>{
    area.classList.toggle("numbered",!!selectedDomain || numbers.checked);
    savePreference("numbers",numbers.checked);
  };
  byElementId("rehearse").onclick=()=>startRehearsal(selectedDomain==="Applications"?{school:true}:
    {id:openCardPosition?.question.guideFor || openCardPosition?.card.id,domain:selectedDomain,topic:selectedTopic});
  const prep=byElementId("school-prep");
  prep.innerHTML=`
    <h3>St Mary’s CBS · Portlaoise</h3>
    <p>Choose one lesson. What did students find difficult, what did you change and what could they do independently afterwards?</p>
    <button class="primary-action" type="button">Rehearse Portlaoise CBS</button>
    <nav aria-label="School research">
      <a href="./portlaoise.html">All CBS documents</a>
      <a href="https://portlaoisecbs.com/who-we-are/">Ethos</a>
      <a href="https://portlaoisecbs.com/policies/">Policies</a>
      <a href="https://portlaoisecbs.com/parents/child-protection/">Child protection</a>
      <a href="#/inspection/reports/portlaoise">Inspection reports</a>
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
  let deck=[], index=0, part=0, headings=false, allSigns=true, reveal=false, resumeFocus;
  const bank=questions.filter(q=>q.answer.length && !q.guideFor).sort(byPriority);
  const scope=()=>domain.value==="school" ? schoolSet.map(id=>questionById.get(id)).filter(q=>q?.answer.length)
    : bank.filter(q=>!domain.value||navigationBySection.get(q.domain)?.key===domain.value);
  const available=()=>scope().filter(q=>!topic.value||q.topic===topic.value);
  const previous=ui("previous-set"),next=ui("next-set");
  const showAll=ui("show-all-signposts");
  addEmphasisControl(dialog.querySelector(".rehearsal-top"));
  const emphasis=dialog.querySelector(".signpost-emphasis");
  const isMap=q=>headings && q.signposts.length>0;
  const partCount=q=>isMap(q)?q.signposts.length:q.answer.length;
  function paint() {
    const q=deck[index];
    if(!q)return;
    const map=isMap(q);
    const total=partCount(q);
    const full=map && allSigns;
    const lastPart=full || part===total-1;
    markStudied(q.id);
    ui("set-label").textContent=domainNames.get(q.domain)+"   /   "+(q.kind||q.topic||"");
    ui("set-title").textContent=questionTitle(q,reveal?q.question:shortCue(q));
    const text=ui("set-text");
    text.replaceChildren();
    if(map){
      for(const [i,mark] of q.signposts.slice(0,full?total:part+1).entries()){
        const span=document.createElement("span");
        span.textContent=(i+1)+". "+mark.text;
        if(!full && i===part)span.setAttribute("aria-current","step");
        text.append(span);
      }
    }else{
      text.textContent=q.answer[part];
      renderSignpostedLine(text,q,part);
    }
    text.classList.toggle("heading-list",map);
    const body=ui("slide-body");
    body.scrollTop=map && !full?body.scrollHeight:0;
    ui("set-count").textContent=(index+1)+" of "+deck.length+" in set"+" · "+
      (full?(total===1?"1 signpost":"All "+total+" signposts"):(map?"Signpost ":"Paragraph ")+(part+1)+" / "+total);
    ui("set-progress").firstElementChild.style.width=(100*(index+(full?1:(part+1)/total))/deck.length)+"%";
    ui("show-question").textContent=reveal?"Hide question":"Show question";
    ui("show-question").setAttribute("aria-pressed",String(reveal));
    ui("set-mode").textContent=map?"Show answer":"Show signposts";
    ui("set-mode").disabled=!q.signposts.length;
    ui("set-mode").setAttribute("aria-pressed",String(map));
    showAll.hidden=!map;
    showAll.textContent=full?"Step through":"Show all";
    ui("restart-set").hidden=full;
    emphasis.hidden=map || !q.signposts.length;
    previous.disabled=index===0 && part===0;
    next.textContent=!lastPart?(map?"Reveal next →":"Next →"):index===deck.length-1?"Finish ✓":"Next question →";
  }
  function move(step) {
    const q=deck[index];
    if(!(isMap(q) && allSigns) && part+step>=0 && part+step<partCount(q)){part+=step;paint();return;}
    if(index+step<0)return;
    if(step>0 && !isMap(q))setRead(q,true);
    if(index+step===deck.length){dialog.close();return;}
    index+=step;
    allSigns=true;
    part=step<0 && !isMap(deck[index])?partCount(deck[index])-1:0;
    paint();
  }
  showAll.onclick=()=>{allSigns=!allSigns;part=0;paint();next.focus({preventScroll:true});};
  function reset(){
    deck=available().filter(q=>!picker.value||q.id===picker.value);
    allSigns=true;index=part=0;paint();
  }
  function chooseQuestion(id) {
    picker.replaceChildren(new Option("All questions",""));
    for(const q of available())picker.add(new Option(questionTitle(q),q.id,false,q.id===id));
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
  domain.add(new Option("Portlaoise CBS","school"));
  for(const d of navigationDomains)if(d.questions.some(q=>bank.includes(q)))domain.add(new Option(domainTitle(d),d.key));
  domain.onchange=()=>chooseTopic();
  topic.onchange=()=>chooseQuestion();
  picker.onchange=reset;
  ui("restart-set").onclick=()=>{allSigns=false;part=0;paint();};
  previous.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  ui("show-question").onclick=()=>{reveal=!reveal;paint();};
  ui("set-mode").onclick=()=>{headings=!headings;allSigns=true;part=0;paint();};
  ui("close-set").onclick=()=>dialog.close();
  ui("choose-set").onclick=()=>filters(ui("rehearsal-filters").hidden);
  dialog.addEventListener("keydown",event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.target.tagName==="SELECT")return;
    const key=event.key.toLowerCase();
    if(["arrowright","pagedown"].includes(key))move(1);
    else if(["arrowleft","pageup"].includes(key))move(-1);
    else if(key==="home")ui("restart-set").click();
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
  startRehearsal=({domain:name,topic:title,id,school,showQuestion=false}={})=>{
    if(activePlayback)pauseListening();
    if(questionScreen)closeQuestionScreen();
    openedFrom=location.hash;
    resumeFocus=document.activeElement;
    const q=questionById.get(id);
    domain.value=school?"school":navigationBySection.get(q?.domain || name)?.key || "";
    headings=false;allSigns=true;reveal=showQuestion;filters(false);
    chooseTopic(title,id);
    if(!deck.length){domain.value="";chooseTopic();}
    if(!dialog.open)dialog.showModal();
    next.focus({preventScroll:true});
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
    const group=navigationBySection.get(button.dataset.domain);
    const members=group.questions;
    const count=reviewTally(members);
    button.querySelector("small").textContent=count;
    button.title=domainTitle(group)+" · "+count+" read";
    button.setAttribute("aria-label",button.title);
  }
  for(const check of byElementId("topics").querySelectorAll(".question-check")){
    const set=answerSets.get(check.parentElement.dataset.set);
    if(set){
      check.textContent=set.every(q=>reviewed[q.id])?"✓":reviewTally(set);
      check.setAttribute("aria-label",reviewTally(set)+" answers read");
      continue;
    }
    const read=!!reviewed[check.parentElement.dataset.question];
    check.textContent=read?"✓":"";
    check.setAttribute("aria-label",read?"Read":"Unread");
  }
  for(const opt of byElementId("topics").querySelectorAll("option")){
    if(opt.dataset.label){
      const set=answerSets.get(opt.dataset.set);
      opt.textContent=opt.dataset.label+(set?" · "+reviewTally(set):reviewed[opt.value]?" ✓":"");
      continue;
    }

  }
  for(const {card,question:q} of entries) {
    const checked=!!reviewed[q.id];
    card.classList.toggle("reviewed",checked);
    const toggle=card.querySelector(".toggle-read");
    if(toggle){
      toggle.textContent=checked?"Mark unread":"Mark as read";

    }
  }
}
function goToQuestion(q) {
  const entry=entries.find(e=>e.question===q);
  if(!entry)return;
  if(questionScreen)closeQuestionScreen();
  const hash="#/"+domainSlug(q.domain)+"/"+q.id;
  if(location.hash!==hash)history.pushState(history.state,"",hash);
  if(search.value || view!=="domains" || selectedDomain!==q.domain || entry.card.hidden)
    selectView("domains",q.domain);
  const button=entry.card.querySelector(".question-toggle");
  if(button.getAttribute("aria-expanded")!=="true")button.click();
  const panel=byElementId(q.id+"-answer");
  panel.querySelector('.deep-dive-toggle[aria-expanded="true"]')?.click();
  if(q.answer.length)displayRecallMode(panel,"paragraphs");
  focusCard(entry.card);
}
function jumpToUnread() {
  const next=[...questions].sort(byPriority).find(q=>!reviewed[q.id]);
  if(next)goToQuestion(next);
}
function reviewNext(q) {
  if(questionScreen)closeQuestionScreen();
  const siblings=groupQuestions(q);
  setRead(q,true);
  goToQuestion(siblings[(siblings.indexOf(q)+1)%siblings.length]);
}
