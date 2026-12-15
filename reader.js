// One reader for the question shelves, national directory, TY and assessment index.
(() => {
  const docs = new Map(), paths = new Map();
  const modes = ["Executive summary", "Slide deck"];
  const address = href => new URL(href, document.baseURI);
  const key = href => address(href).pathname.toLowerCase();
  const alias = (id, href) => { if (href) paths.set(key(href), id); };
  function register(id, title, href, issuer, original) {
    if (!readingSummaries[id] || !href) return;
    const sourceCard = readingSummaries[id].card;
    if (sourceCard && (typeof cardData === "undefined" || !cardData[sourceCard]?.summarySizes)) return;
    const url = address(href).href.split("#")[0];
    docs.set(id, {id, title, url, issuer, original, ...readingSummaries[id]});
    alias(id, url);
    alias(id, original);
  }

  if (typeof publications !== "undefined") {
    for (const [id, doc] of publications) register(id, doc.title, doc.url, doc.issuer);
    for (const group of Object.values(nationalReading.publishers)) {
      for (const item of group.works) {
        if (!item.originalCard) continue;
        const original = cardData[item.originalCard]?.[item.field || "sourceHref"];
        if (original && docs.has(item.id)) {
          docs.get(item.id).original = original;
          alias(item.id, original);
        }
      }
    }
    for (const [id, doc] of Object.entries(sourceRegistry.documents)) {
      if (doc.url) register(id, doc.title, readingUrl(doc), doc.issuer, doc.url);
    }
    const local = {
      "Exceptionally-Able":"ncca-exceptional", "Mainstream-Support":"sen-mainstream",
      "AI-in-Schools-V2":"ai-schools-v2", "PPAD-E":"ppad", CAT4:"CAT4",
      "Student-Voice":"Student-Voice", "Reluctant-Learner":"Reluctant-Learner"
    };
    for (const [name, id] of Object.entries(local)) {
      const row = docs.get(id), i = studyIndex.get(name);
      if (i !== undefined) register(id, row?.title || name.replaceAll("-", " "), studyUrl(i),
        row?.issuer || coverIssuers.get(i), row?.original || row?.url);
    }
  }

  const byFile = {
    "code-of-professional-conduct-for-teachers1.pdf":"teaching-council-code",
    "laos-2022.pdf":"laos", "a_guide_to_inspection_in_post-primary_schools.pdf":"inspection-guide",
    "reporting-booklet-1.pdf":"reporting", "support-files.pdf":"support-review", "sse-circular.pdf":"sse-circular",
    "bi-cinealta.pdf":"bi-procedures", "cos-pp-resource-pack.pdf":"pack",
    "student-support-file-guidelines.pdf":"file", "guidelines_school_codes_eng.pdf":"newb-code",
    "assessment-booklet-3_en.pdf":"feedback", "inspection.pdf":"inspection-guide",
    "ncse-relate.pdf":"relate", "jc_mathematics_specification_optimized.pdf":"jc-maths",
    "specification-for-junior-cycle-science.pdf":"jc-science", "lca-mathematical-applications.pdf":"lca-maths",
    "sc-physics-spec-en.pdf":"lc-physics"
  };
  function lookup(a) {
    const path = key(a.href);
    const file = path.split("/").pop();
    const id = a.dataset.publication || paths.get(path) || byFile[file] || file;
    if (!docs.has(id) && readingSummaries[id]) register(id, a.dataset.title || a.textContent.trim() || file, a.href, a.dataset.issuer);
    return id;
  }

  // Source selections and teaching examples have separate labels throughout.
  const selections = typeof readingSlides === "undefined" ? {} : readingSlides;
  const dialog = document.createElement("dialog");
  dialog.id = "quick-reader";
  dialog.setAttribute("aria-labelledby","qr-title");
  dialog.innerHTML = `
    <header>
      <div class="qr-top"><strong>Executive summary</strong><span id="qr-count"></span>
        <button type="button" id="qr-close" aria-label="Close summary">×</button></div>
      <div id="qr-issuer"></div>
      <h2 id="qr-title"></h2>
      <button id="qr-deck" type="button">Slide deck →</button>
    </header>
    <div id="qr-scroll" tabindex="0"><article aria-live="polite"></article>
      <div class="qr-links"></div>
    </div>
    <footer>
      <div class="qr-audio"><button type="button" id="qr-listen">Listen</button>
        <select aria-label="Reading speed"><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select>
      </div>
      <button type="button" id="qr-prev" aria-label="Previous document">← Prev</button>
      <button type="button" id="qr-next" aria-label="Next document">Next →</button>
    </footer>
    <div class="rd-stage" hidden>
      <div class="rd-top">
        <select aria-label="Choose a document"></select>
        <button type="button" class="rd-summary">Executive summary</button>
        <button type="button" class="rd-full">Full screen</button>
        <button type="button" class="rd-close" aria-label="Close slide deck">×</button>
      </div>
      <div class="rd-progress"></div>
      <div class="rd-meta"><b></b><span></span></div>
      <div class="rd-space" tabindex="0">
        <div class="rd-content" aria-live="polite" aria-atomic="true">
          <div class="rd-heading"></div><div class="rd-text"></div><div class="rd-note"></div>
        </div>
      </div>
      <div class="rd-bar">
        <a target="_blank" rel="noopener" class="rd-page"></a>
        <button type="button" class="rd-context">Full context</button>
        <button type="button" class="rd-prev" aria-label="Previous slide">←</button>
        <output></output>
        <button type="button" class="rd-next" aria-label="Next slide">→</button>
      </div>
    </div>`;
  document.body.append(dialog);
  const find = sel => dialog.querySelector(sel);
  const article = find("article"), listen = find("#qr-listen"), speed = find("select");
  const prev = find("#qr-prev"), next = find("#qr-next");
  const node = (tag, text, cls) => {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const link = (text, href) => Object.assign(node("a", text), {href, target:"_blank", rel:"noopener"});
  let group, index, speaking, slides, position, showingDeck=false, context=true, entered=false;
  const stage=find(".rd-stage"), choose=find(".rd-top select"), space=find(".rd-space");
  const content=find(".rd-content"), full=find(".rd-full"), more=find(".rd-context");
  const pageLink=find(".rd-page"), back=find(".rd-prev"), forward=find(".rd-next");
  function summary(d) {
    if (!d.card) return d;
    const c=cardData[d.card];
    return {lead:c.answer.join(" "), points:c.mediumAnswer.map((p,j)=>[...d.sections[j],p])};
  }
  function pages(d) {
    const picked=selections[d.id] || [];
    const view=summary(d);
    const notes=view.points.flatMap(([p,h,b,t])=>[[p,"",h,b],...(t?[[p,"",h,t]]:[])]);
    const frames=[...picked];
    if (frames.length<14) {
      if(view.lead && frames.length<6)frames.unshift([0,"",d.report?"Selected finding":"Overview",view.lead]);
      frames.push(...notes.slice(0, 17-frames.length));
    }
    if (view.example && frames.length<20) frames.push([0,"",d.report?"Checking impact":"Classroom application",view.example]);
    return frames;
  }
  function fit() {
    if(!showingDeck || !dialog.open || !space.clientWidth)return;
    const area=content.clientWidth, height=space.clientHeight;
    let lo=17, hi=Math.max(24, Math.min(86,area*.066,height*.17));
    // Fit the whole passage without cropping. Very small screens can still scroll.
    while(hi-lo>.4) {
      const px=(hi+lo)/2;
      content.style.fontSize=px+"px";
      if(content.scrollHeight>height-4 || content.scrollWidth>area)hi=px;
      else lo=px;
    }
    content.style.fontSize=lo+"px";
  }
  new ResizeObserver(fit).observe(space);
  function paint() {
    const d=group[index], [p,quote,heading,note,origin,url]=slides[position];
    const label=quote ? "Source quotation" : d.report && heading==="Selected finding" ? "Inspection summary" : "Study note";
    find(".rd-meta b").textContent=origin || (d.id==="junior-framework" ? "Department of Education and Skills · Policy document" : d.issuer || d.title);
    find(".rd-meta span").textContent=label;
    find(".rd-heading").textContent=heading||"";
    content.classList.toggle("rd-study",!quote);
    find(".rd-text").textContent=quote ? "“"+quote+"”" : note;
    find(".rd-note").textContent=quote && note && context ? note : "";
    more.hidden=!(quote && note);
    more.setAttribute("aria-pressed",String(context));
    pageLink.textContent=p?"PDF p. "+p+" ↗":"Source ↗";
    pageLink.href=(url || d.url).split("#")[0]+(p?"#page="+p:"");
    pageLink.title=origin || d.title;
    const end=position===slides.length-1;
    back.disabled=position===0;
    forward.textContent=end?"↺":"→";
    forward.setAttribute("aria-label",end?"Restart deck":"Next slide");
    find(".rd-bar output").textContent=(position+1)+" / "+slides.length;
    find(".rd-progress").style.width=(100*(position+1)/slides.length)+"%";
    space.scrollTop=0;
    fit();
  }
  function turn(delta) {
    position=Math.max(0,position+delta);
    if(position>=slides.length)position=0;
    paint();
  }
  function setView(deck) {
    showingDeck=deck;
    stage.hidden=!deck;
    dialog.classList.toggle("rd-open",deck);
    if(deck){
      dialog.removeAttribute("aria-labelledby");
      dialog.setAttribute("aria-label",group[index].title+" · Slide deck");
    }else{
      dialog.removeAttribute("aria-label");
      dialog.setAttribute("aria-labelledby","qr-title");
    }
  }
  choose.id="rd-doc";
  function openDeck(i) {
    stop();
    if (typeof pauseListening === "function") pauseListening();
    index=i; position=0;
    slides=pages(group[i]);
    setView(true);
    choose.replaceChildren(...group.map((d,j)=>new Option(d.title,j)));
    choose.value=String(i);
    choose.title=group[i].title;
    if(!dialog.open)dialog.showModal();
    paint();
    space.focus({preventScroll:true});
  }
  choose.onchange=()=>openDeck(Number(choose.value));
  back.onclick=()=>turn(-1);
  forward.onclick=()=>turn(1);
  more.onclick=()=>{context=!context;paint();};
  find(".rd-close").onclick=()=>dialog.close();
  find(".rd-summary").onclick=()=>{render(index);find("#qr-deck").focus();};
  find("#qr-deck").onclick=()=>openDeck(index);
  const fullLabel=()=>{full.textContent=document.fullscreenElement?"Exit full screen":"Full screen";};
  full.hidden=!document.fullscreenEnabled;
  document.addEventListener("fullscreenchange",fullLabel);
  fullLabel();
  full.onclick=async()=>{
    try {
      if(document.fullscreenElement)await document.exitFullscreen();
      else {await document.documentElement.requestFullscreen();entered=true;}
    } catch {full.textContent="Use F11";}
  };
  // Use the entire reading surface, leaving the toolbar and source link independent.
  let touch, swiped=false;
  space.addEventListener("pointerdown",()=>{swiped=false;});
  space.addEventListener("click",e=>{
    if(swiped || e.target.closest("a,button,input,select") || !window.getSelection().isCollapsed)return;
    const rect=space.getBoundingClientRect();
    turn(e.clientX < rect.left+rect.width/2 ? -1 : 1);
  });
  space.addEventListener("touchstart",e=>{touch=e.touches.length===1?e.touches[0]:null;},{passive:true});
  space.addEventListener("touchend",e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.6){swiped=true;turn(dx<0?1:-1);}
    touch=null;
  },{passive:true});
  function stop(){
    if (speaking) {
      speaking = null;
      speechSynthesis.cancel();
    }
    listen.textContent = "Listen";
    find(".qr-speaking")?.classList.remove("qr-speaking");
  }
  function speak(){
    stop();
    if (typeof pauseListening === "function") pauseListening();
    const pieces = [...article.children];
    function read(){
      const part = pieces.shift();
      if (!part) return stop();
      const words = [...part.querySelectorAll("mark, b, p")].map(el => el.textContent);
      const utterance = new SpeechSynthesisUtterance(words.length ? words.join(". ") : part.textContent);
      utterance.lang = "en-IE";
      utterance.rate = Number(speed.value);
      speaking = utterance;
      listen.textContent = "Stop";
      part.classList.add("qr-speaking");
      part.scrollIntoView({block:"nearest"});
      utterance.onend = () => {
        if (speaking !== utterance) return;
        part.classList.remove("qr-speaking");
        read();
      };
      utterance.onerror = () => { if (speaking === utterance) stop(); };
      speechSynthesis.speak(utterance);
    }
    read();
  }
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) find(".qr-audio").hidden = true;
  listen.onclick = () => speaking ? stop() : speak();
  speed.onchange = () => { if (speaking) speak(); };
  function render(i) {
    stop();
    setView(false);
    index=i;
    const d=group[i];
    find("#qr-title").textContent=d.title;
    find("#qr-issuer").textContent=d.issuer || "";
    const single=group.length===1;
    find("#qr-count").textContent=single?"":(i+1)+" of "+group.length;
    next.hidden=prev.hidden=single;
    prev.disabled=i===0;
    next.disabled=i===group.length-1;
    const view=summary(d);
    article.replaceChildren();
    if (view.lead) article.append(node("p",view.lead,"qr-lead"));
    for (const [page,label,brief,detail] of view.points) {
      const block = document.createElement("section");
      const heading = node("h3","");
      heading.append(node("mark",label));
      if (page) heading.append(link("p. "+page+" ↗", d.url.split("#")[0]+"#page="+page));
      block.append(heading,node("p",brief));
      if (detail) block.append(node("p",detail,"qr-detail"));
      article.append(block);
    }
    if (view.example) {
      const example = node("aside","","qr-example");
      example.append(node("b",d.report ? "How to check" : "In practice"), node("p",view.example));
      article.append(example);
    }
    const links = find(".qr-links");
    const highlighted = d.url.includes("/reading/") || /highlight/i.test(d.url);
    links.replaceChildren(link(d.report ? "Read the report ↗" : highlighted ? "Highlighted PDF ↗" : /\.pdf/i.test(d.url) ? "Open PDF ↗" : "Open source ↗",d.url));
    if (d.original && key(d.original)!==key(d.url)) links.append(link("Original ↗",d.original));
    if (isPack(d)) links.prepend(link("All highlighted passages ↗","./continuum-slides/"));
    if(d.id==="toolkit") links.append(link("DPC guidance ↗","https://www.dataprotection.ie/en/dpc-guidance/data-protection-toolkit-schools"));
    if(d.id==="caimins-data") links.append(link("School GDPR documents ↗","https://www.saintcaimins.ie/gdpr-material"));
    find("#qr-scroll").scrollTop = 0;
  }
  prev.onclick = () => render(index-1);
  next.onclick = () => render(index+1);
  find("#qr-close").onclick = () => dialog.close();
  dialog.addEventListener("close",()=>{
    stop();setView(false);
    if(entered && document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    entered=false;
  });
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener("keydown", e => {
    if (e.target.tagName==="SELECT" || e.altKey || e.ctrlKey || e.metaKey) return;
    if(showingDeck){
      if(e.key==="ArrowLeft" || e.key==="PageUp")turn(-1);
      else if(e.key==="ArrowRight" || e.key==="PageDown" || (e.key===" " && e.target===space))turn(1);
      else if(e.key==="Home"){position=0;paint();}
      else if(e.key==="End"){position=slides.length-1;paint();}
      else if(e.key.toLowerCase()==="c" && !more.hidden)more.click();
      else if(e.key.toLowerCase()==="f" && !full.hidden)full.click();
      else return;
    } else if (e.key === "ArrowLeft") prev.click();
    else if (e.key === "ArrowRight") next.click();
    else return;
    e.preventDefault();
    e.stopPropagation();
  });
  window.addEventListener("hashchange", () => { if (dialog.open) dialog.close(); });

  function isPack(doc) {
    return doc && (doc.id === "pack" || /continuum-resource-pack|cos-pp-resource-pack|continuum-of-support-for-post-primary-schools-resource-pac/i.test(doc.url));
  }
  function launch(id,container,deck) {
    if(!docs.has(id))return;
    const ids=[...container.querySelectorAll("[data-summary]")]
      .filter(el=>!el.closest("[hidden]")).map(el=>el.dataset.summary);
    if(!ids.includes(id))ids.unshift(id);
    group=[...new Set(ids)].map(key=>docs.get(key)).filter(Boolean);
    const i=group.findIndex(d=>d.id===id);
    if(deck)openDeck(i);
    else {render(i);dialog.showModal();find("#qr-deck").focus({preventScroll:true});}
  }
  function controls(id,container,inline=false) {
    const row=node("div","",inline?"qr-buttons qr-inline":"qr-buttons");
    row.setAttribute("role","group");
    row.setAttribute("aria-label",docs.get(id).title);
    row.dataset.summary=id;
    modes.forEach((label,i)=>{
      const btn=node("button",label);
      btn.type="button";
      btn.title=label+" · "+docs.get(id).title;
      btn.setAttribute("aria-label",btn.title);
      btn.setAttribute("aria-haspopup","dialog");
      btn.onclick=()=>launch(id,container,i===1);
      row.append(btn);
    });
    return row;
  }

  function shelves(root) {
    for (const tile of root.querySelectorAll("[data-reading-key], .jc-cover[data-reading]")) {
      if (tile.querySelector(".qr-buttons")) continue;
      const a = tile.querySelector("a[href]");
      let id = tile.dataset.reading || tile.dataset.book || lookup(a);
      const ty = tile.dataset.readingKey;
      if (ty?.startsWith("ty.")) {
        id = ty === "ty.programme" ? "ty" : ty;
        register(id, a.textContent, a.href, "Transition Year · "+tile.dataset.group, tile.dataset.publisher);
      }
      if (!docs.has(id)) continue;
      const scope = tile.closest(".cover-grid, .jc-grid") || root;
      tile.insertBefore(controls(id,scope),tile.querySelector(".reading-actions"));
    }
  }
  function lists(root) {
    const links = root.querySelectorAll(".assessment-guide a[data-publication], #publication-list li>a, .further-pdfs li>a, .resource-page a[href*='.pdf'], #subjects-panel a[href*='.pdf']:not([href*='#']):not(.jc-cover a), #subjects-panel a[href*='0062-2026'], .study-links a[href], .policy-sources div>a:last-child");
    for (const a of links) {
      if (a.nextElementSibling?.classList.contains("qr-buttons")) continue;
      const id = lookup(a);
      if (!docs.has(id) || (a.closest(".jc-intro") && a.textContent.includes("Specification PDF"))) continue;
      const scope = a.closest("ul,.resource-page,#subjects-panel,.study-links,.policy-list") || root;
      a.after(controls(id,scope,true));
    }
  }
  function inspectionRows(panel) {
    const documents = panel.querySelector(".inspection-documents");
    if (!documents) return;
    for (const section of documents.children) {
      if (section.querySelector(".qr-buttons")) continue;
      const a = section.querySelector("a");
      const id = lookup(a);
      if (!docs.has(id)) continue;
      const title = section.querySelector("h3");
      if (id.endsWith(".pdf")) docs.get(id).title = title.firstChild.textContent;
      section.lastElementChild.prepend(controls(id,documents,true));
    }
    const list = panel.querySelector(".inspection-reports");
    for (const row of list.children) {
      if (row.querySelector(".qr-buttons")) continue;
      const a = row.querySelector(".report-links a");
      const id = key(a.href).split("/").pop();
      const idea = reportIdeas[id];
      if (!idea) continue;
      const [question,activity,check] = idea;
      const page = Number(a.hash.replace("#page=","")) || 0;
      docs.set(id,{
        id, title:row.dataset.reportTitle, issuer:"Selected inspection finding · Teaching ideas", report:true,
        url:a.href, lead:row.querySelector("span").textContent,
        points:[[page,"Question to ask",question,""],[0,"Teaching idea",activity,""]],
        example:check
      });
      a.parentNode.append(controls(id,list,true));
    }
  }
  function update() {
    shelves(study);
    lists(study);
  }
  if (typeof study !== "undefined") {
    new MutationObserver(update).observe(study,{childList:true});
    const ty = document.querySelector("#ty-reading");
    new MutationObserver(() => shelves(ty)).observe(ty.querySelector(".cover-grid"),{childList:true});
  }
  const panel = document.getElementById("inspection-reading");
  if (panel && typeof reportIdeas !== "undefined") {
    const refresh = () => inspectionRows(panel);
    const observer = new MutationObserver(records => {
      if (records.some(r => r.target === panel || r.target.classList?.contains("inspection-reports"))) refresh();
    });
    observer.observe(panel,{childList:true,subtree:true});
    refresh();
  }
  shelves(document);
  lists(document);
  const query=new URLSearchParams(location.search);
  const requested=query.get("slides") || query.get("summary");
  if(requested && docs.has(requested) && !document.querySelector("dialog[open]")){
    const scope=document.querySelector(".domain-study .cover-grid") || document;
    launch(requested,scope,query.has("slides"));
    query.delete("slides"); query.delete("summary");
    history.replaceState(history.state,"",location.pathname+(query.size?"?"+query:"")+location.hash);
  }
})();
