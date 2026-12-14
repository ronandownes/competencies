"use strict";

(() => {
  const get = id => document.getElementById(id);
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const pdf = page => document.querySelector(".source").href + "#page=" + page;
  const topics = get("topics"), collection = get("collection");
  const search = get("search"), long = get("long"), wall = get("wall");
  const reader = get("reader"), quote = get("quote"), play = get("play");
  const stage = reader.querySelector(".stage");
  const labels = Object.keys(autismHighlights);
  const clean = s => s.toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  const key = name => clean(name).replaceAll(" ","-");
  const all = labels.flatMap(topic => autismHighlights[topic].map(entry => {
    const [left, phrase, right] = entry.text.split("|");
    const text = (entry.before || "") + left + phrase + right + (entry.after || "");
    return {...entry, topic, left, phrase, right, index:clean(topic+" "+text)};
  }));
  const collections = new Map([
    ["quick", {title:"Quick read", entries:all.filter(item => item.quick)}],
    ["all", {title:"All highlights", entries:all}],
    ...labels.map(title => [key(title), {title, entries:all.filter(item => item.topic === title)}])
  ]);
  let active, visible = [], position = 0;
  const urlFor = id => id === "quick" ? "./" : "?topic=" + id;
  for (const [id, {title, entries}] of collections) {
    if (id === key(labels[0])) topics.append(el("h2","Browse by topic"));
    const link = el("a",title);
    link.append(el("small",String(entries.length)));
    link.href = urlFor(id);
    link.dataset.key = id;
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      select(id);
    });
    topics.append(link);
    collection.add(new Option(title + " (" + entries.length + ")",id));
  }

  function writeText(parent, item, full) {
    const mark = el("mark",item.phrase);
    if (!full) {
      parent.replaceChildren(mark);
      return;
    }
    parent.replaceChildren();
    if (item.before) parent.append(el("span",item.before,"more"));
    parent.append(item.left,mark,item.right);
    if (item.after) parent.append(el("span",item.after,"more"));
  }
  function linkToPDF(anchor, item) {
    anchor.href = pdf(item.page);
    anchor.target = "_blank";
    anchor.rel = "noopener";
    anchor.setAttribute("aria-label","Open page "+item.page+" of the highlighted guide in a new tab");
  }
  function render() {
    const term = search.value.trim();
    const page = term.match(/^(?:p(?:age)?\.?\s*)?(\d+)$/i);
    const words = clean(term).split(" ");
    const matches = item => page ? item.page === Number(page[1]) : words.every(w => item.index.includes(w));
    visible = term ? all.filter(matches) : collections.get(active).entries;
    const full = long.checked;
    wall.classList.toggle("expanded",full);
    play.disabled = !visible.length;
    get("clear").hidden = !term;
    topics.querySelectorAll("a").forEach(a => {
      if (!term && a.dataset.key === active) a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    });
    const n = visible.length;
    const summary = n + (n === 1 ? " passage" : " passages");
    get("matches").textContent = term ? (n ? summary + " found" : "No matches. Try a word or a page number.") :
      (active === "all" ? "321 highlights in 320 passages" : summary) +
      (full ? " · Select a passage to enlarge it." : " · Select a phrase to read it in context.");
    const fragment = document.createDocumentFragment();
    let group, list;
    visible.forEach((item, i) => {
      if (group !== item.topic) {
        group = item.topic;
        const section = el("section");
        list = el("ul");
        section.append(el("h2",group),list);
        fragment.append(section);
      }
      const li = el("li");
      const button = el("button","","excerpt");
      button.type = "button";
      button.setAttribute("aria-haspopup","dialog");
      const showText = full || (term && !page && !words.every(w => clean(item.phrase+" "+item.topic).includes(w)));
      writeText(button,item,showText);
      button.addEventListener("click", () => open(i));
      const link = el("a","p. "+item.page,"ref");
      linkToPDF(link,item);
      li.append(button,link);
      list.append(li);
    });
    wall.replaceChildren(fragment);
  }
  function select(id, push = true) {
    if (!collections.has(id)) id = "quick";
    if (reader.open) reader.close();
    if (push && id !== active) history.pushState(null,"",urlFor(id));
    active = id;
    collection.value = id;
    search.value = "";
    render();
    window.scrollTo(0,0);
  }
  function fromAddress() {
    select(new URLSearchParams(location.search).get("topic"),false);
  }
  collection.addEventListener("change", () => select(collection.value));
  window.addEventListener("popstate",fromAddress);
  function refresh() {
    render();
    const top = document.querySelector(".intro").getBoundingClientRect().bottom;
    if (top < 0) window.scrollBy(0,top);
  }
  search.addEventListener("input",refresh);
  long.addEventListener("change",refresh);
  get("clear").onclick = () => {
    search.value = "";
    refresh();
    search.focus();
  };

  function show(i) {
    position = (i + visible.length) % visible.length;
    const item = visible[position];
    get("topic").textContent = item.topic;
    writeText(quote,item,true);
    const length = quote.textContent.length;
    quote.className = length > 255 ? "long" : length > 145 ? "medium" : "";
    get("page").textContent = "Highlighted guide, page " + item.page;
    linkToPDF(get("page"),item);
    quote.cite = pdf(item.page);
    get("position").textContent = (position+1) + " / " + visible.length;
    get("prev").disabled = get("next").disabled = visible.length < 2;
    stage.scrollTop = 0;
  }
  function open(i) {
    if (!visible.length) return;
    show(i);
    reader.showModal();
  }
  play.onclick = () => open(0);
  get("prev").onclick = () => show(position-1);
  get("next").onclick = () => show(position+1);
  get("close").onclick = () => reader.close();
  reader.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const {key} = event;
    if (["ArrowRight","PageDown","ArrowDown"].includes(key)) show(position+1);
    else if (["ArrowLeft","PageUp","ArrowUp"].includes(key)) show(position-1);
    else if (key === "Home") show(0);
    else if (key === "End") show(visible.length-1);
    else return;
    event.preventDefault();
  });
  let touch;
  stage.addEventListener("touchstart", e => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  },{passive:true});
  stage.addEventListener("touchend", e => {
    if (!touch || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) show(position + (dx < 0 ? 1 : -1));
    touch = null;
  },{passive:true});

  if (document.fullscreenEnabled) {
    const buttons = document.querySelectorAll(".screen");
    buttons.forEach(button => {
      button.hidden = false;
      button.onclick = async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch {
          button.hidden = true;
        }
      };
    });
    document.addEventListener("fullscreenchange", () => {
      buttons.forEach(b => b.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen");
    });
  }
  fromAddress();
})();
