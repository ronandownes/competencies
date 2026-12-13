"use strict";

// One set of page references serves the reading list, question toolbars and private notes.
const inspectionReading = (() => {
 const policy = "/policy/documents/department/";
 const sources = {
  guide: ["A Guide to Inspection in Post-Primary Schools", policy+"inspection.pdf", "August 2025"],
  laos: ["Looking at Our School", policy+"laos-2022.pdf","2022 · Post-primary"],
  files: ["Strengthening Student Support Files", policy+"support-files.pdf","May 2026"],
  sse: ["School self-evaluation", policy+"sse-circular.pdf","Circular 0084/2026"],
  cpsi: ["Child protection and safeguarding inspections",policy+"safeguarding-inspection.pdf","September 2025"],
  code: ["Inspectorate Code of Practice","https://assets.gov.ie/25265/d819973f5ed1418e8ae76f9f8fcffe10.pdf","December 2024"],
  update: ["Post-primary update","https://assets.gov.ie/static/documents/351c32aa/Update_to_post_primary_schools_-_04.11.2026_-_English.pdf","November 2026"]
 };
 const sections = [
  ["laos", [[25,"Standards"],[26,"Learner outcomes"],[28,"Learner experiences"],[30,"Individual practice"],[31,"Assessment"],[32,"Individual needs"],[33,"Collaboration"],[34,"Outside expertise"]]],
  ["files", [[3,"Purpose"],[6,"Agreeing targets"],[8,"Reviewing progress"]]],
  ["guide", [[14,"Classroom visits"],[22,"Acting on findings"],[24,"Quality framework"],[27,"Quality continuum"],[34,"Incidental"],[36,"Subject inspection"],[37,"Preparation"],[38,"WSE-MLL"],[42,"Whole-school evaluation"],[47,"Programme evaluation"],[50,"Inclusive practice"],[52,"Focused SEN evaluation"],[54,"DEIS"],[66,"Follow-through"],[68,"Wellbeing"],[73,"Documents"]]],
  ["sse", [[4,"Priorities"],[7,"Recording improvement"]]],
  ["cpsi", [[5,"Inspection activities"],[7,"Staff interviews"]]],
  ["code", [[15,"Focus on learners"]]],
  ["update", [[1,"Inclusion, access and participation"]]]
 ];
 // Findings and recommendations in published reports. Dates refer to the inspection.
 const reports = [
  ["Maths","St Joseph’s CBS, Fairview",2025,"Conceptual understanding and independent thinking","https://stjosephsfairview.ie/wp-content/uploads/2026/01/Subject-inspection-Maths-Jan-2025.pdf",3],
  ["Maths","Holy Child Killiney",2025,"Mixed-ability teaching in TY and formative feedback","https://static1.squarespace.com/static/67e4295df2743e68706deb15/t/68da860c7d549e32f97bdac4/1759151628863/yp95-holychildkillineymilitaryroadkillineydublin.pdf",3],
  ["Maths","Stratford College",2024,"Identifying gaps and monitoring progress","https://www.stratfordcollege.ie/content/gallery/DES-Inspection-Report-Maths-December-2024.pdf?v=1764936254",3],
  ["Maths","Scoil Chonglais",2024,"Mathematical language and students’ written work","https://assets.gov.ie/static/documents/09fe3ad4/scoil-chonglais-baltinglass-co-wicklow-wicklow-7b3e2c72-4ffc-4e60-8585-20a1cf.pdf",3],
  ["Science","St Oliver’s Community College",2025,"Consolidating learning and sharing differentiated approaches","https://socc.ie/wp-content/uploads/2025/09/71761C_Subject_Inspection_Science-Biology.pdf",3],
  ["Science","Our Lady’s School, Terenure",2024,"Concrete experiences and explicit vocabulary teaching","https://olschool.ie/wp-content/uploads/2025/01/Final-60860Q_Subject-Inspection_41577_20241120-1-1.pdf",3],
  ["Inclusion","Ashbourne Community School",2024,"Planning differentiated lessons with specialist input","https://www.ashcom.ie/_files/ugd/794840_4a1965d48a55480f816be1fa1c43e8e2.pdf",3],
  ["Inclusion","Errigal College",2023,"Matching lessons to priority learning needs","https://errigalcollege.ie/wp-content/uploads/2024/01/71200I_SENPP_35532_20231009.pdf",3],
  ["Whole school","Ballymakenny College",2025,"Appropriate challenge and priorities for improvement","https://www.ballymakennycollege.ie/Content/2025/5/he31-91573N_WSEMLLPP_42828_20250204.pdf",4]
 ];
 const byQuestion = {
  "aen": [["laos",32,"LAOS"],["files",6,"Support targets"]],
  "inspection-classroom": [["guide",14,"Classroom visits"],["laos",28,"Learner experiences"]],
  "inspection-evidence": [["laos",26,"Learner outcomes"],["laos",31,"Assessment"]],
  "inspection-looking-at-our-school": [["laos",25,"LAOS standards"],["guide",24,"Quality framework"]],
  "inspection-subject-preparation": [["guide",36,"Subject inspection"],["guide",37,"Preparation"]],
  "inspection-whole-school": [["guide",38,"WSE-MLL"],["guide",42,"Whole-school evaluation"]],
  "inspection-recommendations": [["guide",22,"Acting on findings"],["guide",66,"Follow-through"]],
  "inspection-sse": [["sse",4,"SSE priorities"],["sse",7,"Recording improvement"]]
 };
 function pageRef(key, page, label) {
  const [title, url] = sources[key];
  return {title, page, label, href:url+"#page="+page};
 }
 function forQuestion(question) {
  return (byQuestion[question?.id] || []).map(args=>pageRef(...args));
 }
 function link(ref) {
  const a = document.createElement("a");
  a.href = ref.href;
  a.textContent = ref.label + " · p. " + ref.page;
  a.title = ref.title + " · PDF p. " + ref.page;
  a.target = "_blank";
  a.rel = "noopener";
  return a;
 }
 function addShortcuts(modes, question) {
  const refs = forQuestion(question);
  if (!refs.length) return;
  for (const ref of refs) {
   const a = link(ref);
   a.className = "inspection-link";
   modes.append(a);
  }
  const jump = document.createElement("a");
  jump.href = "#/inspection";
  jump.className = "inspection-link";
  jump.textContent = "Inspection";
  jump.title = "Browse all inspection questions, guides and reports";
  modes.append(jump);
 }
 const panel = document.createElement("section");
 panel.id = "inspection-reading";
 panel.hidden = true;
 panel.setAttribute("aria-label","Inspectorate reading");
 document.getElementById("question-area").after(panel);
 function render() {
  const head = document.createElement("div");
  head.className = "inspection-head";
  const title = document.createElement("h2");
  title.textContent = "Inspectorate reading";
  const directory = document.createElement("a");
  directory.href = "https://www.gov.ie/school-reports";
  directory.target = "_blank";
  directory.rel = "noopener";
  directory.textContent = "Find a school report";
  head.append(title,directory);
  panel.append(head);
  const documents = document.createElement("div");
  documents.className = "inspection-documents";
  for (const [key, pages] of sections) {
   const [name, , date] = sources[key];
   const group = document.createElement("div");
   const heading = document.createElement("h3");
   const version = document.createElement("small");
   version.textContent = date;
   heading.append(name,version);
   const links = document.createElement("div");
   for (const [page,label] of pages) links.append(link(pageRef(key,page,label)));
   group.append(heading,links);
   documents.append(group);
  }
  const heading = document.createElement("h2");
  heading.textContent = "Findings and recommendations in schools";
  const list = document.createElement("div");
  list.className = "inspection-reports";
  for (const [subject,name,year,focus,url,page] of reports) {
   const row = document.createElement("div");
   const tag = document.createElement("strong");
   tag.textContent = subject;
   const reading = link({title:name, label:name+" · "+year, page, href:url+"#page="+page});
   const hint = document.createElement("span");
   hint.textContent = focus;
   row.append(tag,reading,hint);
   list.append(row);
  }
  panel.append(documents,heading,list);
 }
 function show(topic) {
  panel.hidden = topic !== "inspection";
  if (!panel.hidden && !panel.childElementCount) render();
 }
 return {forQuestion, addShortcuts, show};
})();
