// One reader for the question shelves, national directory, TY and assessment index.
(() => {
  const docs = new Map(), paths = new Map();
  const levels = ["Small", "Medium", "Large"];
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
    const id = paths.get(path) || byFile[file] || file;
    if (!docs.has(id) && readingSummaries[id]) register(id, a.textContent.trim() || file, a.href);
    return id;
  }

  const dialog = document.createElement("dialog");
  dialog.id = "quick-reader";
  dialog.setAttribute("aria-labelledby","qr-title");
  dialog.innerHTML = `
    <header>
      <div class="qr-top"><strong>Quick read</strong><span id="qr-count"></span>
        <button type="button" id="qr-close" aria-label="Close summary">×</button></div>
      <div id="qr-issuer"></div>
      <h2 id="qr-title"></h2>
      <div class="qr-sizes" role="group" aria-label="Summary length"></div>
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
    </footer>`;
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
  let group, index, level, speaking;
  const tabs = levels.map((label, n) => {
    const button = node("button", label);
    button.type = "button";
    button.onclick = () => render(index, n);
    find(".qr-sizes").append(button);
    return button;
  });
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
  function render(i, n) {
    stop();
    index = i;
    level = n;
    const d = group[i];
    find("#qr-title").textContent = d.title;
    find("#qr-issuer").textContent = d.issuer || "";
    if (["ty.charity-retail","ty.road-safety","ty.gaeilge","ty.peer-wellbeing","ty.classics","ty.climate-catalyst"].includes(d.id)) {
      find("#qr-issuer").textContent = "TY · Module overview and suggested activities";
    }
    const single = group.length === 1;
    find("#qr-count").textContent = single ? "" : (index+1)+" of "+group.length;
    next.hidden = prev.hidden = single;
    prev.disabled = i === 0;
    next.disabled = i === group.length-1;
    // Numbered summaries share their wording with answer, print and rehearsal.
    const card = d.card && cardData[d.card];
    const views = card ? [
      {lead: card.answer.join(" "), points: []},
      {points: card.mediumAnswer.map((text,j) => [...d.sections[j], text])},
      {points: card.longAnswer.map((part,j) => [d.pages[j], part.heading, part.paragraphs.join(" ")])}
    ] : [
      {lead:d.lead, points:[]},
      {lead:d.lead, points:d.points.map(point => point.slice(0,3))},
      d
    ];
    views.forEach((view,j) => {
      const text = [view.lead, ...view.points.flatMap(point => point.slice(1)), view.example].filter(Boolean).join(" ");
      const seconds = Math.max(5,Math.round(text.trim().split(/\s+/).length * .3 / 5)*5);
      const time = seconds < 60 ? seconds+" sec" : Math.floor(seconds/60)+" min"+(seconds%60 ? " "+seconds%60+" s" : "");
      tabs[j].replaceChildren(levels[j], node("small",time));
      tabs[j].setAttribute("aria-pressed",j===n);
    });
    const view = views[n];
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
    if (isPack(d)) links.prepend(link("Highlight slides ↗","./continuum-slides/"));
    find("#qr-scroll").scrollTop = 0;
  }
  prev.onclick = () => render(index-1, level);
  next.onclick = () => render(index+1, level);
  find("#qr-close").onclick = () => dialog.close();
  dialog.addEventListener("close",stop);
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener("keydown", e => {
    if (e.target === speed || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowLeft") prev.click();
    else if (e.key === "ArrowRight") next.click();
    else if (/^[sml]$/i.test(e.key)) tabs["sml".indexOf(e.key.toLowerCase())].click();
    else return;
    e.preventDefault();
    e.stopPropagation();
  });
  window.addEventListener("hashchange", () => { if (dialog.open) dialog.close(); });

  function isPack(doc) {
    return doc && (doc.id === "pack" || /continuum-resource-pack|cos-pp-resource-pack|continuum-of-support-for-post-primary-schools-resource-pac/i.test(doc.url));
  }
  function controls(id, container, inline = false) {
    const row = node("div","",inline ? "qr-buttons qr-inline" : "qr-buttons");
    row.setAttribute("role","group");
    row.setAttribute("aria-label","Summaries");
    row.dataset.summary = id;
    levels.forEach((label,n) => {
      const btn = node("button", label[0]);
      btn.type = "button";
      btn.title = label+" summary · "+docs.get(id).title;
      btn.setAttribute("aria-label",btn.title);
      btn.setAttribute("aria-haspopup","dialog");
      btn.onclick = () => {
        const ids = [...container.querySelectorAll("[data-summary]")]
          .filter(b => !b.closest("[hidden]")).map(b => b.dataset.summary);
        if (!ids.includes(id)) ids.push(id);
        group = [...new Set(ids)].map(k => docs.get(k));
        render(group.findIndex(doc => doc.id === id), n);
        dialog.showModal();
        tabs[n].focus({preventScroll:true});
      };
      row.append(btn);
    });
    if (isPack(docs.get(id))) {
      const deck = link("Slides ↗","./continuum-slides/");
      deck.title = "Full-screen highlights with full context";
      row.append(deck);
    }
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
    const bar = root.querySelector(root === document ? ".domain-study .cover-tools" : ".cover-tools");
    if (bar && !bar.querySelector(".qr-hint") && root.querySelector(".qr-buttons")) {
      bar.append(node("div","Summaries · S Small   M Medium   L Large","qr-hint"));
    }
  }
  function lists(root) {
    const links = root.querySelectorAll("#publication-list li>a, .further-pdfs li>a, .resource-page a[href*='.pdf'], #subjects-panel a[href*='.pdf']:not([href*='#']):not(.jc-cover a), #subjects-panel a[href*='0062-2026'], .study-links a[href], .policy-sources div>a:last-child");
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
})();
