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
 // Keep each report once. A topic can point to its own page and reading cue.
 // The year is the inspection year.
 const shannon = "St Caimin’s Community School, Shannon";
 const register = "https://www.gov.ie/en/school-reports/";
 const groups = {
  caimins: ["St Caimin’s", shannon + " · 91447I", "?roll_number=91447I"],
  maths: ["Maths", "Mathematics", "?subject=Mathematics"],
  science: ["Science", "Science and combined science subjects", "?subject=Science"],
  lca: ["LCA Maths", "Leaving Certificate Applied · Mathematical Applications", "?subject=Mathematics+%26+Mathematical+Applications"],
  special: ["Special schools", "Special schools", "?school_level=SPECIAL+EDUCATION"],
  l1lp: ["L1LP", "Junior Cycle · Level 1 Learning Programme"],
  l2lp: ["L2LP", "Junior Cycle · Level 2 Learning Programme"],
  ty: ["TY", "Transition Year", "?inspection_type=Programme+Evaluation"],
  inclusion: ["Inclusion", "Inclusive practice and special educational needs"],
  whole: ["Whole school", "Whole-school evaluations"],
  all: ["All", "All school reports"]
 };
 function report(tags, type, school, year, page, cue, url, extra = {}) {
  const topics = new Map(tags.split(" ").map(key => [key, [page, cue]]));
  for (const [keys, reading] of Object.entries(extra)) {
   for (const key of keys.split(" ")) if (key in groups) topics.set(key, reading);
  }
  return {type, school, year, page, cue, url, topics, extra};
 }
 const otherIrishCopy = "https://assets.gov.ie/static/documents/09fe3ad4/st-caimins-community-school-tullyvarraga-shannon-clare-b37313d3-2877-4d89-b6e.pdf";
 const reports = [
  report("caimins", "English", shannon, 2025, 3,
   "Help students retain vocabulary, revisit learning intentions and plan jointly for team teaching.",
   "https://assets.gov.ie/static/documents/91447I_Subject_Inspection_43195_20250228.pdf"),
  report("caimins", "Business Studies", shannon, 2023, 3,
   "Use examples of students’ work to model quality before self-assessment and classroom-based assessments.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-caimins-community-school-tullyvarraga-shannon-clare-c29046e6-85a0-4b0f-8b5.pdf"),
  report("caimins whole inclusion", "Whole-school evaluation", shannon, 2019, 4,
   "Target support at identified needs and make formative feedback more consistent across lessons.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-caimins-community-school-tullyvarraga-shannon-clare-f8195e35-9a73-4ac4-83e.pdf"),
  report("caimins", "English", shannon, 2018, 3,
   "Share teaching approaches and class plans systematically across the department.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-caimins-community-school-tullyvarraga-shannon-clare-638fab7f-bb53-422c-b82.pdf"),
  report("caimins", "Gaeilge", shannon, 2017, 10,
   "Extend collaborative learning and vary assessment across the language skills.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-caimins-community-school-8b16a988-a839-492e-897a-63cad7b6c5ea.pdf", {
    "irish": [3, "Moltaí i nGaeilge"]
   }),
  report("caimins", "Wood & Construction Studies", shannon, 2015, 2,
   "Build on strong oral feedback with written next steps. Include Construction Studies in TY.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-caimins-community-school-19b3dca0-ba55-4905-8733-7e4639d074b6.pdf", {
    "ty": [2, "Include aspects of Construction Studies in the TY programme."]
   }),
  report("caimins maths", "Mathematics", shannon, 2015, 3,
   "Teachers used prior knowledge, higher-order questions and wait time to adapt lessons.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-caimins-community-school-4d652ede-f013-4c52-aea2-abb6aa82936b.pdf", {
    "summary": [2, "Findings and recommendations"],
    "ty": [4, "Inspectors commended the mixed-ability approach to first-year and TY Mathematics."]
   }),
  report("caimins whole", "Whole-school evaluation", shannon, 2012, 3,
   "Set measurable targets from baseline evidence and check whether the strategies work.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-caimins-community-school-11e0e0bd-ca13-46ea-9a1c-f2fdddb10688.pdf"),
  report("caimins", "English", shannon, 2011, 2,
   "Extend active learning, team teaching and opportunities for personal reading.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-caimins-community-school-15aa8be8-75b8-4618-9b27-76811624bc65.pdf"),
  report("caimins", "Home Economics", shannon, 2008, "_Toc214100726",
   "Differentiate practical work in mixed-ability classes. The Department index labels this file as Wood and Construction Studies.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-caimins-community-school-shannon-clare.htm"),
  report("caimins", "Guidance", shannon, 2008, "_Toc214099817",
   "Coordinate Guidance with SPHE and involve students, families and community representatives in planning.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-caimins-community-school-shannon-clare-56190f45-117c-4bea-9783-59ca371ac2e.htm"),
  report("caimins inclusion", "Special educational needs", shannon, 2010, 8,
   "Inspectors commended retesting and recommended tracking the impact of support and extending team teaching.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-caimins-secondary-school-shannon-clare.pdf", {
    "maths lca": [3, "Team teaching supported LCA students in Mathematics, Gaeilge and Vocational Preparation."],
    "support": [3, "Team teaching in LCA Maths"],
    "voice": [6, "Student views on team teaching"]
   }),
  report("caimins science", "Science", shannon, 2007, "_Toc184549281",
   "Recognise the skills students demonstrate while carrying out practical work when awarding marks.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-caimins-community-school-tullyvarraga-shannon-clare.htm"),
  report("maths", "Mathematics", "St Joseph’s CBS, Fairview", 2025, 3,
   "Develop conceptual understanding and give students time to reason independently.",
   "https://stjosephsfairview.ie/wp-content/uploads/2026/01/Subject-inspection-Maths-Jan-2025.pdf", {
    "lca": [3, "Students studied a practical problem through theory. Inspectors recommended hands-on work in LCA Mathematical Applications."]
   }),
  report("maths ty", "Mathematics", "Holy Child Killiney", 2025, 3,
   "Review level grouping in TY and give students formative feedback they can act on.",
   "https://static1.squarespace.com/static/67e4295df2743e68706deb15/t/68da860c7d549e32f97bdac4/1759151628863/yp95-holychildkillineymilitaryroadkillineydublin.pdf"),
  report("maths", "Mathematics", "Stratford College, Dublin", 2024, 3,
   "Identify gaps in understanding and check progress as students work.",
   "https://www.stratfordcollege.ie/content/gallery/DES-Inspection-Report-Maths-December-2024.pdf?v=1764936254"),
  report("maths", "Mathematics", "Scoil Chonglais, Baltinglass", 2024, 3,
   "Develop mathematical language and improve the presentation of written work.",
   "https://assets.gov.ie/static/documents/09fe3ad4/scoil-chonglais-baltinglass-co-wicklow-wicklow-7b3e2c72-4ffc-4e60-8585-20a1cf.pdf"),
  report("maths", "Mathematics", "St Tiernan’s Community School, Balally", 2025, 3,
   "Use targeted questions at different levels to hear students explain their thinking.",
   "https://www.sttiernans.ie/wp-content/uploads/2025/12/91343T_Subject-Inspection_44916_20250919-final-report-Mathematics.pdf", {
    "l2lp": [5, "The school offered L2LP to eligible students. See the discussion of targeted interventions in Mathematics."]
   }),
  report("maths ty", "Mathematics", "Loreto Secondary School, Wexford", 2025, 3,
   "Review grouping within higher level and give TY students more scope to lead investigations.",
   "https://loretowexford.com/wp-content/uploads/2025/04/Maths.pdf"),
  report("maths", "Mathematics", "Presentation College, Bray", 2024, 3,
   "Structure pair and group work so that students discuss strategies and learn from each other.",
   "https://presbray.ie/wp-content/uploads/2025/01/MATHS-SUBJECT-INSPECTION-2024.pdf"),
  report("maths", "Mathematics", "Ardgillan Community College, Balbriggan", 2023, 3,
   "Allow time to explore the mathematics. Prepare examples of notes so copying does not slow the lesson.",
   "https://www.ardgillancc.ie/custom/public/files/ardgillan-college-maths-inspection-report.pdf", {
    "l2lp": [5, "Students used L2LP mathematics in cookery and shopping, connecting learning across subjects."]
   }),
  report("maths", "Mathematics", "Portumna Community School", 2022, 3,
   "Plan active participation and give written feedback on how to improve.",
   "https://portumnacs.ie/wp-content/uploads/2023/11/Maths-inspection-report-2023.pdf"),
  report("maths ty", "Mathematics", "De La Salle College, Macroom", 2018, 3,
   "Redesign the TY scheme of work around the purpose of the programme.",
   "https://assets.gov.ie/static/documents/09fe3ad4/de-la-salle-college-macroom-co-cork-cork-23342444-5350-4761-9412-428d1ffca46e.pdf"),
  report("maths", "Mathematics", "Coláiste Pobail Bheanntraí, Bantry", 2016, 2,
   "Provide continuity in team teaching and make schemes of work easier to use.",
   "https://colaistepobailbheanntrai.ie/wp-content/uploads/2021/12/Maths-Inspection-Report-April-2016.pdf"),
  report("maths", "Mathematics", "Stratford College, Dublin", 2012, 2,
   "Use more challenging questions and involve students in assessing their learning.",
   "https://www.stratfordcollege.ie/content/files/DES-Reports/DESInspectionReportMathsSept2012_61020A.pdf?v=1657723522"),
  report("maths lca", "Follow-through", "Killinarden Community School, Tallaght", 2026, 3,
   "Inspectors found progress on the 2023 recommendations. Teachers explained the intended learning and most lessons included a review.",
   "https://assets.gov.ie/static/documents/7a7e54af/91337B_Follow_Through_46150_20260126.pdf"),
  report("maths lca", "Maths & Mathematical Applications", "Moyne Community School, Longford", 2025, 6,
   "LCA students applied mathematics through surveys and investigations with local businesses.",
   "https://assets.gov.ie/static/documents/91436D_Subject_Inspection_42904_20250207.pdf", {
    "ty": [6, "Students worked on projects in financial maths, number systems, statistics and algebra, with teachers rotating between modules."]
   }),
  report("maths lca", "Maths & Mathematical Applications", "Edmund Rice College, Dublin", 2025, 6,
   "Visits to supermarkets, banks and a credit union brought LCA mathematics into everyday settings.",
   "https://assets.gov.ie/static/documents/68306H_Subject_Inspection_42902_20250207.pdf", {
    "ty": [6, "Students valued the range of research projects and the chance to collaborate in TY Mathematics."]
   }),
  report("maths lca", "Maths & Mathematical Applications", "Adamstown Community College, Lucan", 2024, 5,
   "Parallel teaching supported fifth- and sixth-year Mathematical Applications students learning together.",
   "https://assets.gov.ie/static/documents/09fe3ad4/adamstown-community-college-station-rd-adamstown-dublin-043e3255-a8ce-4708-aa.pdf", {
    "l2lp": [5, "Mathematics teachers planned for Level 2 learners and the SEN team helped organise their portfolios."],
    "ty": [6, "Balance student requests for exam-related topics with opportunities to explore and build confidence."]
   }),
  report("maths lca", "Maths & Mathematical Applications", "Ériu Community College, Dublin", 2024, 3,
   "Agree how teachers will give regular written feedback so students know what to work on next.",
   "https://assets.gov.ie/static/documents/09fe3ad4/eriu-community-college-barnwell-road-hansfield-dublin-d4299d58-35c2-49dd-b109.pdf"),
  report("maths lca", "Mathematics", "Avondale Community College, Rathdrum", 2024, 3,
   "Differentiate across class groups and review streaming. The evaluation covers Mathematical Applications on p. 2.",
   "https://assets.gov.ie/static/documents/09fe3ad4/avondale-community-college-rathdrum-co-wicklow-wicklow-3b357eb1-8137-4aa6-82a.pdf", {
    "l2lp": [5, "Teachers used a shared document across subjects to organise and monitor evidence for L2LP portfolios."]
   }),
  report("maths lca", "Maths & Mathematical Applications", "Loreto College, Crumlin", 2023, 4,
   "LCA students used their own devices to research product costs.",
   "https://assets.gov.ie/static/documents/09fe3ad4/loreto-college-crumlin-road-dublin-12-dublin-96def054-6bb9-4650-8276-1c0fe077.pdf", {
    "ty": [5, "Build a broader range of practical and contextual mathematics activities into TY."]
   }),
  report("maths lca", "Maths & Mathematical Applications", "Killinarden Community School, Tallaght", 2023, 3,
   "Link learning intentions to a final discussion in which students describe what they learned. See the 2026 follow-through.",
   "https://assets.gov.ie/static/documents/09fe3ad4/killinarden-community-school-killinarden-tallaght-dublin-5ab557b8-b4fa-4791-9.pdf"),
  report("maths lca", "Maths & Mathematical Applications", "Coláiste Clavin, Longwood", 2023, 5,
   "Students described the value of financial maths. The LCA route emphasised practical and vocational learning.",
   "https://assets.gov.ie/static/documents/09fe3ad4/colaiste-clavin-enfield-road-longwood-meath-f0735364-e49d-4a93-af88-19166d0cd.pdf"),
  report("maths lca", "Maths & Mathematical Applications", "Mount Seskin Community College, Tallaght", 2023, 5,
   "LCA plans specified aims, outcomes and differentiation. The published file retains a draft heading.",
   "https://assets.gov.ie/static/documents/09fe3ad4/mount-seskin-community-college-jobstown-tallaght-dublin-603c4dd9-6de0-4ab8-89.pdf"),
  report("maths lca", "Maths & Mathematical Applications", "St Kevin’s Community College, Clondalkin", 2022, 6,
   "Organise Mathematical Applications around themes that connect topics across the course.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-kevins-community-college-fonthill-road-clondalkin-dublin-aa9e5d92-80dc-460.pdf", {
    "ty": [6, "Develop a modular approach to TY Mathematics."]
   }),
  report("maths", "Mathematics", "Athy Community College", 2023, 3,
   "Align units with the specification and build Junior Cycle key skills into collaborative planning.",
   "https://assets.gov.ie/static/documents/09fe3ad4/athy-community-college-tomard-athy-kildare-9bb21ca0-6956-4134-983a-e600477989.pdf"),
  report("maths", "Mathematics", "Castlerea Community School", 2017, 3,
   "Match resources, teaching methods and assessment to groups of learning outcomes.",
   "https://assets.gov.ie/static/documents/09fe3ad4/castlerea-community-school-castlerea-co-roscommon-roscommon-5197592e-dfcb-4fa.pdf"),
  report("maths lca", "Mathematics", "St Clement’s College, Limerick", 2019, 5,
   "Fifth and sixth year shared a Mathematical Applications class taught in modules.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-clements-college-laurel-hill-avenue-south-circular-road-limerick-f2a5717f-.pdf"),
  report("maths lca", "Mathematics", "Abbey Vocational School, Donegal Town", 2017, 4,
   "The observed LCA lesson relied heavily on paper exercises. Inspectors recommended more active work.",
   "https://assets.gov.ie/static/documents/09fe3ad4/abbey-vocational-school-the-glebe-donegal-town-donegal-0bfe7805-ed4f-4ad1-bfc.pdf"),
  report("maths lca", "Mathematics", "Hartstown Community School, Clonsilla", 2010, 2,
   "The timetable provided three weekly Mathematical Applications periods in first-year LCA and four in second year.",
   "https://assets.gov.ie/static/documents/09fe3ad4/hartstown-community-school-clonsilla-dublin-15-dublin-5ef5b124-4a19-4199-9224.pdf"),
  report("maths lca", "Mathematics", "St Oliver’s Community College, Drogheda", 2009, 2,
   "Both LCA year groups had four class periods each week for Mathematical Applications.",
   "https://socc.ie/wp-content/uploads/2021/09/Maths-Inspection-2009.pdf"),
  report("lca", "LCA programme evaluation", "St Oliver Post Primary, Oldcastle", 2024, 4,
   "Build numeracy into everyday lessons and agree a consistent approach across modules.",
   "https://stoliverpps.ie/wp-content/uploads/2026/01/2024-Programme-Evaluation-in-LCA.pdf"),
  report("lca", "LCA programme evaluation", "Corran College, Ballymote", 2017, 3,
   "Set shared numeracy targets and agree how to assess progress across LCA modules.",
   "https://corrancollege.ie/wp-content/uploads/2020/06/72300R_ProgEval_6319_20171018.pdf"),
  report("science", "Science & Physics", "Ballinrobe Community School", 2026, 3,
   "Make more time for practical investigation, inquiry and testing hypotheses by reducing time spent copying notes.",
   "https://assets.gov.ie/static/documents/213e7d54/91462E_Subject_Inspection_47971_20261016.pdf"),
  report("science", "Science & Biology", "St Oliver’s Community College, Drogheda", 2025, 3,
   "Consolidate learning and share effective approaches to differentiation across the department.",
   "https://socc.ie/wp-content/uploads/2025/09/71761C_Subject_Inspection_Science-Biology.pdf"),
  report("science", "Science & Agricultural Science", "Our Lady’s School, Terenure", 2024, 3,
   "Connect concrete experiences with explicit teaching of scientific vocabulary.",
   "https://olschool.ie/wp-content/uploads/2025/01/Final-60860Q_Subject-Inspection_41577_20241120-1-1.pdf"),
  report("science", "Science", "Coláiste Treasa, Kanturk", 2024, 11,
   "Plan extension activities or vary the difficulty of tasks to challenge students who are ready to move on.",
   "https://colaistetreasa.com/wp-content/uploads/2024/07/Subject-Inspection-Science-Report-2024pdf.pdf"),
  report("science", "Science", "Cnoc Mhuire, Granard", 2023, 3,
   "Give students a more active role in investigations and assess learning as it happens.",
   "https://cnocmhuiregranard.ie/wp-content/uploads/2024/12/63730S_Subject-Inspection_Science.pdf"),
  report("science", "Science", "Our Lady’s Secondary School, Castleblayney", 2023, 3,
   "Ask students to act on feedback and set targets for their next piece of work.",
   "https://www.olss.ie/_files/ugd/024943_921c9564ef1044dd9783de8198db1ff5.pdf"),
  report("science", "Science", "St Ailbe’s School, Tipperary Town", 2023, 3,
   "Explain what students should learn and why before starting the activity.",
   "https://www.stailbes.ie/wp-content/uploads/sites/10/2023/03/72480W_Subject-Inspection_33631_20230119.pdf"),
  report("science", "Science & Agricultural Science", "Christian Brothers College, Monkstown", 2022, 3,
   "Sequence practical work so students build research skills and take on more open-ended investigations.",
   "https://cbcmonkstown.ie/wp-content/uploads/2026/11/Science-Agric.-Science-Inspection-Report.pdf"),
  report("science", "Science", "Tarbert Comprehensive School", 2022, 3,
   "Discuss the purpose of each scientific investigation so students understand the intended learning.",
   "https://www.tarbertcomprehensive.ie/wp-content/uploads/2023/02/FINAL-Report-81006S_Subject-Inspection.pdf", {
    "l2lp": [4, "Students following L2LP could take a short course in forensic science."],
    "ty": [4, "Students sampled each senior cycle science subject before making their choices."]
   }),
  report("science", "Science & Biology", "Meán Scoil Muire, Longford", 2019, 3,
   "Use evidence gathered over time to set improvement targets for specific groups.",
   "https://scoilmhuirelongford.ie/wp-content/uploads/2025/09/Subject_Inspection__science.pdf"),
  report("science", "Science & Chemistry", "Coláiste Choilm, Swords", 2018, 3,
   "Give students more active roles and specify teaching and assessment strategies in the programme of work.",
   "https://colaistechoilmswords.ie/wp-content/uploads/2018/04/Science-Inspection.pdf"),
  report("science", "Science & Physics", "Stratford College, Dublin", 2009, 6,
   "Positive classroom relationships supported learning. Inspectors recommended a longer-term plan for the sciences.",
   "https://www.stratfordcollege.ie/content/files/DES-Reports/DESInspectionReportSciencePhysicsSept2009_61020A.pdf?v=1657723521"),
  report("special whole l1lp", "Whole-school evaluation", "St Gabriel’s Special School, Cork", 2026, 6,
   "Teachers drew on Junior Cycle Level 1 in planning. Check that each learner in a mixed-age class has an age-appropriate programme.",
   "https://assets.gov.ie/static/documents/0ee49bb0/20074R_WSEMLLP_47093_20260609.pdf"),
  report("special l1lp", "Language & communication", "St Nicholas Special School, Ballina", 2026, 4,
   "Junior Cycle short courses helped Level 1 learners demonstrate progress in functional literacy.",
   "https://assets.gov.ie/static/documents/10f5d133/19773N_CEM_44631_20260515.pdf"),
  report("special l2lp", "Language & communication", "Scoil Bernadette, Cork", 2026, 3,
   "The school offered Junior and Senior Cycle Level 2. Inspectors recommended a shared approach to subject vocabulary and assistive technology.",
   "https://assets.gov.ie/static/documents/adcdad80/18458A_CEM_46502_20260331.pdf"),
  report("special", "Language & communication", "School of the Holy Spirit, Kilkenny", 2026, 3,
   "Allow time for learners to process a question, organise their thoughts and answer independently.",
   "https://assets.gov.ie/static/documents/acc2eedb/19523N_CEM_47705_20260922.pdf", {
    "l2lp": [5, "In a school offering Junior Cycle Levels 2 and 3, learners used digital and paper portfolios to show their progress."]
   }),
  report("special inclusion", "Follow-through", "Offaly School of Special Education, Tullamore", 2026, 4,
   "Set measurable targets in Student Support Files and use each review to decide the next teaching step.",
   "https://assets.gov.ie/static/documents/ca40727f/20099K_Follow_Through_48165_20260910.pdf"),
  report("special", "Follow-through", "St Patrick’s Special School, Enniscorthy", 2026, 3,
   "Shared planning templates and monthly records helped staff document work across primary and post-primary programmes.",
   "https://assets.gov.ie/static/documents/c1b4264e/19240B_Follow_Through_48382_20261011.pdf"),
  report("special whole", "Whole-school evaluation", "St Declan’s Special School, Dublin", 2026, 4,
   "Plan how to implement the redeveloped primary curriculum and agree how staff will maintain support files.",
   "https://assets.gov.ie/static/documents/99a45ea9/18569J_WSEMLLP_47530_20261005.pdf"),
  report("special l1lp", "SPHE", "St Raphael’s Special School, Celbridge", 2026, 3,
   "The school provided Junior Cycle Level 1. Inspectors recommended explicit SPHE teaching and individual targets informed by support files.",
   "https://www.straphaelsschool.ie/wp-content/uploads/2026/11/18988G_CEM_46452_20260424-1.pdf"),
  report("special l1lp l2lp", "Language & communication", "St Joseph’s Special School, Waterford", 2025, 5,
   "In a school offering both levels, open questions and thinking time helped learners give fuller responses.",
   "https://www.stjosephsspecialschool.ie/media/download_gallery/Curriculum%20Evaluation%20report.pdf"),
  report("special", "Language & communication", "Our Lady of Fatima Special School, Wexford", 2024, 3,
   "Use assessment evidence to set more precise targets in individual Student Support Files.",
   "https://ladyoffatimaschool.ie/wp-content/uploads/2024/11/19266T_CEM_41593_20241004-PUBLISHED.pdf", {
    "l1lp l2lp": [5, "Whole-school planning linked language and communication across Junior Cycle Levels 1, 2 and 3."]
   }),
  report("special whole", "Whole-school evaluation", "St Francis Special School, Portlaoise", 2023, 4,
   "Agree how the school will develop functional communication for each learner.",
   "https://stfrancisschoolportlaoise.ie/wp-content/uploads/2023/10/Whole-School-Inspection-Report-2023.pdf", {
    "l1lp l2lp": [5, "In the strongest lessons, teachers combined knowledge of L1LP and L2LP with carefully chosen active learning."]
   }),
  report("special whole", "Whole-school evaluation", "Jonah Special School, Slieverue", 2016, 2,
   "Create opportunities for pair and group work in different settings throughout the day.",
   "https://www.jonahschool.ie/wp-content/uploads/2021/04/report1_20380B.pdf", {
    "l2lp": [3, "Junior Cycle Level 2 helped pupils take part in activities linked to their interests and needs."]
   }),
  report("special whole", "Whole-school evaluation", "School of the Divine Child, Cork", 2016, 3,
   "Track progress with different assessment tools and record measurable targets and success criteria.",
   "https://storage.googleapis.com/siteassetsswd/959/docletter/20250530104245_71_Whole-School-Evalaution-February-20175.pdf"),
  report("special whole", "Whole-school evaluation", "Saplings Special School, Rathfarnham", 2015, 2,
   "Broaden the range of activities in which pupils can participate purposefully.",
   "https://assets.gov.ie/static/documents/09fe3ad4/saplings-special-school-for-students-with-autism-and-complex-needs.pdf", {
    "l2lp": [3, "Planning for Junior Cycle Level 2 had begun. Inspectors highlighted the need for age-appropriate opportunities."]
   }),
  report("special maths whole", "Whole-school evaluation", "St Mary’s Special School, Navan", 2015, 5,
   "Concrete materials, visual supports and mathematical language helped pupils classify, match and sort.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-marys-special-school-44a212c6-d55b-48d3-abee-9b0134dad0df.pdf"),
  report("special maths whole", "Whole-school evaluation", "Mother of Fair Love School, Kilkenny", 2007, "_Toc178744091",
   "Pupils practised oral language and applied mathematics while running the school tuck shop.",
   "https://assets.gov.ie/static/documents/09fe3ad4/mother-of-fair-love-james-st-kilkenny-kilkenny.htm"),
  report("special maths whole", "Whole-school evaluation", "St John’s Special School, Dungarvan", 2007, "_Toc178745235",
   "Combine practical activity, mathematical talk and written work to develop number skills and problem solving.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-johns-special-school.htm"),
  report("special maths whole", "Whole-school evaluation", "St Rose’s Special School, Tallaght", 2006, "_Toc169600018",
   "Adapt objectives to pupils’ strengths and needs and agree how to teach mathematical language.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-roses-special-school-balrothery-tallaght-dublin-24-dublin.htm"),
  report("inclusion l1lp l2lp", "Inclusive practice", "Patrician Academy, Mallow", 2024, 6,
   "Link Priority Learning Unit outcomes to subject outcomes and design assessment tasks that capture both.",
   "https://patricianacademy.com/wp-content/uploads/2024/06/62330U-SEN-Inspection-Report-June-2024.pdf"),
  report("l2lp", "English", "Nano Nagle College, Cork", 2025, 5,
   "Build the relevant Priority Learning Unit outcomes into the English department’s schemes of work.",
   "https://nanonaglecollege.ie/wp-content/uploads/2025/12/62621I_Subject-Inspection_45210_20250929.pdf"),
  report("l2lp", "History", "St Brigid’s Secondary School, Killarney", 2023, 5,
   "Teachers mapped Priority Learning Units to History outcomes so students learned alongside their peers.",
   "https://stbrigidskillarney.ie/wp-content/uploads/2025/02/SB_History_Report_2023.pdf"),
  report("inclusion", "Inclusive practice", "Ashbourne Community School", 2024, 3,
   "Plan differentiation across subjects and draw on specialist expertise when tailoring support.",
   "https://www.ashcom.ie/_files/ugd/794840_4a1965d48a55480f816be1fa1c43e8e2.pdf", {
    "l2lp": [7, "Reduce withdrawal for L2LP where students can learn with their peers. Parents received additional reports on progress."]
   }),
  report("inclusion", "Inclusive practice", "Errigal College, Letterkenny", 2023, 3,
   "Match tasks to priority learning needs and balance teacher input with student activity in hour-long lessons.",
   "https://errigalcollege.ie/wp-content/uploads/2024/01/71200I_SENPP_35532_20231009.pdf", {
    "l2lp": [6, "Extend work on communication and numeracy so that every relevant Priority Learning Unit is part of Junior Cycle lessons."]
   }),
  report("inclusion", "Focused SEN evaluation", "Coláiste Muire, Ennis", 2026, 5,
   "Record strengths and interests and use assessment data to review time-limited literacy interventions.",
   "https://assets.gov.ie/static/documents/ff3fd1aa/61930Q_FocusedSENPP_46416_20260528.pdf"),
  report("whole", "Whole-school evaluation", "Ballymakenny College, Drogheda", 2025, 4,
   "Match the challenge to learners and agree priorities for school improvement.",
   "https://assets.gov.ie/static/documents/91573N_WSEMLLPP_42828_20250204.pdf"),
  report("ty maths", "TY programme evaluation", "Moate Community School", 2026, 3,
   "Use the TY portfolio across modules. Build mathematical competencies through inclusive work distinct from Leaving Certificate Maths.",
   "https://assets.gov.ie/static/documents/b4bc3f53/91501L_ProgEval_46412_20260422.pdf"),
  report("ty", "TY programme evaluation", "St Michael’s College, Listowel", 2026, 3,
   "Simplify assessment and explain to students how their work will be assessed.",
   "https://assets.gov.ie/static/documents/9905d9bf/61370E_ProgEval_46133_20260520.pdf"),
  report("ty", "TY programme evaluation", "Moyle Park College, Clondalkin", 2026, 3,
   "Give written feedback on digital work and in copybooks so students can identify a next step.",
   "https://assets.gov.ie/static/documents/fd9afae4/60121B_ProgEval_46413_20260429.pdf"),
  report("ty", "TY programme evaluation", "Rosemont School, Sandyford", 2026, 3,
   "Allow time for sustained tasks, structured group work and students sharing what they learned.",
   "https://assets.gov.ie/static/documents/7e648d32/60930L_ProgEval_47129_20260528.pdf"),
  report("ty", "TY programme evaluation", "St Aloysius School, Cork", 2025, 3,
   "Give students thinking time after questions and revisit the intended learning after activities.",
   "https://static1.squarespace.com/static/66ba0cbb17abb571b2da746b/t/68f3cd46adddf35d9e768460/1760808262693/62630J_ProgEval_44072_20250414.pdf"),
  report("ty", "TY programme evaluation", "Ashbourne Community School", 2025, 3,
   "Build confidence in speaking another language and put lesson content in context.",
   "https://www.ashcom.ie/_files/ugd/794840_f7e8e2e399ee460490763c0640620175.pdf"),
  report("ty", "TY programme evaluation", "Newpark Comprehensive School, Blackrock", 2024, 3,
   "Make instructions for collaborative tasks clear and plan for students who need more support or challenge.",
   "https://www.newparkschool.ie/wp-content/uploads/2025/02/Transition-Year-Programme-Evaluation-February-2025.pdf"),
  report("ty", "TY programme evaluation", "Stratford College, Dublin", 2016, 3,
   "Structure group tasks so every student contributes to the intended learning.",
   "https://www.stratfordcollege.ie/content/files/DES-Reports/DES-Programme-Evaluation-Transition-Year-Nov2016.pdf?v=1657723521"),
  report("ty", "TY programme evaluation", "St Aidan’s Community College, Cork", 2014, 2,
   "Agree how different forms of assessment will contribute to TY certification.",
   "https://static1.squarespace.com/static/60d3550cce3b4053fe33fa54/t/60dc632548fd727d3ecf89bc/1625056037516/Transition%2BYear%2BReport.pdf"),
  report("ty", "TY programme evaluation", "Coláiste Eoin, Hacketstown", 2008, "_Toc216842624",
   "Give digital tools a clear purpose in lessons and develop staff expertise in writing the TY programme.",
   "https://assets.gov.ie/static/documents/09fe3ad4/colaiste-eoin-hacketstown-carlow-feecedb1-7d6d-4ad4-8bb4-1240ab771184.htm"),
  report("ty", "TY programme evaluation", "St Kilian’s Community School, Bray", 2008, "_Toc216851006",
   "Review admission arrangements and monitor attendance throughout TY.",
   "https://assets.gov.ie/static/documents/09fe3ad4/st-kilians-community-school-bray-wicklow-b36305e7-de89-4178-af39-e6749b54d305.htm"),
  report("ty", "TY programme evaluation", "Sandford Park School, Ranelagh", 2008, "_Toc210104343",
   "Review subject contributions to TY and organise shared resources for teachers.",
   "https://assets.gov.ie/static/documents/09fe3ad4/sandford-park-school-sandford-road-ranelagh-dublin-6-dublin-209db558-0ead-437.htm"),
  report("ty", "TY programme evaluation", "Mount St Michael, Claremorris", 2008, "_Toc209437381",
   "Make time for learning support staff and TY teachers to plan together.",
   "https://assets.gov.ie/static/documents/09fe3ad4/mount-st-michael-sec-school-claremorris-mayo.htm"),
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
 function quickFindings(key, recommendations = false) {
  const topic = ["science", "special", "maths"].includes(key) ? key : "all";
  const a = element("a", "inspection-link", (recommendations ? "Recommendations" : "Findings") + " · " + (topic === "all" ? "40 reports" : groups[topic][0]));
  a.href = "./inspection-findings.html#" + topic + (recommendations ? "/recommendations" : "");
  return a;
 }
 function addShortcuts(modes, question) {
  if (question?.inspectionPages) {
   const id = question.id || "";
   const key = id.startsWith("sen-") ? "special" : id.startsWith("maths-") ? "maths" : id.startsWith("science-") ? "science" : "all";
   modes.append(quickFindings(key, id.endsWith("-recommendations")));
  }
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
  directory.href = "https://www.gov.ie/en/school-reports/";
  directory.target = "_blank";
  directory.rel = "noopener";
  directory.textContent = "Find a school report";
  head.append(title,quickFindings("all"),directory);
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
  panel.append(documents, buildReports());
 }
 function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
 }
 function external(url, label) {
  const a = element("a", "", label);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  return a;
 }
 function readingLink(item, page, label) {
  if (typeof page === "string") return external(item.url + "#" + page, label + " · HTML");
  return link({title:item.school + " · " + item.type, label, page, href:item.url + "#page=" + page});
 }
 function rowFor(item, group, reading) {
  const {type, school, year, extra} = item;
  const [page, cue] = reading;
  const row = element("div");
  row.dataset.reportTitle = type + " · " + school + " · " + year;
  const isSchool = group === "caimins";
  const tag = element("strong", "", isSchool ? String(year) : type);
  const links = element("div", "report-links");
  const main = readingLink(item, page, isSchool ? type : school + " · " + year);
  links.append(main);
  for (const key of ["summary", "irish", "support", "voice"]) {
   if (extra[key] && extra[key][0] !== page) links.append(readingLink(item, ...extra[key]));
  }
  row.append(tag, links, element("span", "", cue));
  return row;
 }
 const normalise = value => value.normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase();
 const byDate = [...reports].sort((a,b) => b.year - a.year);
 function searchReading(item, group, words) {
  const primary = item.topics.get(group) || [item.page, item.cue];
  if (!words.length) return primary;
  const context = [item.school, item.type, item.year, item.school === shannon ? "91447I" : "", ...[...item.topics.keys()].map(k => groups[k].slice(0,2).join(" "))].join(" ");
  // All reports can match a topic-specific passage and link straight to that page.
  const choices = group === "all" ? [primary, ...item.topics.values()] : [primary];
  return choices.find(([,cue]) => {
   const text = normalise(context + " " + cue);
   return words.every(word => text.includes(word));
  });
 }
 let focusReports;
 function openReports(key) { focusReports?.(key); }
 function buildReports() {
  const section = element("section", "school-reading");
  const bar = element("div", "inspection-head");
  const title = element("h2", "", "Findings and recommendations in schools");
  title.tabIndex = -1;
  title.id = "school-reports-title";
  section.setAttribute("aria-labelledby", title.id);
  const search = element("input");
  search.type = "search";
  search.placeholder = "School, year or topic";
  search.setAttribute("aria-label", "Search within the selected reports");
  const filters = element("nav", "report-filters");
  filters.setAttribute("aria-label", "Inspection report collections");
  const caption = element("div", "report-caption");
  const quick = element("span");
  const status = element("span");
  status.setAttribute("role", "status");
  const source = external(register, "Department records ↗");
  const note = element("div", "report-note");
  const list = element("div", "inspection-reports");
  const empty = element("p", "report-empty");
  const reset = element("button", "domain", "Clear search");
  reset.type = "button";
  empty.append("No matching reports. ", reset);
  const collections = new Map();
  let selected = "caimins";
  function display() {
   const words = normalise(search.value).trim().split(/\s+/).filter(Boolean);
   const rows = [];
   for (const item of collections.get(selected)) {
    const reading = searchReading(item, selected, words);
    if (reading) rows.push(rowFor(item, selected, reading));
   }
   status.textContent = groups[selected][1] + " · " + rows.length + (rows.length === 1 ? " report" : " reports");
   list.replaceChildren(...rows);
   list.hidden = !rows.length;
   empty.hidden = !!rows.length;
  }
  function select(key) {
   selected = collections.has(key) ? key : "caimins";
   search.value = "";
   for (const a of filters.children) {
    if (a.dataset.collection === selected) a.setAttribute("aria-current","true");
    else a.removeAttribute("aria-current");
   }
   quick.replaceChildren(quickFindings(selected));
   const query = groups[selected][2];
   source.href = register + (query || "");
   source.textContent = query ? "Department records ↗" : "Search gov.ie ↗";
   list.classList.toggle("shannon-reports", selected === "caimins");
   note.replaceChildren();
   if (selected === "caimins") {
    note.append("The Department lists 14 records. Its ", external(otherIrishCopy + "#page=10", "second Gaeilge entry"),
     " repeats the same report. The SEN report dates the inspection to 23 November 2010. The register files it under 2008.");
   } else if (selected === "lca") {
    note.textContent = "Includes LCA teaching, joint subject inspections, follow-through and programme evaluations covering numeracy. Some recommendations apply to the whole mathematics department.";
   } else if (selected === "l1lp" || selected === "l2lp") {
    note.textContent = "These pages show where schools provide the programme and how teachers plan, teach or assess it. The first column identifies the scope of each inspection.";
   } else if (selected === "ty") {
    note.textContent = "Programme evaluations and subject inspections with specific findings on Transition Year.";
   } else if (selected === "all") {
    note.textContent = "Each report appears once. Select a collection for the page most relevant to that topic.";
   }
   display();
  }
  for (const [key,[label]] of Object.entries(groups)) {
   const items = key === "all" ? byDate : byDate.filter(item => item.topics.has(key));
   collections.set(key,items);
   const a = element("a", "domain", label);
   a.append(element("span", "", " " + items.length));
   a.href = "#/inspection/reports/" + key;
   a.dataset.collection = key;
   a.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    select(key);
    history.replaceState(history.state, "", a.hash);
   });
   filters.append(a);
  }
  search.addEventListener("input", display);
  reset.addEventListener("click", () => {search.value = ""; display(); search.focus();});
  bar.append(title, search);
  caption.append(status, quick, source);
  section.append(bar, filters, caption, note, list, empty);
  select(selected);
  focusReports = key => {
   select(key);
   title.focus({preventScroll:true});
   section.scrollIntoView({block:"start"});
  };
  return section;
 }
 function show(topic) {
  panel.hidden = topic !== "inspection";
  if (!panel.hidden && !panel.childElementCount) render();
 }
 function pageLink([school, year, page]) {
  const match = reports.find(item => item.school === school && item.year === year);
  if (!match) return null;
  const link = document.createElement("a");
  link.href = match.url + "#page=" + page;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = school + " · " + year + " · p. " + page;
  link.style.cssText = "display:block;font-size:.83em;margin-top:.18rem";
  return link;
 }
 return {forQuestion, addShortcuts, show, openReports, pageLink};
})();
