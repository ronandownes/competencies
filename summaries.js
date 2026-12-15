// Each point gives the PDF page (0 if unpaged), heading, key point and explanation.
const readingSummaries = {
  "killaloe-group-work": {
    lead: "Every English lesson observed in Killaloe offered pair or group work. The inspector’s account of those six lessons shows how much the quality of the task mattered.",
    points: [
      [3, "What was observed?", "The inspector visited six lessons in January 2026, examined students’ work and spoke with students.", "Teaching and learning were good overall. Students had opportunities to express their views in every lesson."],
      [4, "Where did group work fall short?", "Much of the time, students had a chance to talk or a routine task to finish.", "Behaviour and engagement were exemplary. The question for the teacher is how much thinking the task requires of each student."],
      [4, "What did the strongest examples have in common?", "Teachers made the purpose clear, supported students as they began and increased the challenge as they progressed.", "The inspector also drew attention to the time and space students need to explore an idea together."]
    ],
    example: "In Science, I might give a group two conclusions drawn from the same results. I’d ask them to decide which claim the data support, identify the decisive reading and explain what remains uncertain. I’d then give each student a fresh set of results to interpret."
  },
  "ncca-working-together": {
    lead: "The NCCA toolkit helps teachers plan a task that students need one another to solve and that each student can explain afterwards.",
    points: [
      [6, "Teach students how to listen", "Ask a student to put a classmate’s reasoning into their own words before offering a different view.", "The other student can clarify the idea. This gives both students a chance to identify exactly where they agree or differ."],
      [12, "Give the group a shared problem", "Choose a task with an accessible starting point and a question that stretches the group.", "Rotate responsibilities and let students know that anyone may be asked to explain how the group reached its conclusion."],
      [15, "Review the quality of collaboration", "The student checklist asks how well each person listened, contributed and helped others to learn.", "A useful follow-up is to ask for a specific occasion when a question or explanation helped a classmate understand."]
    ],
    example: "In Maths, I might ask whether dividing 12 by a positive number always gives an answer smaller than 12. One student proposes a rule and the other tests it. They swap roles and compare arguments with a second pair. I’d then ask each student to show on a number line why dividing 12 by one half gives 24."
  },
  "webb-helping": {
    lead: "In six US seventh-grade maths classes, researchers recorded group discussions and tested students individually several weeks later. One of the strongest clues to later success was what a student who had been struggling did immediately after a classmate explained an idea.",
    points: [
      [8, "Explain the decision", "A useful explanation addresses the precise point of difficulty.", "In a problem about a 30-minute phone call, a classmate can supply the number 29. A fuller explanation accounts for the first minute, which carries a separate charge, and the 29 minutes that remain."],
      [9, "Watch what happens next", "Students who reworked or explained a problem after receiving help were more likely to solve a similar problem later.", "Table 2 distinguishes several responses. A student might acknowledge the explanation, copy a calculation, finish a step or reconstruct the argument independently. Each gives the teacher different evidence."],
      [16, "Allow time to reason", "The way a teacher sets and assesses a task can encourage students to take over one another’s work.", "In these classes, marks for a complete and correct group submission encouraged some students to dictate answers. The authors suggest fewer problems, time to discuss them and close attention to the explanations students exchange."]
    ],
    example: "I’d adapt the problem to a car park charging €3 for the first hour and €2 for each further hour. For a four-hour stay, I’d ask the group to explain the difference between €3 + 4 × €2 and €3 + 3 × €2. Then I’d ask each student to work out the cost of a six-hour stay and explain the multiplier they used."
  },
  "oide-questioning": {
    lead: "Oide’s Junior Cycle workshop asks teachers to examine who answers their questions and how those answers influence the lesson. A useful test is whether a student can offer a tentative explanation, hear a challenge and revise it.",
    points: [
      [5, "Who gets heard?", "Check whose responses inform your judgement of the class.", "If the same few volunteers answer each time, ask everyone to record a prediction before you invite explanations. You can then select two different lines of reasoning for discussion."],
      [7, "What can an error tell me?", "Give the student a chance to explain how they arrived at an answer.", "Invite the class to test the idea against an example. Return to the student afterwards so they can explain what they would keep or change."],
      [12, "What would students ask?", "Ask students to devise questions about a topic and put them in order of difficulty.", "Listen to their reasons for the order. The discussion can reveal which ideas they find straightforward and where they see a difficulty."]
    ],
    example: "I might ask everyone to solve x² = 16. If some students give 4 alone, I would ask them to test −4. I would then put √16 and x² = 16 side by side and ask why one has a single value and the other has two solutions. I would check the distinction individually with 25."
  },
  "rowe-wait-time": {
    lead: "Mary Budd Rowe studied the pace of discussion in primary science. Teachers typically gave children about a second to start answering and spoke again within a second of a reply. The second pause matters because a student may still be forming an explanation.",
    points: [
      [8, "When is an answer finished?", "Students often pause in the middle of an explanation.", "Rowe found gaps of several seconds between parts of the same thought. A teacher who steps in at the first silence may miss the reasoning that follows."],
      [10, "What changed in the discussion?", "With longer pauses, students more often connected evidence to a conclusion.", "They also posed more questions and suggested further experiments. In a science lesson, listen for a student moving from an observation to a possible explanation and a way to test it."],
      [34, "How strong is the evidence?", "In the recordings compared in Table I, the average reply grew from 8 to 27 words.", "The comparison covers 76 of 95 teachers who had achieved the longer pauses by the sixth recording. It describes a selected group during training. A longer answer alone tells us little about its accuracy."]
    ],
    example: "If a student says that a cold glass is wet because it is leaking, I would give them time to finish. I might then ask how we could distinguish a leak from water condensing on the outside. A student who proposes chilling an empty, dry glass can explain what each prediction would mean."
  },
  "rosenshine-instruction": {
    lead: "Rosenshine draws on research into memory, classroom teaching and learning support. A recurring question for the teacher is how much guidance students need at each stage of a new task.",
    points: [
      [2, "What must students already know?", "Check the knowledge the new task depends on.", "If students are still struggling to recall a basic fact, they have less attention available for the new idea. A brief review can reveal that difficulty before the demonstration begins."],
      [4, "What does the teacher model?", "Explain the reason for each decision as you work.", "A fully worked example lets students concentrate on the reasoning. In the next example, leave a step for them to supply and justify."],
      [8, "When can students work alone?", "Start with a task closely related to the one practised together.", "Circulate during the first attempts. If the same difficulty appears across the class, pause and revisit that part of the explanation."]
    ],
    example: "Before teaching gradients, I’d check that students can read both scales on a graph. I’d mark two points and explain why I read both changes in the same direction. On a second graph, I’d ask students to draw the triangle and explain the sign of the gradient before calculating it independently."
  },
  "booth-algebra": {
    lead: "What does a student learn by explaining a mistake? Booth and colleagues studied students solving equations with a computer tutor. They assessed understanding of algebraic ideas separately from the ability to solve equations.",
    points: [
      [11, "Ask for two explanations", "Students identified what had changed in a worked step and explained why it was valid or invalid.", "The tutor told students whether the step was correct. It then guided them to describe the operation and explain the reasoning behind their judgement."],
      [23, "What improved?", "In the second experiment, students who explained both correct and incorrect examples scored higher on a test of algebraic concepts than those who explained correct examples alone.", "The group averages on this measure were 72% and 53% respectively. The questions addressed the equals sign, negative signs and like terms."],
      [24, "What still needs checking?", "The researchers found no statistically significant difference in procedural fluency between the example groups.", "In class, I would check two things separately. Can the student explain why a line is wrong? Can they then solve a fresh equation independently?"]
    ],
    example: "I’d show the incorrect step from 3x + 5 = 17 to 3x = 17. I’d ask what happened to each side and how to restore equality. Once students explain why the right-hand side must become 12, I’d ask them to solve 4x − 3 = 13 and check their answer by substitution."
  },
  "gov-privacy": {
    lead: "This January 2026 policy explains how the Department of Children, Disability and Equality meets its own data protection obligations. It is a useful public-sector example. At St Caimin’s, staff follow the school’s own procedures.",
    points: [
      [6, "Purpose and lawful basis", "The Department identifies a lawful basis for each use of personal data and limits collection to what the service requires.", "Its two main grounds are a legal obligation and performance of a public task. Using information for a new purpose requires separate consideration."],
      [7, "Accuracy, retention and security", "Records must be accurate, retained for a justified period and protected against unauthorised access or loss.", "The Department considers who needs access, how it would restore records after an incident and how it can test its safeguards."],
      [8, "Accountability and individual rights", "The Department documents its processing activities and assesses proposals that may create a high risk for individuals.", "Privacy notices explain the use of personal information. A person may seek access or correction. Whether a record can be erased depends on the circumstances."]
    ],
    example: "If I design an assessment form, I can justify each field by the decision it informs. If I can check understanding anonymously, I have no reason to collect a student’s name."
  },
  "caimins-asiam-student": {
    "lead": "St Caimin’s invited students in every year to help make the school more autism-friendly. Their job was to suggest changes alongside parents and staff.",
    "points": [
      [
        1,
        "Who could take part?",
        "The invitation was open to all year groups.",
        "A student could approach their year representative or any Student Council member."
      ],
      [
        1,
        "What would they do?",
        "Student representatives would meet staff and parents.",
        "They were asked to offer their own views on how the school could improve."
      ],
      [
        1,
        "What did the project aim to change?",
        "The project looked at teaching, inclusion and understanding of autism.",
        "Students could identify what made participation difficult and help the group think through solutions."
      ]
    ],
    "example": "I’d ask a student to talk me through joining a lab group. If choosing a partner is the difficult part, we could agree pairs in advance and check how that feels."
  },
  "caimins-asiam-parent": {
    "lead": "The school invited parents to work with students and staff to review inclusion, agree targets and put changes into practice.",
    "points": [
      [
        1,
        "Working group",
        "Parents would meet online each month with management, staff and student representatives.",
        "A parent could bring a perspective on what happens before and after the school day."
      ],
      [
        1,
        "Self-evaluation",
        "An online toolkit supported reflection on inclusion across school life.",
        "The areas included teaching and learning, school culture, leadership and staff development. Schools could also share practice with one another."
      ],
      [
        1,
        "Targets",
        "The group would set and act on short, medium and long-term priorities.",
        "The leaflet describes the plan. Ask the school what students and parents found useful afterwards."
      ]
    ],
    "example": "I’d ask what a student finds most tiring about changing rooms. We could try a photo of the destination and check with the student and family whether the change helped."
  },
  "caimins-sen": {
    lead: "Start with the young person’s strengths and the particular barrier. Match the intensity of support to need and agree how to tell whether it helps.",
    points: [
      [5, "Inclusion", "Ask what makes it easier to take part, then check who actually participates.", "The policy draws on the NCSE inclusion review and the NCCA definition of exceptional ability. A young person may need both help with writing and harder mathematical work."],
      [13, "My role", "The subject teacher plans for the learner and consults the SEN team.", "Use the support plan, listen to the student and compare work across settings. Agree a manageable change that can be used consistently by several teachers."],
      [14, "Three levels", "Support for All, School Support for Some and School Support Plus for a Few describe increasing intensity.", "Page 20 gives examples of supports. Review a specific target with the student and colleagues before deciding whether to maintain, adjust or reduce help."]
    ],
    example: "A student explains a graph accurately but loses the scale when copying. Give them labelled axes, then check whether they can plot a fresh set of points independently."
  },
  "caimins-guidance": {
    lead: "Guidance is a whole-school responsibility. A subject teacher helps students understand themselves, make informed choices and find the right person for further help.",
    points: [
      [5, "Three areas", "Personal and social development, educational choices and career exploration all belong in guidance.", "A discussion about confidence in Science can lead naturally to subject choice and possible routes into employment or further education."],
      [18, "My part", "Notice changes, teach study skills, give accurate subject information and follow up on concerns.", "The plan sets out different roles for subject teachers, the guidance team and chaplain. Know whom to contact and help the student make the connection."],
      [102, "A decision", "Talk through the consequences before a student changes Maths level or drops Science.", "About half of Senior Cycle students knew how to make an appointment, compared with about 82% in Junior Cycle. The plan aimed for at least 90% by May 2026. Pages 111 and 115 distinguish the survey from the target."]
    ],
    example: "Before a student leaves Higher Level Maths, I’d look at recent work with them, identify what is causing difficulty and help them check course requirements with Guidance."
  },
  "caimins-code": {
    lead: "The Code links learning, relationships and behaviour. Teach the expected behaviour, recognise it and respond consistently when learning is interrupted.",
    points: [
      [7, "Expectations", "Make respect, punctuality, preparation and participation concrete in daily routines.", "Page 9 sets out how the journal supports homework and communication. A student returning from an activity needs a practical way to find the work they missed."],
      [12, "Recognition", "Notice the behaviour worth repeating. Use specific praise and the school’s recognition systems.", "A quiet acknowledgement can reinforce the precise action a student took. Aim to notice improvement and contribution as well as attainment."],
      [20, "Response", "Deal with routine disruption promptly, record facts and use the school’s referral process when needed.", "The subject teacher handles minor breaches. Where a journal note is warranted, the parent countersigns it. If that and an appropriate sanction have not worked, or the incident is more serious, refer to the Year Head by incident sheet or online."]
    ],
    example: "For repeated calling out, I’d restate the turn-taking routine, speak privately, apply the agreed consequence and check the student can rejoin the work."
  },
  "caimins-safeguarding": {
    lead: "Know the school’s safeguarding procedures before a concern arises. Listen calmly, report promptly and remember that a registered teacher has a personal mandated responsibility.",
    points: [
      [2, "Know the route", "Identify the Designated Liaison Person and the deputy from the current school statement.", "The board adopts the Department’s 2025 procedures. Check the named contacts in school and use the deputy when the DLP is unavailable."],
      [4, "Act promptly", "Listen without leading questions, avoid promises of secrecy and report the concern to the DLP without delay.", "Record the facts and the child’s own words securely. Where the statutory threshold is met, ensure the mandated report is made to Tusla, jointly or individually."],
      [6, "Prevent harm", "The risk assessment connects ordinary school activities to practical safeguards.", "Check arrangements for supervision, one-to-one contact and activities outside the usual classroom. If there is immediate danger, seek emergency help without delay."]
    ],
    example: "A student begins to tell me something worrying after class. I’d give them time, explain that I must share it with people who can help and follow the reporting procedure immediately."
  },
  "caimins-bi": {
    lead: "Hear the student, act discreetly and keep checking until the bullying has stopped. The local recording form is Appendix B.",
    points: [
      [9, "Reporting", "Students can approach a teacher or use the confidential online form.", "Reassure the student, protect privacy and find out what happened sensitively. The school lists the people responsible for addressing bullying, including subject teachers."],
      [10, "Action", "Record what happened, involve parents early and take the student’s views into account.", "Use Appendix B on page 17. Record the form of bullying, the dates, the people consulted and the actions agreed. Follow child protection procedures where a safeguarding concern arises."],
      [10, "Follow-up", "Re-engage with the students and parents within 20 school days of the initial engagement.", "Check sooner where needed. Establish whether the behaviour has ceased and whether support is working. Review the action if the behaviour continues."]
    ],
    example: "I’d put a review date in the school system and check privately whether the student feels safe going back to the place where it happened."
  },
  "caimins-admission": {
    lead: "St Caimin’s is a co-educational, multi-denominational Community School. Its admission policy is also a concise source for its ethos and joint patronage.",
    points: [
      [2, "Patronage", "The Bishop of Killaloe and Limerick and Clare Education and Training Board are joint patrons.", "The opening sections describe the history and character of the school. The annual admission notice provides the dates for the relevant intake."],
      [3, "Seven values", "Care, respect, community, inclusion, equality, justice and fairness shape the school’s approach to education.", "Section 4 links these values to excellence in teaching and learning. The study copy adds a cover, so this is page 2 in the original."],
      [4, "Daily practice", "Students learn to take responsibility for themselves, for others and for the environment.", "In an interview, choose an ordinary classroom decision that shows the values in action. Explain how you check its effect on students."]
    ],
    example: "In a Science practical, rotate who handles equipment, reads the scale and explains the result. Check whose voice is still missing."
  },
  "caimins-assessment": {
    lead: "Assessment informs teaching and gives students and families useful information about progress. The school combines classroom evidence, formal assessments and tracking.",
    points: [
      [4, "Teacher records", "Use regular formative and summative assessment and keep results in the agreed systems.", "The policy identifies Teams, VSware and teacher records. A score becomes useful when the student knows what to practise and the teacher revisits the difficulty."],
      [8, "Classroom assessment", "Plan classroom-based work with colleagues and agree what quality looks like.", "Check the current arrangements for the relevant cohort before using historical assessment dates or task requirements from this policy."],
      [9, "Tracking", "Use patterns in previous results to identify questions worth asking about progress.", "Page 13 also covers standardised testing and review. Interpret results alongside classwork, student reflection, opportunity to learn and contextual information."]
    ],
    example: "A class does well on routine substitution but struggles to build an equation from words. I’d teach that translation explicitly and check it with a new problem."
  },
  "caimins-aup": {
    lead: "School technology supports learning within clear boundaries. Use approved accounts and platforms, protect information and teach students what responsible use looks like.",
    points: [
      [3, "Scope", "The policy applies to school activity carried out on personal devices as well as school equipment.", "Check the purpose of the task and the permitted service before students sign in. The same professional boundaries apply online."],
      [5, "Communication", "Microsoft 365 is the school’s shared platform for communication and learning.", "Use school accounts, check recipients and permissions, and protect passwords. Keep private feedback separate from material intended for the whole class."],
      [7, "Images", "Check the school’s permission arrangements before taking, storing or sharing images.", "A photograph of a practical may also show faces, names, screens or student work. Consider whether a picture of the apparatus alone would do."]
    ],
    example: "To model a graph, I’d post an anonymous worked example in Teams and return individual feedback through a private assignment."
  },
  "caimins-rights": {
    "lead": "St Caimin’s procedure sets out how the school handles requests for access to personal data under Article 15.",
    "points": [
      [
        1,
        "Recognise the request",
        "A person may ask whether the school holds their data and seek a copy.",
        "Record when the request arrived and notify the person responsible for data protection immediately."
      ],
      [
        2,
        "Verify authority",
        "The school checks identity and the authority of anyone acting for the data subject.",
        "Preserve relevant records and assist the search. A request involving a student also requires consideration of that student’s rights."
      ],
      [
        2,
        "Respond securely",
        "The normal response period is one month from receipt.",
        "Use an accessible format. The person responsible for handling the request decides what can lawfully be disclosed."
      ]
    ],
    "example": "If asked for the notes from a meeting about several students, I would refer the request and preserve the original notes so the school can assess third-party information."
  },
  "caimins-data": {
    "lead": "St Caimin’s assigns responsibility as data controller to the Board of Management. The Principal co-ordinates implementation. I am accountable for the records I create, consult and share in my role.",
    "points": [
      [
        4,
        "Lawful processing",
        "The school identifies a lawful basis for each purpose. Processing health data also requires an Article 9 condition.",
        "A student’s result is personal data. A diagnosis disclosed in a report attracts additional protection. Consent is one possible lawful basis and must allow genuine choice."
      ],
      [
        15,
        "Access and retention",
        "Share the information each colleague needs to perform their role. Keep records accurate, secure and subject to the retention schedule.",
        "Refer access requests promptly to the person responsible for data protection. Preserve the records. The school checks authority and considers other people’s rights."
      ],
      [
        7,
        "Response to a breach",
        "Report immediately through school procedures, contain any further exposure and record the facts, impact and remedial action.",
        "The controller assesses risk. Article 33 generally requires notification to the DPC without undue delay and, where feasible, within 72 hours of awareness unless risk is unlikely. Likely high risk also engages Article 34 on informing those affected, subject to exceptions."
      ]
    ],
    "example": "For a laboratory practical I would share the agreed adjustments and critical safety information with the relevant teacher. I would need a separate reason to forward an entire assessment report."
  },
  "caimins-homework": {
    lead: "Homework should consolidate learning and develop independence. The policy shares responsibility between the teacher, the student, the family and the school.",
    points: [
      [2, "Purpose", "Choose a task the student can start and complete at an appropriate level.", "The policy includes practice, preparation and study skills. Vary the amount or format where needed while preserving the learning goal."],
      [3, "Responsibilities", "Teachers can set written, oral or practical work. Students record tasks and catch up on missed work.", "The school also identifies Homework Club and after-school study. Agree how an absent student will find the task and obtain help."],
      [4, "Follow-through", "Check homework, use the journal for communication and respond to recurring difficulties.", "The duration guidelines refer to overall study. Coordinate expectations and find out what caused a missed task before deciding how to respond."]
    ],
    example: "For factorising, I’d set two familiar examples and ask students to identify the step they found hardest. That gives me a starting point for the next lesson."
  },
  "caimins-materials": {
    lead: "The school distinguishes books and core classroom resources supplied through the scheme from equipment students bring themselves.",
    points: [
      [2, "Books", "Students retain textbooks from last year. The scheme provides the new textbooks listed by the school.", "Confirm which book and edition the class has before setting work that depends on a particular page."],
      [2, "Everyday equipment", "Pens, pencils, a ruler and basic stationery appear on the family list.", "The list also includes folders and subject-specific storage. Make the routine predictable so a missing item does not consume lesson time."],
      [2, "Mathematics", "The list includes a mathematical set and a mesh folder for Maths.", "Other subjects have additional items. Check the current school list before communicating equipment requirements to families."]
    ],
    example: "Have a spare set available discreetly. A student who forgets a protractor can still take part in constructing and measuring an angle."
  },
  "caimins-induction": {
    lead: "Induction helps new staff find their feet. The school distinguishes general orientation, student placement and the structured Droichead process for newly qualified teachers.",
    points: [
      [5, "First days", "Learn supervision duties, reporting lines, attendance procedures and the school’s information systems.", "Find out where to access current policies, whom to contact about a student and how to get support from the subject department."],
      [8, "Droichead", "The school-based strand gives a newly qualified teacher structured opportunities to learn through practice.", "The policy describes professional conversations and observation. Check the applicable Teaching Council requirements for the teacher’s cohort."],
      [10, "Support team", "Trained colleagues work together to guide the teacher through professional learning.", "Agree a focus for observation, discuss what students did and decide what to try next. Keep professional conversations respectful and confidential."]
    ],
    example: "Even as an experienced teacher, I’d ask a colleague to walk me through the referral system and the department’s assessment arrangements in my first week."
  },
  "sse-cycle": {
    lead: "Cycle 1 connected literacy, numeracy and learning to learn. Average reading age rose by 6.39 months against a six-month improvement target.",
    points: [
      [2, "Targets", "The school wanted reading age to rise by six months and more students to estimate before calculating.", "The target for encouragement to estimate went from 54% to 65%. The target for success with fractions and percentages went from 24.78% to 40%. These measures answer different questions."],
      [3, "Evidence", "The reported average gain in reading age was 6.39 months.", "This is the average change between tests. It cannot tell us how much any particular student improved or what caused the change."],
      [4, "Routine", "Build estimation and graph skills into ordinary subject teaching.", "Shared approaches help students recognise the same skill in a new setting. A Science graph is an opportunity to revisit scales and units."]
    ],
    example: "Before doing a percentage calculation, I’d ask whether the answer should be closer to ten, fifty or a hundred and ask students to justify their estimate."
  },
  "sse-managing": {
    lead: "The 2016–18 plan asked students to take more control of learning by setting a target, choosing an action and reviewing progress.",
    points: [
      [2, "Continuity", "Reading, numeracy and graph routines carried forward from Cycle 1.", "Embedding a routine means students meet it often enough to use it without waiting for a particular teacher."],
      [3, "Starting point", "Only 14% of students surveyed reported always setting their own learning targets.", "This is a self-report about frequency. Look at students’ actual plans and work as a second source of evidence."],
      [4, "Action", "Use Christmas results to identify an improvement and agree a target for summer.", "Sharing success criteria helps students identify the exact change they need to make. Build in an earlier checkpoint so they can revise the plan."]
    ],
    example: "Instead of asking for a higher mark, I’d have a student identify one recurring error, practise it and show me a corrected example next week."
  },
  "sse-2018": {
    lead: "The 2018–19 report brought classroom feedback, reporting to families and the coordination of assessments into the same improvement plan.",
    points: [
      [2, "Starting point", "Departments reviewed what had carried over from literacy and numeracy work.", "A strategy written into a subject plan still needs to appear in lessons. Ask students to show where they used it."],
      [5, "Feedback", "Reports should tell students how to improve a specific part of their work.", "The plan draws on NCCA formative feedback materials. A useful comment identifies something the learner can act on before the next assessment."],
      [6, "Coordination", "Agree timing and communicate arrangements for continuous assessment.", "A shared calendar makes it easier for staff and students to anticipate busy periods and plan the work involved."]
    ],
    example: "A useful report comment might be “You select the correct graph. Now label both axes with units and check that each interval represents the same change.”"
  },
  "sse-2019": {
    lead: "The 2019–20 review found that students valued assessment for learning where they experienced it. The next challenge was consistency across classes.",
    points: [
      [2, "Review", "The school checked study skills, goal setting and classroom assessment.", "Student experience can vary between subjects even where teachers have received the same training. Look at the work produced."],
      [3, "Staff learning", "Teachers shared practical examples, report comments and approaches to success criteria.", "An internal resource bank and department discussions gave staff a way to adapt an example to their own subject."],
      [4, "Home", "Families were encouraged to support revision planning, reflection and progress tracking.", "A parent can ask the student to explain what needs improving, how they will practise it and when they will check it."]
    ],
    example: "I’d share one anonymous piece of work with a colleague, compare the feedback we would give and decide how to make the next step clearer."
  },
  "sse-2020": {
    lead: "The 2020–21 review connected the Digital Learning Plan with assessment for learning. The important question was what students did with feedback.",
    points: [
      [2, "Priorities", "The school continued its work on assessment arrangements and feedback during disruption.", "The report records an extension of the earlier improvement cycle. The school used that time to review how digital learning could support existing goals."],
      [5, "Evidence", "Staff and student feedback helped the school assess classroom and online practice.", "Gathering responses is useful when it leads to a decision about teaching. Check whether students recognise the criteria for success."],
      [6, "Practice", "Staff shared ICT examples and developed study and goal-setting supports.", "School newsletters and collaboration gave departments practical approaches to trial. Students requesting additional help could receive more focused support."]
    ],
    example: "After a short online quiz, I’d show two anonymous methods, have students explain the difference and use a new question to see whether the misconception persists."
  },
  "sse-2021": {
    lead: "This 2021–22 report sets a homework target for 2022–23. Keep the date of the evidence separate from the year of the proposed action.",
    points: [
      [2, "Listen", "The school gathered student feedback about learning and reviewed progress on digital feedback.", "A survey can uncover barriers. Check a sample of work or talk to students before choosing a response."],
      [3, "Target", "The plan sought to move its VSware measure of missing homework from 56% to 46%.", "That is a proposed reduction of ten percentage points. The report sets a target and does not establish that it was achieved."],
      [3, "Action", "Vary homework activities and give feedback on completed work.", "Departments can coordinate expectations. Ask whether the length, wording, materials or underlying skill made it hard to start."]
    ],
    example: "Offer a choice between annotating a worked example and explaining an error aloud. Check the same mathematical reasoning in both responses."
  },
  "sse-2024": {
    lead: "The 2024–25 plan linked wellbeing with participation, food choices and how teachers adapt lessons so more students experience success.",
    points: [
      [2, "Student voice", "The school used surveys and focus groups to examine daily experiences.", "The reported 51% satisfaction with physical activity gave the school a starting point for planning wider participation."],
      [4, "Participation", "The plan aimed to raise satisfaction with physical activity to 60%.", "A calendar and more opportunities are actions. Student feedback and participation give different kinds of evidence about their effect."],
      [6, "Differentiation", "Teachers were asked to vary methods and tasks while keeping a worthwhile challenge.", "A student can show the same understanding through a graph, a diagram or a spoken explanation. Compare their success against common criteria."]
    ],
    example: "In Science, let students choose how to explain a cooling curve. Everyone still has to identify the trend and back it up with two readings."
  },
  "sse-2025": {
    lead: "The 2025–26 school priorities were healthy eating, attendance and sustainability. Each offers a practical connection between wellbeing and teaching.",
    points: [
      [3, "Evidence", "Student feedback, attendance data and a waste review informed the choice of priorities.", "The plan aimed to raise satisfaction with healthy choices from 37% to 46%. The sustainability work also looked at contamination of recycling. Survey views and measured waste answer different questions."],
      [5, "Attendance", "The plan aimed to reduce the share missing 20 days or more from 21% to 12%.", "Monitor patterns early, work with the agreed school contacts and make it easier for a returning student to rejoin learning."],
      [6, "Sustainability", "Education about sorting waste goes alongside practical monitoring.", "Counts or weights collected consistently over time can show whether a change is working. Keep the comparison fair by using comparable periods."]
    ],
    example: "Students could calculate the percentage of incorrectly sorted items in an anonymous waste audit and propose how they would measure improvement."
  },
  "caimins-sse": {
    lead: "St Caimin’s has one new focus for 2026–27, ethical and effective AI use in teaching, learning and Additional Assessment Components. Wellbeing, attendance and sustainability remain under review.",
    points: [
      [2, "Review of 2025–26", "Satisfaction with healthy options rose from 37% to 65%. Weekly recycling collections rose from four bins to five.", "The share missing 20 days or more fell from 21% to 15.3%, still above the 12% target. Ask what helps students return to learning."],
      [4, "Guidance and staff confidence", "The first two targets cover school guidance, a one-page subject guide and a rise in staff confidence from 50% to at least 75%.", "On page 3, 80% of teachers and 75% of students surveyed reported using AI. Page 5 sets out training, shared resources and a December confidence check."],
      [6, "Students and parents", "The third target is for at least 75% of TY and first-year Leaving Certificate students and parents to understand appropriate AI use.", "A workshop register shows who attended. A scenario, quiz or reflection tests understanding. The plan sets March 2027 for the student check."]
    ],
    example: "I’d ask whether a student can submit an AI-written conclusion if they declare it. They must write their own conclusion. I’d use the answers to improve our subject guide."
  },
  "autism-guide": {
    lead: "Build an individual picture of how the student communicates, regulates, participates and learns. Change the environment and teaching, then check the effect with the student.",
    points: [
      [16, "Start together", "Use the Continuum of Support to identify strengths, interests, priorities and barriers.", "The guidance applies a recurring sequence across areas of development. Identify a need, choose supports, then record and review the outcome."],
      [52, "Environment", "Predictable routines, visual information and access to a calm space can reduce uncertainty.", "Consider transitions between rooms, noise, seating and how much information is on display. A visual schedule is useful only if the learner understands it."],
      [65, "Communication", "Check understanding and give the student a reliable way to respond or ask for help.", "Give processing time. A spoken answer, pointing, typing or an established communication system may each show understanding. Include academic goals and independence in the plan."]
    ],
    example: "Before a Science practical, preview the sequence with photographs. Let the student indicate the next step and check whether fewer adult prompts are needed next time."
  },
  "autism-indicators": {
    lead: "The Indicators help staff review what the school does. Choose one priority and ask what difference a change would make to the student’s day.",
    points: [
      [3, "Eight principles", "Start with the school as a whole. Where do students experience belonging and where do they miss out?", "Pages 4–11 cover ethos, awareness, collaboration, identifying needs, allocating support, the environment, curriculum and evidence. Use the Developed and Developing columns to discuss practice. A useful starting point is a time of day when participation varies."],
      [12, "Eight domains", "Turn to the relevant page for the learning environment, communication, social or emotional development, sensory needs, daily living, academic learning or behaviour.", "Pages 13–20 take one domain each. Identify what helps and what gets in the way, agree a change and review the outcome. A difficulty getting started in a group might lead you to look at noise, the instructions or how partners take turns."],
      [15, "Social development", "Ask the student and family about activities they enjoy. Observe how the student joins in and where they can use the skill again.", "Agree a specific opportunity to practise with a peer. Compare what happens in a familiar activity and in a new setting. Use the student’s experience and your observations to update the support plan and set the next review date."]
    ],
    example: "In Together, I’d pause after one pupil chooses a shape. Does their partner respond to that choice? Later, I’d try rolling a ball between them and watch for an invitation to take another turn."
  },
  "autism-note": {
    lead: "The Department’s three-page note explains who the guidance is for and how the booklet and the Indicators work together. The aim is to help students feel well, learn and participate in school.",
    points: [
      [1, "Why it was written", "The Department developed the guidance following NCSE policy advice in 2016.", "The working group brought together NEPS, the Inspectorate, the NCSE, the Middletown Centre for Autism and the Department’s Special Education Section. It drew on research, classroom practice and consultation."],
      [2, "Where to start", "The guidance applies in mainstream classes, special classes and special schools. Page 2 lists all eight areas of practice.", "Use the booklet to explore strategies for an individual student or a whole school. Use the Indicators to review what staff already do and agree where to improve. The booklet also covers transitions, anxiety, relationships and sexuality education, and technology."],
      [3, "Who needs to know", "The Department asks schools to bring the note to the attention of all relevant staff.", "The guidance can inform professional learning for school leaders, teachers and other staff. Parents may also find it useful. A subject teacher can bring a specific classroom observation to the team and agree what to try next."]
    ],
    example: "Before a Science practical, I’d ask the student which part of moving into the lab is difficult. We could try a photo of the workstation and a picture of the first task. Next time I’d ask what helped and see whether they could start independently."
  },
  "special-classes": {
    lead: "A special class provides intensive, individualised support within a mainstream school. The learner remains part of the wider school community.",
    points: [
      [4, "Purpose", "The starting point is the level of support a student needs to access education.", "The guidance describes a continuum of provision. A placement gives information about support arrangements. It cannot tell you the student’s level in Maths or Science."],
      [5, "Placement", "Professional evidence, consultation and the applicable criteria inform placement decisions.", "Keep eligibility and teaching decisions separate. Ask what the learner can do, what helps and where subject teaching with peers could work."],
      [17, "Participation", "Plan meaningful access to mainstream classes and school life, with support and review.", "Coordinate timetables, preparation, resources and feedback between teachers. Consider transitions, relationships, personal development and the learner’s own view of participation."]
    ],
    example: "For a shared Science investigation, agree a real role such as measuring temperature, preview the equipment and review both participation and learning afterwards."
  },
  "relate": {
    lead: "Ask why the behaviour is happening. Reduce the stressor, help the student regulate and make the next step back into learning clear.",
    points: [
      [9, "Regulation first", "Look at the relationship, the environment and the individual together.", "A student who cannot settle may be struggling with noise, uncertainty, communication or the demands of the task. Keep the expectation clear while adjusting the support."],
      [23, "Look for patterns", "Notice what happens before the difficulty and where the student already succeeds.", "Compare the same learner across times, people and tasks. Ask privately what helped on a better day. Treat an explanation as a possibility to check."],
      [60, "Reconnect", "A predictable adult response makes it easier to return, repair and learn.", "Use calm language and give time. When the student is ready, revisit what happened, teach an alternative and agree how to signal difficulty next time."]
    ],
    example: "A student pushes away a long worksheet. I’d check what made it hard to start, uncover one manageable item and agree a discreet way to ask for a pause."
  },
  "inclusion-advice": {
    "lead": "The NCSE’s 2024 paper advises the Minister on the future of special schools and classes. It recommends a gradual move towards education in local schools, supported by changes in staffing, training and specialist provision.",
    "points": [
      [
        20,
        "Participation in decisions",
        "Students and families need information about placement options and a meaningful voice in decisions and reviews.",
        "I would contribute evidence of learning, participation, relationships and independence in my own subject."
      ],
      [
        24,
        "Continuity of provision",
        "The proposed plan envisages no compulsory transfer of students already enrolled in special schools or classes.",
        "This is policy advice. It does not determine an individual placement. Current school arrangements and the student’s agreed supports guide my practice."
      ],
      [
        25,
        "Conditions for inclusion",
        "The paper calls for professional learning, Universal Design for Learning, collaboration and better access to specialist expertise.",
        "Build on the Continuum of Support. Review the impact of agreed adjustments with the student, family, special education team and relevant professionals."
      ]
    ],
    "example": "For a shared Science practical I would agree a meaningful role with the student, preview the sequence and offer a choice of how to communicate findings. I would check participation and the science learned, then ask what helped."
  },
  "continuum": {
    "lead": "NEPS describes a graduated approach to assessment and intervention. The intensity of support depends on the student’s strengths, the impact and persistence of the difficulty and their response to teaching.",
    "points": [
      [
        9,
        "Support for All",
        "Effective mainstream teaching, prevention and early identification are the starting point.",
        "Consider the learning environment and the demands of the task. Listen to the student, review transfer information and compare what happens in different classes."
      ],
      [
        39,
        "School Support for Some",
        "Plan targeted individual or group intervention with the student and parents.",
        "Agree a specific target, a baseline, who will co-ordinate the work and when to review progress. The subject teacher contributes evidence from the classroom."
      ],
      [
        57,
        "School Support Plus for a Few",
        "Complex or enduring needs may require intensive individualised planning, with external professional advice where appropriate.",
        "Keep the plan under review. Use progress and the student’s experience to decide whether to maintain, adjust, intensify or reduce provision."
      ]
    ],
    "example": "A student can plot points on a unit scale but misreads intervals of five. I would model the interval, agree targeted practice if needed and check transfer to a Science graph without prompting."
  },
  "pack": {
    lead: "The NEPS resource pack turns the Continuum of Support into practical ways of gathering evidence, planning help and reviewing progress.",
    points: [
      [13, "Check the setting", "Look at the learning environment before deciding that the difficulty lies entirely with the student.", "Check the clarity of instructions, classroom demands, relationships and opportunities for success. Identify one change within the teacher’s control."],
      [34, "Gather information", "Combine observations, school records and the views of people who know the learner.", "Ask when the difficulty is absent as well as when it occurs. A contrast between classes can reveal a support worth trying."],
      [46, "Screen thoughtfully", "A checklist helps organise questions about behaviour and participation.", "Use patterns to plan a response. Avoid turning a checklist into a diagnosis. Give the agreed action a review date and measure its effect."]
    ],
    example: "If work starts quickly in Science and slowly in Maths, compare how the first step is presented. Trial the clearer routine and record time taken to begin."
  },
  "file": {
    lead: "The Student Support File keeps a continuous account of strengths, concerns, agreed help and progress. A support plan is one working part of that record.",
    points: [
      [1, "One record", "Keep the history of intervention together as needs and supports change.", "Include relevant information and decisions, avoiding duplication and unnecessary personal detail. Follow the school’s access and storage arrangements."],
      [3, "Classroom evidence", "Record what has been tried in ordinary teaching and what the learner can now do.", "The post-primary approach starts with school and classroom supports. Describe the barrier precisely enough for another teacher to recognise it."],
      [4, "Targeted planning", "For more focused support, agree a target, a strategy, responsibility and a review.", "Page 5 covers more intensive planning. Bring in relevant professional advice and check whether the support is improving participation or independence."]
    ],
    example: "A useful entry could record that the student currently selects the correct graph scale once in five attempts. Agree a support, a target and a date to check again."
  },
  "support-review": {
    lead: "The Inspectorate’s 2026 review asks whether a student support file actually helps teachers plan, teach and measure progress.",
    points: [
      [2, "Evidence", "Inspectors looked at school practice and identified areas for improvement.", "The findings describe the schools in the inspection sample. They provide useful questions for a team reviewing its own practice."],
      [4, "File and plan", "The file holds the history. The plan identifies current priorities and action.", "A meaningful plan includes strengths, a relevant baseline and a precise learning target. A list of accommodations alone cannot show whether learning has changed."],
      [6, "Quality", "In the group of 92 schools with files, 29.3% had individualised and meaningful targets in the category examined.", "Use the reflective questions on page 7. Check whether two teachers would recognise the same evidence of progress and whether the student understands the goal."]
    ],
    example: "Change “improve organisation” to “use a three-step checklist to prepare for four of the next five lessons without a reminder”. Review with the learner."
  },
  "sen-mainstream": {
    lead: "The 2024 guidelines put the mainstream subject teacher at the centre of inclusive provision, working with special education teachers, families and students.",
    points: [
      [12, "Student voice", "Involve the young person in decisions and make the goal meaningful to them.", "Ask what helps and what makes participation harder. Agree how support can be offered without unnecessary attention or dependence."],
      [35, "Identify need", "Bring together strengths, interests, motivation, classroom evidence and assessment information.", "A standardised test is one source of evidence. Compare it with independent work and the learner’s account before selecting a priority."],
      [43, "Monitor and review", "Check progress against agreed targets at planned intervals.", "Keep, change or reduce an intervention according to the response. Make sure improvement transfers from the support setting to ordinary lessons."]
    ],
    example: "If a student explains ratio well but struggles with the written question, use a diagram and shorter wording, then try the same reasoning in a fresh context."
  },
  "l2lp": {
    lead: "These earlier Level 2 guidelines show how meaningful everyday activities can develop several Priority Learning Units and provide evidence of learning.",
    points: [
      [8, "Planning", "Begin with the learner’s strengths, priorities and intended learning outcomes.", "The earlier framework groups work around communication and literacy, numeracy, personal care, community living and preparation for work. Check the programme statement for the relevant cohort."],
      [13, "Connections", "Plan for the student to use learning in more than one place.", "A familiar school activity can lead to participation in the community. Practise language, choices, quantities and independence together."],
      [30, "Evidence", "Gather examples showing what the student did and the support needed.", "Observations, work samples and student reflection can show progress over time. Page 50 illustrates how priorities become an individual programme."]
    ],
    example: "A canteen task might involve reading a price, choosing coins and asking for change. Repeat with a different price and record which steps the learner manages unaided."
  },
  "ncca-exceptional": {
    lead: "Look for potential in how students reason, generalise and create. Exceptional ability can coexist with difficulties that obscure it in written work.",
    points: [
      [9, "Definition", "Some students need enrichment and extension beyond the opportunities ordinarily available.", "A high score is one clue. A student who spots an invariant, challenges an assumption or proposes an unexpected method may need a different kind of challenge."],
      [14, "Identification", "Use several sources of evidence over time and across contexts.", "Listen to the learner and family, compare different tasks and consider whether language, handwriting or confidence is hiding mathematical thinking."],
      [26, "Mathematics", "Notice the ability to generalise, see structure and move between representations.", "Invite proof, counterexamples and alternative solutions. An open problem can reveal more than a second set of routine exercises."]
    ],
    example: "With 100 lockers, ask why only squares remain open. Then change the number of lockers and ask the student to defend a general rule."
  },
  "numeracy": {
    lead: "Numeracy difficulties can arise at different stages of a task. Find the precise sticking point before choosing the support.",
    points: [
      [4, "Understand", "Check number sense, mathematical language, strategy and confidence.", "Ask the learner to estimate and explain a method. An incorrect result alone gives little information about how it was reached."],
      [29, "Represent", "Move between a familiar situation, concrete material, a diagram and symbols.", "Make the connection explicit. Ask the student to show which part of the diagram represents each number or operation."],
      [44, "Access", "Consider how visual layout and other processing demands affect the task.", "Use uncluttered spacing and aligned working where helpful. Check the student can still explain the relationship when the support is reduced."]
    ],
    example: "For a fixed fee plus €6 per hour, build a table, sketch a graph and ask what the starting value and each extra hour mean."
  },
  "readers": {
    lead: "As a subject teacher, I share the reading with my class, teach the vocabulary and model how to make sense of the text. The special education teacher and I use evidence from the student’s reading to plan any additional teaching.",
    points: [
      [38, "Pinpoint the difficulty", "Can the student read the words and explain what they mean?", "Ask where the student got stuck. Read the same sentence aloud, then ask for an explanation. Check the pattern across several samples."],
      [18, "Build fluency", "Model how a short, familiar passage sounds when read in meaningful phrases.", "Practise together, invite a rereading and give feedback on phrasing and accuracy. Keep unfamiliar public reading voluntary, as advised on page 19."],
      [46, "Check progress", "Agree one reading target and a review date with the student and the special education teacher.", "Compare a starting sample with a fresh passage of similar difficulty. Record the help used and ask what the student now finds easier."]
    ],
    example: "A price starts at €40. Compare “fell by €10” with “fell to €10”. Ask the student to mark €30 and €10 on a number line and explain which final price belongs to each sentence."
  },
  "CAT4": {
    lead: "CAT4 profiles reasoning across four areas. Use differences between the areas to plan questions about learning and access.",
    points: [
      [9, "Four batteries", "Verbal, quantitative, non-verbal and spatial tasks draw on different kinds of reasoning.", "A learner may see a pattern immediately in a diagram but need help with the language of the same question. Test that possibility in class."],
      [23, "Conditions", "Interpret results in light of standard administration and the circumstances on the day.", "Consider language familiarity, engagement and any difficulty accessing the task. Compare with attainment and what teachers observe."],
      [71, "Scores", "An age-standardised score compares with age peers. A percentile indicates relative position.", "A percentile of 84 means the score is at or above about 84% of the reference group. It does not mean 84% of items were correct. CAT4 is not a clinical IQ assessment."]
    ],
    example: "Try the same relationship as words, a table and a diagram. Look for an access barrier before drawing conclusions about the student’s potential."
  },
  "ppad": {
    lead: "PPAD-E investigates English literacy in post-primary school. Manual 3 helps teachers turn patterns of performance into a targeted response.",
    points: [
      [8, "Scoring", "Use the correct manual, administration window and reference group when interpreting results.", "The scoring tool organises the results. Check the edition and applicable norms. Keep raw scores, standard scores and percentiles distinct."],
      [38, "Profile", "Look for specific strengths and differences across literacy tasks.", "Compare word reading, spelling, reading speed and comprehension with classroom evidence. Note whether vocabulary or reading demands interfere with demonstrating subject knowledge."],
      [64, "Intervention", "Choose a response to the particular difficulty and review its effect.", "Agree the priority with the learner and support team. Use a short sample of fresh work to check whether the strategy transfers to other classes."]
    ],
    example: "A student explains a practical well but misreads written instructions. Compare oral and written performance, explicitly teach the command words and review independent work."
  },
  "ai-original": {
    lead: "The October 2025 guidance establishes human oversight, careful handling of data and a clear educational purpose for using AI.",
    points: [
      [15, "Judgement", "The teacher remains responsible for the material and decisions used in class.", "Check accuracy, bias, suitability and curriculum alignment. A fluent response can hide an error or an assumption that is inappropriate for the class."],
      [16, "Privacy", "Think about what is entered into a tool and how it may be processed.", "Use approved arrangements and avoid entering identifiable pupil material into unapproved systems. Consider age conditions and intellectual property."],
      [21, "Assessment", "AI can help a teacher prepare prompts and formative questions.", "Review every output. Decide how to check the student’s own thinking and follow the relevant assessment rules. The 2026 second edition extends this guidance."]
    ],
    example: "I’d ask for four invented examples of equivalent fractions, check the answers myself and select one that reveals a common misconception."
  },
  "ai-schools-v2": {
    "lead": "Published on 10 December 2026, Version 2 strengthens the Department’s guidance on educational purpose, professional judgement, risk-based planning and human oversight. It expands support for the classroom and school leadership, and provides a new practical checklist and regulatory overview.",
    "points": [
      [
        3,
        "What V2 adds",
        "The October 2025 foundations remain. V2 expands applications and planning, adds an education-specific regulatory overview and a practical matrix for staff.",
        "Use V2 as the current guidance. It is an evolving document, not a requirement to adopt AI."
      ],
      [
        8,
        "Learning and literacy",
        "AI literacy is part of digital literacy. Learners need to understand, question and evaluate results, including errors and bias.",
        "Compare what a student can produce with AI to what they can explain and apply independently."
      ],
      [
        9,
        "Ethical principles",
        "Consider human oversight, technical safety, privacy, transparency, fairness, social and environmental wellbeing, and accountability.",
        "Age and account conditions are an additional practical consideration, not an eighth ethical principle."
      ],
      [
        12,
        "Four Ps",
        "Purpose, Planning, Policies, Practice.",
        "Identify the learning need first. Use existing Digital Learning Planning, SSE and governance structures. Review impact and safeguards."
      ],
      [
        14,
        "Risk-based planning",
        "The scale of review increases with privacy, learner access, monitoring and significant decisions.",
        "Check age, consent, data, accessibility, provider information, human oversight, communication and how the school will monitor and respond."
      ],
      [
        15,
        "Policies",
        "Review the AUP, privacy policy, Code of Behaviour and Bí Cineálta alongside assessment and other relevant policies.",
        "A standalone AI policy is optional. Agree expectations under school governance rather than creating conflicting procedures."
      ],
      [
        16,
        "Teaching preparation",
        "AI may help draft examples, lesson sequences, questions, vocabulary and differentiated materials.",
        "Review correctness, the level of challenge, safety and curriculum alignment. Examples are illustrative rather than mandatory."
      ],
      [
        17,
        "UDL and feedback",
        "Use AI to support accessible instructions, multiple means of response and learner reflection.",
        "Preserve the intended learning and assessment criteria. The learner still does the intellectual work."
      ],
      [
        18,
        "Leadership",
        "AI can help draft summaries, visual materials and identify scheduling clashes.",
        "School leaders review results, protect information and decide what to implement."
      ],
      [
        6,
        "State coursework",
        "AI must not generate the content submitted for certification. Permitted assistance with ideas, research or clarity must be appropriately documented.",
        "Consult the latest NCCA guidance, SEC coursework rules and subject-specific instructions. A school's permission cannot supersede State assessment conditions."
      ],
      [
        19,
        "Assessment integrity",
        "Differentiate formative, school-based summative and State assessment use. A human teacher retains final grading responsibility.",
        "Do not undermine authenticity, validity or school records. Check independent understanding."
      ],
      [
        21,
        "Regulation and privacy",
        "The EU AI Act applies according to intended purpose and risk. Most routine uses are unlikely to be high-risk, but GDPR and school policies still matter.",
        "Prohibited uses cannot proceed. Seek further guidance for potentially high-risk systems. Use personal or confidential information only for specifically authorised purposes with safeguards."
      ],
      [
        22,
        "High-risk decisions and reporting",
        "Admissions, education level, evaluating learning outcomes and exam monitoring may be high-risk.",
        "Check provider information and consult appropriate school, sectoral or regulatory support before deployment. Report concerns to relevant channels."
      ],
      [
        30,
        "Day-to-day checklist",
        "Use the dos and don’ts matrix and print-ready Appendix E as a staff discussion resource.",
        "Stop and report unreliable or harmful systems. Provide CPD, communicate expectations, support inclusion and review use regularly."
      ]
    ],
    "example": "In a Maths or Science lesson I use authorised AI to develop fictional examples of misconceptions, verify them myself, ask students to critique the reasoning and check their understanding independently. In coursework, I use the current SEC instructions to define permitted use and document it appropriately."
  },
  "Student-Voice": {
    lead: "Ask about a specific moment in learning, act on the feedback and show students what changed.",
    points: [
      [1, "Ask", "Find out where students first became stuck and what helped them restart.", "Give thinking time and an option to write, sketch or speak privately. Listen for voices beyond the regular volunteers."],
      [1, "Adjust", "Choose one change that addresses the difficulty students identified.", "If the jump from a model to independent work is too large, give a partially completed example and ask pairs to explain the missing step."],
      [1, "Check", "Compare what students say with what they can do independently.", "Give a fresh question without prompts. Return to the idea next lesson and tell students what you learned from their feedback."]
    ],
    example: "“You said the example made sense but the next question was hard to start. Did filling in the missing step help you decide what to do first?”"
  },
  "Reluctant-Learner": {
    lead: "A student who says they hate Maths may be telling you where participation has broken down. Find a first move they can manage.",
    points: [
      [1, "Ask privately", "Check the last step that made sense and what made the next step difficult.", "Consider unfamiliar language, a missing skill or a fear of being wrong publicly. Give time for an answer."],
      [1, "Build", "Count the 12 cubes in a four-by-three layer and predict what a second layer adds.", "Connect the physical model to multiplication. Acknowledge the precise reasoning the student used to reach 24 cubic units."],
      [1, "Step back", "Invite the student to sketch a new cuboid and explain the total without building it.", "Check again in a later lesson. If avoidance persists, consult colleagues and agree a small goal with the learner."]
    ],
    example: "A five-by-two layer contains ten cubes. Ask why three layers give 30 and let the student choose a drawing or an explanation."
  },
  "etbi-ethos": {
    // All spoken and printed wording belongs to the single numbered question.
    card: "etbi-ethos",
    sections: [[6, "Characteristic spirit"], [6, "Five values"], [7, "Seven domains"]],
    pages: [6, 7, 11, 12, 13, 14, 15, 17, 18, 20]
  },
  "teaching-council-code": {
    lead: "Respect, care, integrity and trust guide a teacher’s professional relationships, judgement, practice and conduct.",
    points: [
      [8, "Values", "Professional standards apply to small everyday decisions as well as serious incidents.", "Students experience fairness through the way a teacher marks, listens, corrects errors and uses authority."],
      [9, "Relationships", "Protect confidentiality, maintain appropriate boundaries and recognise when information must be shared.", "Use the appropriate professional channel. Explain limits to confidentiality honestly, particularly if a student discloses a welfare concern."],
      [10, "Practice", "Plan for different needs, evaluate teaching and learn with colleagues.", "Keep professional knowledge up to date. Use evidence from student work to decide how to improve instruction and assessment."]
    ],
    example: "If a student points out a marking error, I’d check it privately, correct the record and review the same question across the class."
  },
  "ceist-charter": {
    lead: "The CEIST Charter describes the mission of its Catholic school community. It connects teaching with spiritual and human development, dignity, belonging and justice.",
    points: [
      [14, "Values", "The five commitments cover spiritual and human development, teaching and learning, respect, community and justice.", "Use the charter when discussing a CEIST school. Check the particular school’s patron and mission before applying its language elsewhere."],
      [16, "Teaching", "A caring community provides opportunities for students to flourish through good teaching.", "Consider how the task is designed, who can participate without embarrassment and who needs an extension."],
      [17, "Dignity", "Recognise the worth and potential of each individual.", "A student can be welcomed warmly and still be overlooked academically. Look at who is invited to explain, lead and attempt challenging work."]
    ],
    example: "A shared practical can show both community and respect when everyone has a meaningful role and every student can explain the result."
  },
  "cosan": {
    lead: "Cosán recognises teachers’ professional autonomy and shared responsibility for the quality of teaching and learning. It connects professional learning with critical reflection on practice and its impact on students.",
    points: [
      [17, "Dimensions of teachers’ learning", "Figure 1 presents four overlapping dimensions. Learning may be individual and collaborative, formal and informal, personal and professional, school-based and external.", "Colleagues pursuing a shared priority can follow different paths. Independent engagement with research can inform joint planning, peer observation and collective review."],
      [24, "Planning and critical reflection", "Teachers identify their own learning needs in the context of school planning and wider educational priorities.", "Sections 7.1–7.3 address planning and individual and collaborative reflection. Evidence may include student explanations, participation, samples of work and the teacher’s own interventions."],
      [27, "Quality of professional learning", "Section 9 considers the research underpinning a programme, modelling of practice and provision for follow-up.", "The discussion continues on PDF page 28 with critical enquiry, purposeful collaboration and facilitator expertise. These are proposed quality considerations. The central evaluative question concerns what changed in practice and with what consequences for learners."]
    ],
    example: "If I suggest factorisation, I can assess procedural fluency. To assess strategic judgement, I invite the student to select and justify a method. A colleague observing the exchange can help establish who made the mathematical decision."
  },
  "droichead": {
    lead: "The 2017 framework describes induction as structured professional learning for a newly qualified teacher, combining school-based learning with wider professional engagement.",
    points: [
      [0, "School support", "An experienced Professional Support Team supports the teacher in school.", "Professional conversations, planning, observation and feedback help identify strengths and priorities for development."],
      [0, "Wider learning", "Additional professional activities complement the work in school.", "The two strands connect classroom experience with opportunities to learn alongside other teachers. Check the current arrangements for the relevant cohort."],
      [0, "Reflection", "The teacher takes an active part in reviewing progress and identifying next steps.", "This is the historical framework named in the school policy. Check the Teaching Council’s current process for registration requirements and forms."]
    ],
    example: "Agree one focus before observing a colleague, such as who answers questions. Compare what you noticed and try one change in your own class."
  },
  "child-protection": {
    lead: "Listen, record and report without delay. A registered teacher has a personal mandated reporting duty alongside the school’s reporting procedure.",
    points: [
      [29, "Disclosure", "Stay calm, listen, avoid leading questions and make no promise of secrecy.", "Let the child use their own words. Do not investigate. Record facts, time and the words used securely. Explain in an age-appropriate way that you need to get help."],
      [49, "School route", "Report the concern promptly to the DLP or the deputy in the DLP’s absence.", "Know the current contacts. If a child is in immediate danger and Tusla cannot be reached, contact An Garda Síochána without delay. See page 61."],
      [50, "Mandated report", "If the statutory threshold is met, ensure a report reaches Tusla as soon as practicable, jointly with the DLP or individually.", "Internal reporting alone does not fulfil that duty. Page 51 covers a decision by the DLP not to report, written reasons and the option to make a separate report."]
    ],
    example: "For interview recall, explain the order in your own words. For an actual concern, follow the full procedures immediately and do not delay reporting to gather proof."
  },
  "safeguarding-guide": {
    lead: "Tusla’s guide helps organisations make safeguarding part of how they recruit, supervise, plan activities and respond to concerns.",
    points: [
      [0, "Risk", "Identify where a child could be harmed in the organisation’s activities.", "Consider ordinary routines, online contact, visits and one-to-one work. Identify the specific control, who is responsible and when it is checked."],
      [0, "Procedures", "Make reporting routes clear to staff, children, families and volunteers.", "A written statement needs supporting procedures, induction and training. In a school, use the Department’s school-specific procedures alongside this guide."],
      [0, "Review", "Check that safeguards work and update them when circumstances change.", "A change of venue, technology or staffing can create a new risk. Seek the views of people using the service."]
    ],
    example: "Before a trip, check supervision, communication and the route for reporting a concern if the usual school contact is off site."
  },
  "bi-procedures": {
    lead: "Prevent bullying through a safe, inclusive culture. When behaviour is reported, establish what happened, respond, record and check whether it has stopped.",
    points: [
      [17, "Identify", "Consider targeted harm, repetition and an imbalance of power.", "One online post may be shared repeatedly. Address harmful conduct even if it falls outside the definition. Use safeguarding procedures where required."],
      [33, "Prevent", "Work across culture and environment, curriculum, policy and planning, and relationships and partnerships.", "Teach respectful participation, provide accessible reporting routes and listen to students about places or times where they feel less safe."],
      [61, "Follow up", "Engage again with the students and parents no later than 20 school days after the initial engagement.", "Keep a record, support those involved and review the strategy if the behaviour continues. The school policy identifies the responsible people and recording arrangements."]
    ],
    example: "A student reports repeated mockery between lessons. I’d attend to safety, listen privately, follow the school’s reporting process and make sure the follow-up checks the actual experience of the student."
  },
  "flowchart": {
    lead: "Oide’s one-page chart is a memory aid for moving from a report of possible bullying to action, review and oversight.",
    points: [
      [1, "Determine", "Use school procedures to establish whether bullying behaviour occurred.", "The responsible teacher considers the facts against the definition. Other unacceptable behaviour still needs an appropriate response."],
      [1, "Record", "Document the behaviour and agree actions with the people involved.", "Check the local form, supports and arrangements for early parent contact. Assign responsibility for follow-up."],
      [1, "Review", "Check if it stopped within the required follow-up period of 20 school days.", "Review with students and parents. Revisit actions if necessary. The principal includes bullying incidents in the update to the board."]
    ],
    example: "I’d record the date of the initial engagement and arrange a review then, so the responsibility does not get lost."
  },
  "newb-code": {
    lead: "The 2008 NEWB guidelines show how a school develops a fair behaviour code, promotes good behaviour and responds to breaches consistently.",
    points: [
      [0, "Prevention", "Build relationships and explicitly teach the standards expected in different settings.", "Ask students what respectful participation looks like during group work. Explain why the routine protects everyone’s opportunity to learn."],
      [0, "Response", "Use an appropriate, proportionate response and give the student an opportunity to be heard.", "Consider the context, the impact and any support needed. Link the consequence to the behaviour and plan a return to learning."],
      [0, "Fair process", "Keep records and follow the school’s procedures for referral and serious sanctions.", "Suspension and expulsion have specific decision-making and procedural requirements. Know the limits of the subject teacher’s role."]
    ],
    example: "Agree what good listening looks like, recognise it when it happens and follow up privately with the student who still needs help meeting the standard."
  },
  "guidance": {
    lead: "The NCGE framework treats guidance as a coordinated programme of learning across the school, with more focused support when students need it.",
    points: [
      [0, "Three areas", "Personal and social development, educational development and career development are connected.", "A decision about subject level can reflect confidence, current attainment, future options and available support. Explore these together."],
      [0, "Continuum", "Plan guidance for all, for some and for a few.", "A classroom activity may give everyone useful information. A smaller group may need a workshop and an individual may need a specialist appointment."],
      [0, "Progression", "Develop skills in understanding oneself, finding information, choosing and reviewing.", "Map who teaches each skill and when. Help students see how experiences in subjects and activities inform later choices."]
    ],
    example: "Ask students to compare two routes into a career, identify the entry requirements and prepare one question for the guidance counsellor."
  },
  "attendance": {
    lead: "Tusla’s attendance guidance helps a school build a shared strategy for encouraging attendance and responding early when absence becomes a pattern.",
    points: [
      [0, "Understand", "Look for patterns in reliable records and ask what is making attendance difficult.", "Check the views of students, families and staff. Distinguish an individual concern from a school-wide pattern."],
      [0, "Prevent", "Make belonging and engagement part of the strategy.", "Positive contact, clear routines and accessible work support attendance. Agree who notices changes and who follows up with families."],
      [23, "Respond", "Use the agreed procedures for monitoring, early contact, additional support and referral.", "Record actions and review attendance alongside participation. A school should not wait for a reporting threshold before offering help."]
    ],
    example: "A returning student might need a quiet welcome, one essential catch-up task and a named person to check in with that week."
  },
  "toolkit": {
    "lead": "The Data Protection Commission’s toolkit applies the GDPR and the Data Protection Act 2018 to schools. The student is the data subject. Decisions about their information must take account of their best interests and evolving capacity.",
    "points": [
      [
        14,
        "Purpose and accountability",
        "Establish the lawful basis, define the purpose and limit the data collected. Explain the use clearly and keep the record accurate, secure and only as long as required.",
        "Health information needs an additional Article 9 condition. Before a new digital service processes student data, the school assesses risk and checks its arrangements with the provider. A likely high risk requires a prior Data Protection Impact Assessment."
      ],
      [
        50,
        "Subject access requests",
        "An oral request can be valid. Record receipt and refer immediately. The usual response period is one month.",
        "The school verifies identity and authority, locates relevant information and considers the child’s own rights, third-party information and necessary redactions."
      ],
      [
        39,
        "A report sent to the wrong parent",
        "Contain the disclosure and notify the responsible person immediately. The controller records the incident and assesses the likelihood and severity of harm.",
        "The controller considers DPC notification under Article 33 and communication to individuals under Article 34. The toolkit’s school example is on PDF pp. 38–40. The deck also draws on the DPC’s companion guidance and the GDPR."
      ]
    ],
    "example": "A quiz designed to reveal a common misconception may work with anonymous responses. To track individual progress I need a justified purpose, an approved system and restricted access."
  },
  "admissions-act": {
    lead: "The Education (Admission to Schools) Act 2018 sets the statutory framework for how schools publish and apply admission arrangements.",
    points: [
      [0, "Policy", "Schools set out the process and applicable selection criteria in a published policy.", "Read the school’s admission policy with the annual notice for the relevant intake. Dates and the number of places may vary."],
      [0, "Fairness", "Use published criteria when demand exceeds available places.", "Avoid giving informal assurances about admission. Direct individual questions to the school’s designated process."],
      [0, "Decisions", "Formal decisions and review arrangements belong to the relevant school authorities.", "This link opens the enacted Act. Check current legislation and the applicable school arrangements for a particular case."]
    ],
    example: "If a family asks about a special class, I’d help them locate the current admission notice and the contact who can explain the required documentation."
  },
  "data-act": {
    lead: "The Data Protection Act 2018 complements the GDPR in Ireland and establishes the Data Protection Commission’s statutory role.",
    points: [
      [0, "Framework", "Read the Act alongside the GDPR and current guidance relevant to schools.", "A particular use of data needs a specific purpose and appropriate lawful basis. The teacher follows agreed school procedures."],
      [0, "Rights", "Personal information must be handled with regard to the individual’s rights.", "Direct requests about access or correction promptly to the appropriate school contact. Secure the relevant records."],
      [0, "Accountability", "The school needs to be able to explain and demonstrate how it handles data.", "Keep information on approved systems, restrict access and report concerns promptly. Use the current legal text for a live decision."]
    ],
    example: "Before sharing assessment information, identify the recipient, the purpose and the minimum detail required."
  },
  "sen-2017": {
    lead: "The 2017 guidelines explain how schools can organise additional teaching around identified needs. Read them alongside the updated post-primary guidance.",
    points: [
      [0, "Classroom", "Subject teachers take responsibility for learning in their own lessons.", "Differentiate the task, observe participation and share what has helped with the special education teacher."],
      [0, "Planning", "A support plan connects the barrier, the target and the teaching response.", "Draw on assessment, work samples, parents and the student’s experience. Name the person responsible for each action."],
      [30, "Personal goals", "Use the learner’s interests and agree a goal they understand.", "Return to the same skill in a new context. Record both progress and the amount of prompting needed."]
    ],
    example: "A student who follows rugby could compare scoring rates. Next, ask them to interpret a similar table of rainfall data without prompting."
  },
  "set-2017": {
    lead: "Circular 0014/2017 introduced a model for allocating special education teaching resources to post-primary schools. It explains the background to provision.",
    points: [
      [0, "School allocation", "The model provides teaching resources to a school based on its profile.", "A school allocation cannot be read as a timetable of individual entitlements. Check current allocation arrangements for operational decisions."],
      [0, "Priority", "The students with the greatest needs should get the greatest support.", "Review the effect of provision across the timetable. Frequent withdrawal from a valued subject can create a new barrier."],
      [0, "Deployment", "Coordinate subject teaching and additional teaching around the same priorities.", "Agree what will happen in class, in a small group and in the next review. Use the updated guidelines when planning now."]
    ],
    example: "Two teachers identify a difficulty reading scales. They agree who will teach it explicitly and how they will check its use during a practical."
  },
  "sse-circular": {
    lead: "Circular 0084/2026 sets out the next phase of school self-evaluation. Make improvement part of the annual work of teaching and reviewing progress.",
    points: [
      [0, "Annual review", "Identify where improvement is needed and what success would look like this year.", "A longer project can continue across years. Use the annual review to decide which actions to retain or revise."],
      [0, "Evidence", "Use the experience and work of learners to test whether an action is effective.", "A record of staff training shows what took place. Samples of student work can show whether teaching and learning changed."],
      [0, "Planning", "Distinguish the annual review from the three-year DEIS planning cycle.", "Apply the arrangements for the particular school. The subject department should be able to describe its contribution to the school priority."]
    ],
    example: "If the priority is independent learning, agree what an independent attempt looks like. Compare early and later work and ask students which supports helped."
  },
  "literacy-strategy": {
    lead: "Ireland’s 2024–2033 strategy puts literacy, numeracy and digital literacy across the curriculum. Every subject teaches particular ways of understanding and communicating.",
    points: [
      [15, "Literacy", "Teach the language students need to reason in your subject.", "Model the difference between describing a pattern and explaining it. Give a sentence starter, then remove it as confidence grows."],
      [17, "Numeracy", "Use numbers and representations to make everyday decisions.", "Ask students to estimate first, check units and explain whether a result makes sense in context."],
      [17, "Digital literacy", "Evaluate information and communicate responsibly using digital tools.", "Examine who produced a graph, what data they selected and how the scale influences the conclusion."]
    ],
    example: "Show two headlines about the same temperature data. Have students inspect the axes, compute the change and write the most defensible headline."
  },
  "dey-testing": {
    lead: "Circular 0023/2026 guides post-primary schools in choosing, administering and interpreting assessments. Start with a clear educational question.",
    points: [
      [2, "Purpose", "Reasoning, attainment and diagnostic assessments answer different questions.", "A literacy result may indicate a specific obstacle to accessing a Science question. Avoid drawing a broad conclusion about ability from it."],
      [4, "Conditions", "Check the consent arrangements and the qualifications required for that instrument.", "Consult the current instrument list and publisher’s manual. Administration, scoring and interpretation may require different expertise."],
      [7, "Interpretation", "Read the result alongside other evidence about the learner.", "Consider prior learning, language, the conditions on the day and the uncertainty in a score. Share relevant information through agreed channels."]
    ],
    example: "Before changing the level of Maths work, compare a language-heavy problem with an equivalent diagram and ask the learner to explain their method."
  },
  "dey-instruments": {
    lead: "This companion list to Circular 0023/2026 helps a school locate an appropriate assessment instrument and check what it measures.",
    points: [
      [4, "Reading", "Identify the reading skill and age group before selecting a test.", "Check the particular edition and reference group. Two tests of reading can emphasise very different demands."],
      [5, "PPAD-E", "Find the entry for the Post-Primary Assessment and Diagnosis – English battery.", "Consult the manual for testing windows, the mix of individual and group tasks and how to interpret the resulting profile."],
      [8, "Alternatives", "Other reading instruments have their own purposes and administration requirements.", "Being listed does not make an instrument suitable for every learner. Check the manual, qualifications and language demands with the support team."]
    ],
    example: "If a student reads accurately but very slowly, ask which part of the assessment can distinguish fluency from comprehension."
  },
  "inspection-guide": {
    lead: "The inspection guide explains how the Inspectorate evaluates schools, gathers evidence and provides feedback. The process depends on the type of inspection.",
    points: [
      [0, "Scope", "Identify whether the focus is a subject, a specific area of provision or the whole school.", "The inspection model affects who is involved, what inspectors examine and how findings are reported."],
      [0, "Evidence", "Inspectors can draw on lessons, students’ work, conversations and relevant school records.", "Be ready to explain what students are learning, why the task is suitable and how you know who needs more support."],
      [0, "Follow-up", "Use the strengths and recommendations to inform school and department improvement.", "Agree a concrete action, a person responsible and a way to see its effect on learning. Review with colleagues."]
    ],
    example: "Show an early solution, the feedback given and the student’s independent second attempt. Explain the decision you made for the next lesson."
  },
  "junior-framework": {
    lead: "Chapter 5 of the 2015 Framework explains how formative and summative assessment complement each other. Use the current circular for operational arrangements.",
    points: [
      [37, "Purpose", "Both forms of assessment support learning.", "Plan opportunities for students to demonstrate understanding, practical skills and application across a range of tasks."],
      [38, "Formative use", "Interpret responses in relation to the intended learning.", "Figure 3 connects planning, teaching, review and reporting. Students can also give teachers feedback on their progress."],
      [39, "Summative judgement", "Use a body of evidence to judge achievement at a point in time.", "Written tests can also inform the teaching that follows. Plan time for students to consider and use feedback."]
    ],
    example: "The class test records attainment. A second question with different numbers shows whether the student can now apply the method without the worked solution."
  },
  "platforms": {
    lead: "Circular 0074/2020 addresses continuity of learning through agreed communication and teaching platforms. It was written in the context of school disruption.",
    points: [
      [0, "Consistency", "Students and families need a predictable way to find teaching and communicate.", "Agree where materials, submissions and feedback belong. Avoid requiring a new service for each subject."],
      [0, "Access", "Find out who can use the platform and where access breaks down.", "Device sharing, connectivity and accessibility can limit participation. Coordinate an alternative with the school."],
      [0, "Contact", "Plan for interaction, teaching and feedback as well as sending work.", "Use approved channels and the school’s current privacy and safeguarding arrangements. Follow up unexplained gaps in participation."]
    ],
    example: "Post a short worked example and a single problem in the agreed location. Check submissions and arrange an accessible equivalent for anyone unable to connect."
  },
  "schoolbooks": {
    lead: "The 2025/26 guidance explains the post-primary schoolbooks scheme for that school year. It covers provision, spending and school management of materials.",
    points: [
      [0, "Scope", "Check which students and materials are covered for the year in the document.", "The scheme distinguishes books and core classroom resources from other purchases. Use current guidance before making commitments."],
      [0, "Planning", "Coordinate subject requirements with the school’s ordering process.", "Review existing stock and accessibility, identify what is essential and allow time for delivery."],
      [0, "Stewardship", "The school manages purchasing, distribution, records and reuse.", "Clarify the arrangements for collecting reusable resources. Direct individual concerns to the appropriate school contact discreetly."]
    ],
    example: "Before requesting a new Maths text, check whether the existing stock covers the course and whether students can access suitable formats."
  },
  "sse-first": {
    lead: "Circular 0040/2012 introduced the first post-primary school self-evaluation cycle. It explains the early focus on literacy, numeracy and school improvement.",
    points: [
      [0, "Focus", "Schools looked at teaching and learning in agreed priority areas.", "Locate literacy and numeracy in specific subject tasks. A student interpreting a graph may need both."],
      [0, "Evidence", "Schools established a picture of current practice before selecting targets.", "Use several sources, such as assessment information, student views and examples of work."],
      [0, "Plan", "A self-evaluation report and improvement plan connected findings to actions.", "Use this circular to interpret older records. Check the latest circular before describing present requirements."]
    ],
    example: "When reading a Cycle 1 report, underline the baseline, the intended gain and the measured result in three different colours."
  },
  "sse-second": {
    lead: "Circular 0040/2016 describes the second self-evaluation cycle and how schools build on their earlier work to improve teaching and learning.",
    points: [
      [0, "Review", "Evaluate what changed during the first cycle.", "A completed activity may have had little effect on learning. Examine evidence before deciding to retain it."],
      [0, "Priorities", "Identify aspects of teaching and learning that need attention in this school.", "Use the quality framework to describe effective practice, then select a manageable area for improvement."],
      [0, "Implementation", "Agree actions across the school and revisit progress during the cycle.", "Read later circulars for changes to the timeline and current arrangements."]
    ],
    example: "A department keeps its vocabulary routines but checks whether students can now use the words accurately in explanations of unfamiliar graphs."
  },
  "sse-2020-circular": {
    lead: "Slide 21 reproduces the 2020 update to the SSE timetable. The second cycle was extended to June 2021 during school disruption.",
    points: [
      [21, "Source", "This is an extract in a presentation about leading an online school.", "Use it to understand the timeline. Consult the complete circular if you need the full wording of the arrangements."],
      [21, "Extension", "The revised end date gave schools more time for existing priorities.", "A report covering this period may refer back to a priority selected in an earlier school year."],
      [21, "Context", "Changing circumstances affected what evidence a school could collect.", "Later circulars changed the timetable again. Do not rely on this slide for current SSE requirements."]
    ],
    example: "On a timeline of school reports, mark the extension before comparing the date of the original target with the review date."
  },
  "sse-2021-circular": {
    lead: "Circular 0033/2021 explains Inspectorate engagement during 2021/22 and the continuation of existing self-evaluation arrangements to June 2022.",
    points: [
      [0, "Continuity", "Schools could continue the improvement work already under way.", "Read a 2021/22 plan in the context of disruption, re-engagement and the priorities emerging from the school community."],
      [0, "Engagement", "Inspection and advisory work supported schools as education continued to adapt.", "Distinguish advice about school development from findings of a particular inspection."],
      [0, "Timeline", "June 2022 marks the boundary with the following SSE phase.", "Compare this document with the 2022 guidance and then check the current arrangements before an interview."]
    ],
    example: "When asked why a priority continued for several years, explain what changed in students’ circumstances and what evidence informed the next action."
  },
  "wellbeing": {
    lead: "The Wellbeing Policy Statement and Framework for Practice places wellbeing in daily school life, teaching, relationships and support systems.",
    points: [
      [0, "Environment", "A safe, welcoming culture influences belonging and readiness to learn.", "Listen to students about transitions, public correction and places or routines that cause difficulty."],
      [0, "Curriculum", "Teaching and learning can strengthen agency, connection and confidence.", "Provide opportunities to experience success, contribute to a group, make decisions and recover after an error."],
      [0, "Systems", "Policy, planning, relationships and partnerships support consistent action.", "Know the referral route, work with colleagues and families, and review whether students actually experience the intended support."]
    ],
    example: "Ask a learner who avoids group work which role would help them contribute. Agree a role, observe participation and check back privately."
  },
  "sse-steps": {
    lead: "The 2022–2026 Next Steps guidance sets out a cycle of enquiry, action and review, including reflection on the impact of the pandemic.",
    points: [
      [0, "Identify", "Choose a focus and gather evidence from more than one perspective.", "Use a specific question. Examine work samples and student views alongside assessment information."],
      [0, "Judge", "Analyse the evidence, make judgements and write the report and improvement plan.", "Compare current practice with relevant standards. Agree a target and specify what teachers will do."],
      [0, "Act", "Implement the plan, monitor actions and evaluate impact.", "The final steps are the classroom work and the review. Use the subsequent circular for the phase after June 2026."]
    ],
    example: "If students struggle to explain calculations, model one explanation approach across classes, compare later examples and ask students what changed."
  },
  "laos": {
    lead: "The Inspectorate’s post-primary framework sets out effective and highly effective practice. The assessment standards cover what students can explain, what teachers do with evidence and how colleagues reach consistent judgements.",
    points: [
      [28, "Learner experience", "Can students evaluate their own progress?", "Invite a student to identify a strength and an area for development in a recent piece of work."],
      [31, "Individual practice", "Plan formative and summative assessment and involve students in developing success criteria.", "Use oral and written feedback to agree a strategy for improvement. Adapt the assessment to the learner and keep useful records."],
      [34, "Collective practice", "Develop a consistent approach to assessment across the school.", "Discuss what counts as evidence in student work and how a shared approach to feedback can support improvement."]
    ],
    example: "In a departmental review, compare two anonymous explanations of gradient. Agree what distinguishes a calculation from a convincing interpretation, then use that distinction in the next common assessment."
  },
  "jc-maths": {
    lead: "Junior Cycle Maths connects fluency, understanding, reasoning and problem-solving. The unifying strand runs through every area of the course.",
    points: [
      [0, "Content", "Number, Geometry and Trigonometry, Algebra and Functions, and Statistics and Probability organise the subject content.", "Look for connections across strands. A table of measurements can lead to a graph, a formula and a discussion of error."],
      [0, "Reasoning", "Students should be able to explain, justify and connect methods.", "Read the action verb in the learning outcome. Calculating correctly is only part of the evidence when the verb is justify."],
      [0, "Assessment", "Use tasks that show both how the student thinks and what they can calculate.", "Check the separate assessment guidelines for the mathematical investigation and statistical investigation."]
    ],
    example: "Give students two mobile plans. Ask them to represent each, identify where the costs coincide and defend a recommendation for different users."
  },
  "jc-science": {
    lead: "Junior Cycle Science combines scientific knowledge with investigating, using evidence and considering science in society. The Nature of Science strand connects the course.",
    points: [
      [0, "Knowledge", "The contextual strands are Physical, Chemical, Biological, and Earth and Space.", "Plan a content outcome alongside an investigation or evaluation skill. One experiment can address both."],
      [0, "Enquiry", "Students learn to ask a testable question, plan, gather evidence and analyse it.", "Discuss fair comparisons, measurement quality and safety. Ask what could explain an unusual result."],
      [0, "Communication", "A conclusion should refer to evidence and acknowledge limitations.", "Students also evaluate information about a science-related issue. Check the source, the claim and how strongly the evidence supports it."]
    ],
    example: "Compare how well two materials insulate warm water. Ask which variables to control, what to graph and whether the results justify a recommendation."
  },
  "lc-physics": {
    lead: "The Leaving Certificate Physics specification introduced in 2025 integrates the nature of science with four content strands and an investigation.",
    points: [
      [0, "Four strands", "Connect motion and forces, waves and energy transfer, fields, and modern physics.", "Use diagrams, mathematical models and physical evidence together. Ask students to state the assumptions behind the model."],
      [0, "Practical work", "Develop the skills of planning, measuring, analysing uncertainty and evaluating results.", "Build independence over time. Give students decisions to make about variables, equipment and the quality of their data."],
      [0, "Assessment", "The course includes a Physics in Practice Investigation and a written examination.", "Check the applicable assessment brief and conditions for the cohort. Preserve each student’s ownership of the work."]
    ],
    example: "Measure a pendulum’s period at several lengths. Ask why timing multiple swings helps and how a graph could test the proposed relationship."
  },
  "lca-maths": {
    lead: "LCA Mathematical Applications develops practical mathematical competence through planning, everyday contexts, life skills and work.",
    points: [
      [0, "Four modules", "The revised course moves through planning, the world around the learner, life skills and work.", "Start with a decision students recognise. Identify the number, measure or data skills that would let them make it well."],
      [0, "Application", "Students should select and carry out methods that fit a real situation.", "Build in estimation and checking. Ask what a calculator answer means, including the units and whether rounding is sensible."],
      [0, "Evidence", "Check each module’s key assignments when planning learning and collecting evidence.", "Plan how each learner will demonstrate their contribution, including when a project is collaborative."]
    ],
    example: "Cost a class outing. Compare quotes, include fixed and per-person charges, and explain what changes if five fewer people travel."
  },
  "maths-hol-draft": {
    lead: "The August 2026 Higher and Ordinary Level consultation draft proposes a new balance between a written examination and mathematical investigation. These are proposals.",
    points: [
      [0, "Working mathematically", "The unifying strand connects subject knowledge with reasoning, modelling and problem-solving.", "Compare how the two levels express the intended learning. Check examples of the depth of reasoning expected."],
      [64, "Assessment", "The draft proposes a 40% additional assessment component alongside a 60% written examination.", "Separate your view of the educational value of investigation from your view of assessment weighting, fairness and reliability."],
      [65, "Investigation", "Read the proposed task conditions, including how students work with data.", "Page 69 also illustrates evaluation of a generalisation. Check later decisions before quoting any proposal as an exam rule."]
    ],
    example: "Ask students to model a pricing plan, change an assumption and defend the revised conclusion. Discuss how you would verify individual understanding."
  },
  "maths-fl-draft": {
    lead: "The August 2026 Foundation Level consultation draft sets out proposed learning outcomes and how students might demonstrate practical mathematical reasoning.",
    points: [
      [0, "Purpose", "Build understanding through meaningful applications of number, algebra and data.", "Check the Foundation outcomes directly. Avoid planning by shortening a Higher Level exercise and assuming it fits."],
      [36, "Assessment", "The draft sets out a written examination and an additional component involving investigation.", "Use the Foundation table for the proposed weightings. Distinguish the consultation text from the arrangements for current students."],
      [37, "Data", "Interpret information, make a decision and explain the evidence behind it.", "A useful teaching sequence moves from reading a value to comparing options and judging what the data can establish."]
    ],
    example: "Give a class a timetable and fares. Ask which option meets a deadline, what it costs and what changes if the first service is missed."
  },
  "primary-mathematics-toolkit": {
    lead: "The Primary Mathematics Toolkit directory links a strand unit to supporting materials. Use it to find the thinking behind a First Year student’s method.",
    points: [
      [0, "Locate", "Choose the relevant strand unit, such as sets and operations or fractions.", "Narrow the question. A student who can calculate with fractions may still find equivalence difficult to explain."],
      [0, "Concepts", "Open the concepts material to see the mathematical relationships involved.", "Check the language, representations and strategies that students may bring from primary school."],
      [0, "Progression", "Use the continuum to identify a useful next step.", "Treat the descriptions as evidence to look for. Students can show different levels of understanding across tasks."]
    ],
    example: "Before revising division, look up sets and operations. Ask students to show both sharing equally and finding how many groups fit."
  },
  "pmc-sets-concepts": {
    lead: "This sheet explains the ideas behind sets and operations, including the relationships between operations, flexible strategies and estimating an answer.",
    points: [
      [0, "Meaning", "The same operation can represent several situations.", "Division can describe sharing among known groups or counting how many groups of a given size fit. Draw both."],
      [0, "Structure", "Use relationships between operations to explain and check methods.", "Connect an array to repeated groups, multiplication and related division facts. Ask what each number counts."],
      [0, "Reasonableness", "Estimate before accepting a calculated answer.", "A rule based on whole numbers can fail with fractions. Use examples that expose the hidden assumption."]
    ],
    example: "Ask whether multiplying always makes a number bigger. Compare multiplying 12 by 3, 1 and one half using diagrams."
  },
  "pmc-sets-continuum": {
    lead: "The continuum describes how pupils’ thinking about sets and operations develops. Look for strategies and explanations as well as answers.",
    points: [
      [0, "Observe", "Notice whether the learner counts objects individually, groups them or uses known relationships.", "Invite a demonstration with counters or a sketch. A written answer alone can hide a productive method."],
      [0, "Reason", "Ask how the student chooses an operation and checks the result.", "Compare strategies and encourage explanations that use structure, such as doubling or decomposing a number."],
      [0, "Extend", "Identify one next step that builds on the strategy already in use.", "Give a related problem in a fresh context. Check whether the learner recognises the relationship independently."]
    ],
    example: "For 18 × 5, compare five groups of 18 with half of 18 × 10. Ask when the second strategy is useful."
  },
  "oide-connections": {
    lead: "Oide’s guide connects the primary and post-primary Maths curricula. First Year planning starts with what students already understand and how they express it.",
    points: [
      [0, "Trace back", "Find the relevant Junior Cycle outcome and the related primary content.", "Look at the underlying concepts and processes. A familiar topic name may conceal a new level of reasoning."],
      [0, "Elicit", "Ask students to demonstrate a familiar method before introducing new notation.", "Use words, equipment, diagrams and examples to identify the connection between their method and yours."],
      [0, "Bridge", "Make the link to the next mathematical idea explicit.", "Plan for differences in experience. Extend students who can justify a relationship and support those who still need a representation."]
    ],
    example: "Build rectangles with tiles, list factor pairs and connect the diagram to the algebraic area model used for multiplying binomials."
  },
  "ty": {
    lead: "The TY Programme Statement puts student development at the centre of programme design. Plan experiences, gather evidence and help students reflect on change.",
    points: [
      [0, "Student dimensions", "Consider personal growth, being a learner, civic and community engagement, and career exploration.", "A project can serve several dimensions. Decide in advance what growth students should notice and be able to describe."],
      [0, "Curriculum", "Coordinate components, teaching and assessment, recognising learning and programme renewal.", "Look across the whole year for balance. Involve students in decisions and leave opportunities to try unfamiliar roles."],
      [0, "Reflection", "Use feedback, dialogue and portfolio evidence to help students recognise progress.", "Ask what the learner can now do, which experience changed their thinking and what they intend to try next."]
    ],
    example: "Teams survey energy use in school, model a saving and present a recommendation. Each student saves one graph and explains a decision they influenced."
  },
  "dimensions": {
    lead: "The TY Student Dimensions poster gives four ways to discuss growth. Use it to turn an activity list into a conversation about learning.",
    points: [
      [0, "Personal growth", "Ask what changed in confidence, responsibility or relationships.", "Invite the student to identify a moment when they took initiative or managed a setback."],
      [0, "Being a learner", "Identify a skill the student developed and how they learned it.", "Ask for one piece of evidence and a second situation where the same strategy would help."],
      [0, "Community and careers", "Distinguish contributing to the community from exploring future pathways.", "A work placement or community project can contribute to both. Ask whom the work helped and which role the student learned about."]
    ],
    example: "After organising an event, ask each student to choose the dimension where they grew most and explain their evidence."
  },
  "reporting": {
    lead: "Ongoing reporting is a conversation about learning. Students and families should know what is going well, what needs attention and what to do next.",
    points: [
      [6, "Evidence", "Refer to something the student has actually demonstrated.", "Choose a recent piece of work and relate it to a learning intention. Avoid vague comments about general ability."],
      [6, "Dialogue", "Invite students to reflect on their progress and explain their next step.", "Use student-friendly language. A parent should be able to understand the advice without knowing the course terminology."],
      [5, "Continuity", "Connect everyday feedback, conversations and written reports.", "Revisit earlier advice at the next opportunity. A later work sample can show whether the feedback changed anything."]
    ],
    example: "Your graph has a consistent scale. Next time, include the units on both axes and use two plotted points to describe the change."
  },
  "workshop-1_designed-slides_en.pdf": {
    lead: "The first NCCA workshop separates the purpose of learning from the activity used to teach it.",
    points: [
      [5, "Intention", "State the intended learning and why it matters.", "Explain the thinking students are expected to develop."],
      [7, "Criteria", "Agree what successful work will show.", "Make the intended standard visible through an example."],
      [9, "Participation", "Discuss specific criteria with the class.", "Invite students to apply the same criteria to their own attempts."]
    ],
    example: "Students compare two graphs of the same data and decide which scale better communicates the change."
  },
  "workshop2_designed-slides-en.pdf": {
    lead: "Effective questioning depends on how a question is framed, who has time to respond and how the teacher uses the answer.",
    points: [
      [5, "Evidence", "Identify the understanding the question should uncover.", "A plausible incorrect answer can help reveal an assumption."],
      [8, "Participation", "Allow everyone time to think before inviting contributions.", "Pair discussion gives students an opportunity to rehearse an explanation."],
      [9, "Response", "Follow up on the reasoning.", "Invite another explanation or a counterexample before resolving the issue."]
    ],
    example: "Ask whether a rectangle with a greater perimeter must have a greater area. Invite students to challenge the claim with measurements."
  },
  "workshop-3-slides_en.pdf": {
    lead: "The NCCA slides connect the quality of the work, the intended standard and the action a student can take next.",
    points: [
      [5, "Direction", "Make the goal and the present quality of the work clear.", "Identify the particular change most likely to improve this attempt."],
      [7, "Dialogue", "Use oral feedback while the student is working.", "Ask the learner to explain what they will revise."],
      [13, "Follow-through", "Provide time for students to make the improvement.", "Check their response against the criterion and review a subsequent task."]
    ],
    example: "A student has an accurate table but a weak conclusion. Ask which two measurements justify the claim, then invite a revised conclusion."
  },
  "workshop4_designed-slides-en.pdf": {
    lead: "Reflection becomes useful when students can explain how they learned, assess their progress and decide what to try next.",
    points: [
      [4, "Metacognition", "Help students recognise the strategies they used.", "Ask them to identify a decision that changed their understanding."],
      [7, "Self-assessment", "Make the criteria explicit before asking for a judgement.", "Invite students to justify their evaluation with evidence from their own work."],
      [11, "Modelling", "Demonstrate the process of reflecting on an attempt.", "Think aloud about a revision and explain how you decided on it."]
    ],
    example: "After factorising, ask which feature of the expression suggested a particular method and how the student checked the result."
  },
  "jan07_asessment_for_learning.pdf": {
    lead: "This 2007 NCCA article uses a Junior Cycle History assignment to illustrate how a teacher translates a professional judgement into advice for a student.",
    points: [
      [1, "Shared criteria", "Make the intended learning explicit before evaluating the work.", "The same evidence can be used to identify both achievement and a point for development."],
      [2, "Feedback to the learner", "Acknowledge a precise strength before prompting revision.", "Questions direct attention to a criterion the student has only partly addressed."],
      [2, "Commentary for colleagues", "Professional analysis and a student-facing prompt have different audiences.", "A full analysis of the work can inform one concise question that leaves the thinking with the student."]
    ],
    example: "Professional judgement in Maths might identify confusion between a final value and a change. The prompt to the student might simply be “How much was in the tank at the start?”"
  },
  "review-meeting_en.pdf": {
    lead: "A Subject Learning and Assessment Review meeting develops a shared understanding of standards through discussion of samples of student work.",
    points: [
      [2, "Before", "Use the Features of Quality to make a provisional judgement.", "Be ready to point to evidence in the work that supports your choice of descriptor."],
      [3, "During", "Compare judgements with colleagues using the published criteria.", "Where a sample appears to sit between descriptors, discuss how well the work as a whole fits each one."],
      [4, "After", "Review your own provisional judgements in light of the discussion.", "Adjust judgements where warranted and use the discussion to improve feedback. The facilitator reports the outcomes to the principal."]
    ],
    example: "In Science, two reports may both contain accurate tables. Compare how convincingly each student evaluates the evidence and justifies a conclusion."
  },
  "scl1l2lp-assessment-guidelines_en.pdf": {
    lead: "These guidelines concern Senior Cycle Level 1 and Level 2 Learning Programmes. They explain the relationship between ongoing assessment and the portfolio used for certification.",
    points: [
      [4, "Evidence", "Select evidence that demonstrates the learning outcomes.", "A portfolio can support reflection during learning and an overall judgement for certification."],
      [7, "Validation", "Internal and external validation support fair and consistent assessment.", "Apply the programme criteria when reviewing evidence of achievement."],
      [13, "Progression", "Use the progression continuum to guide formative assessment.", "Record what the student can do, in what context and with what level of support."]
    ],
    example: "In practical numeracy, compare two samples of a student making a purchase. Record how the student selected the coins and what prompting was needed."
  },
  "assessment_in_the_primary_school_curriculum_guidelines_for_schools.pdf": {
    lead: "This earlier NCCA primary guide illustrates assessment for learning and assessment of learning. It provides background for transition work with First Years.",
    points: [
      [9, "Purpose", "The way evidence is used determines the purpose of the assessment.", "A conversation about a strategy can inform immediate feedback. A review of achievement over time serves another purpose."],
      [46, "Teacher-designed tasks", "Written, oral and practical tasks can reveal different aspects of understanding.", "Match the response required to the particular knowledge or skill you want to examine."],
      [68, "Selection", "Consider suitability for the learner and for the purpose.", "Review the demands a task places on language, reading and written expression."]
    ],
    example: "At the start of First Year, ask a student to model equivalent fractions, explain the model orally and then express the same relationship symbolically."
  },
  "feedback": {
    lead: "Formative feedback helps a student recognise what already meets the criteria, identify a specific improvement and act on it while the work is still in progress.",
    points: [
      [6, "Specificity", "Identify the successful feature of the work.", "General praise gives the student little information about the strategy worth repeating."],
      [9, "Level of support", "Choose a reminder, a scaffold or an example.", "Begin with the least support that enables this student to move forward. Leave the reasoning and the revision with the student."],
      [12, "Response", "Plan time for students to use the feedback.", "Look at the revised work and listen to the student’s explanation. A new task gives further evidence of independence."]
    ],
    example: "On a distance–time graph, ask how far the person travelled in the specified ten seconds. Follow with a tank-filling graph and listen for a rate expressed in litres per minute."
  },
  "clare-avoidance": {
    lead: "This local guide helps schools respond to school avoidance through a trusted relationship, family contact and a return plan the young person helps shape.",
    points: [
      [12, "Contact", "Agree a trusted adult who can coordinate contact and reduce uncertainty.", "A single point of contact helps the family and student receive consistent messages. Share relevant information through the school’s support arrangements."],
      [13, "Voice", "Ask which parts of the school day feel most difficult and what would make return manageable.", "The answer may concern the entrance, a transition, missed work or a social situation. Identify the specific barrier."],
      [0, "Review", "Agree a manageable first step and a time to review it with the team.", "Watch attendance and participation. A learner may be back in the building while still struggling to engage in particular lessons."]
    ],
    example: "Welcome the student quietly, provide one achievable starting task and agree with the support team how missed work will be prioritised."
  },
  "neps-attendance": {
    lead: "NEPS recommends early, coordinated support when attendance becomes difficult. Understand the reasons, involve the family and plan a supported return.",
    points: [
      [7, "Early action", "Notice patterns and raise concerns through the school’s agreed process.", "Dates, subjects and transitions may suggest questions to explore. Avoid assuming that the pattern tells you the reason."],
      [39, "Prevention", "A predictable, welcoming classroom can reduce the stress of attending.", "Explain changes in advance and provide a clear starting routine. Avoid drawing public attention to a student’s absence on return."],
      [39, "Support", "Match support to the learner’s needs and monitor how it is working.", "Agree roles with the support team, family and student. Consider both attendance and the student’s experience once present."]
    ],
    example: "A student dreads being asked about missed homework. Arrange a private check-in and a short catch-up plan so they can join today’s learning."
  },
  "cognitive-load-guide": {
    lead: "When working memory is overloaded, students can lose the thread of a new method. Manage unnecessary demands while keeping the reasoning visible.",
    points: [
      [0, "Prior knowledge", "Find out which steps are already secure before introducing a complex task.", "An expert sees a familiar pattern where a beginner may see several separate decisions. Teach missing prerequisites explicitly."],
      [27, "Split attention", "Put explanations beside the diagram or step they explain.", "Reduce unnecessary searching between a question, a diagram and a distant key. Remove information that competes for attention."],
      [0, "Independence", "Model the method, move to partially completed examples and withdraw prompts.", "Check independent performance before increasing complexity. Support that is useful to a novice may become redundant later."]
    ],
    example: "Place each length beside its side of a triangle. Model choosing a ratio, leave the substitution to the learner and then remove the prompts."
  },
  "dcd-secondary": {
    lead: "Dyspraxia/DCD Ireland offers practical ways to reduce coordination and organisation demands so a student can show subject knowledge.",
    points: [
      [1, "Writing", "Reduce copying and help the student organise work on the page.", "Provide a partly prepared diagram, space for each step or an appropriate digital option. Ask which format actually helps."],
      [3, "Organisation", "Make the sequence and equipment requirements visible.", "Use a short checklist and a consistent location for materials. Allow time to prepare and pack away."],
      [6, "Practical tasks", "Check how the student handles equipment in Maths and Science.", "Plan safe access with the student and support team. Adapt tools or timing where appropriate and retain meaningful participation."]
    ],
    example: "Give a student a prepared grid and a choice of tools. Assess how they select a scale, plot points and explain the relationship."
  },
  "ncse-handwriting": {
    lead: "NCSE’s universal approaches consider comfort, access and the purpose of writing. A student’s handwriting can mask what they understand.",
    points: [
      [30, "Comfort", "Ask about fatigue, pain, positioning and what the learner finds helpful.", "Observe how writing changes over time. Review the desk, materials, pace and amount of copying with the learner."],
      [31, "Alternatives", "Choose a suitable way to record learning when handwriting is a barrier.", "A typed explanation, diagram or oral response can give evidence of understanding where extended handwriting is incidental."],
      [0, "Purpose", "Separate practice of handwriting from assessment of subject knowledge.", "Agree what the task is intended to show. Check whether the adaptation makes participation easier and supports independence."]
    ],
    example: "For a practical, supply a results table. The learner records measurements and explains the pattern without spending the lesson ruling columns."
  },
  "inclusion-review": {
    lead: "Winter and O’Raw’s 2010 research review for NCSE examines what makes inclusion work in schools. Placement alone tells us little about participation.",
    points: [
      [0, "Meaning", "Ask whether learners belong, participate and make progress.", "Examine social experiences alongside access to curriculum and learning. The accounts of students and families matter."],
      [0, "Whole school", "Leadership, shared expectations and teacher collaboration shape inclusive practice.", "A timetable can either enable or prevent joint planning. Check how teachers exchange information and review support."],
      [0, "Classroom", "Adapt teaching to individual differences and evaluate the impact.", "This is a research review from 2010. Pair its findings with current guidance when discussing school procedures."]
    ],
    example: "During a shared Science lesson, observe who handles the equipment, offers a prediction and explains the result. Review barriers with the learner."
  },
  "model": {
    lead: "This document describes how pilots and existing services worked together in Dublin’s North East Inner City. Its arrangements belong to that local context.",
    points: [
      [0, "Partnership", "City Connects and the multidisciplinary team pilot sit alongside established supports.", "The document considers links with Home School Community Liaison and the School Completion Programme. Check which services actually operate locally."],
      [0, "Coordination", "Clarify who identifies needs, coordinates action and follows up.", "Families can otherwise face repeated requests for the same information. Agree a contact point and use appropriate information-sharing arrangements."],
      [0, "Transfer", "The wider lesson is to connect classroom observations to coordinated support.", "Avoid claiming every school has this team. Describe your own school’s referral route and what you contribute to a review."]
    ],
    example: "Bring a concise observation to the support team, agree one classroom action and report whether it improved participation at the next review."
  },
  "erc-pisa-maths-2022": {
    "lead": "In the Irish PISA 2022 survey, fear of failing Maths was more common than feeling very nervous when solving a problem. The distinction matters when planning support.",
    "points": [
      [
        86,
        "What are students worried about?",
        "In Ireland, 61.2% reported anxiety about failing Maths and 34.1% reported feeling very nervous solving problems.",
        "Table 6.5 separates worry about grades, lessons, homework and problem solving. Ask which situations cause concern for the particular student."
      ],
      [
        87,
        "Has the picture changed?",
        "Ireland’s average score on the maths anxiety index rose from 0.11 in 2012 to 0.21 in 2022.",
        "These figures are index scores. The report also identifies differences between groups. Ask students about their experience individually."
      ],
      [
        88,
        "Where might a teacher intervene?",
        "In 2012, 28.0% of students in Ireland reported feeling helpless when solving a problem. In 2022 the figure was 36.9%.",
        "These surveys involve different cohorts. In class, I would ask students which strategies they can use when they get stuck and model one they can try for themselves."
      ]
    ],
    "example": "A student can explain their reasoning in a pair but leaves a test question blank. I’d ask what happened at that point, then compare their first steps on a similar task and discuss what helped."
  },
  "erc-maths-report": {
    lead: "The sample Drumcondra Post-Primary Maths Test report shows achievement in curriculum content areas. Read the profile together with actual examples of work.",
    points: [
      [1, "Context", "Identify the year group, comparison group and date of testing.", "Establish which content the student has had an opportunity to learn. A test provides a sample of achievement at one time."],
      [1, "Scores", "Read the overall result and then look at performance across the four areas.", "A percentile describes relative position in a reference group. It has a different meaning from the percentage of items answered correctly."],
      [2, "Differences", "Treat apparent differences between areas as questions to investigate.", "Fewer questions contribute to an area score. Compare the pattern with classroom tasks and explanations before selecting a priority."]
    ],
    example: "If number work appears stronger than geometry, compare a numerical calculation with the same calculation embedded in a diagram."
  },
  "erc-reasoning": {
    lead: "The Drumcondra Reasoning Test looks at verbal reasoning and numeric ability near the transition from Sixth Class to First Year.",
    points: [
      [1, "Words", "Verbal reasoning involves understanding relationships expressed in language.", "Consider language exposure and familiarity with the vocabulary when discussing the profile with colleagues."],
      [1, "Numbers", "Numeric ability looks at reasoning involving numbers.", "Compare the approach the student uses on unfamiliar tasks with their performance on practised curriculum exercises."],
      [1, "Overall", "An overall reasoning result combines information from both parts.", "Use it alongside attainment, student voice and classroom observation. Avoid treating the score as a ceiling on achievement."]
    ],
    example: "A learner notices a pattern quickly but struggles to explain it in words. Offer a diagram and sentence starter, then listen to the reasoning."
  },
  "erc-ppad-e-scores": {
    lead: "This edition of PPAD-E Manual 3 explains scoring and interpretation. Check the latest ERC norms before using it with a particular year group.",
    points: [
      [24, "Raw score", "A raw result comes from performance on the assessment tasks.", "Different subtests can have different scales. Comparing raw totals across them can be misleading."],
      [24, "Standard score", "A standard score places a result on a defined scale for a reference group.", "Use the relevant norms and the manual’s scoring instructions. This edition predates the later Third Year norms."],
      [24, "Percentile", "A percentile indicates relative standing within the reference group.", "Check the separate guidance on the writing rubric. Look for an instructional need in samples of work before drawing conclusions."]
    ],
    example: "Explain a low reading-speed percentile in plain English. Ask whether additional processing time changes comprehension of an unfamiliar problem."
  },
  "gl-cat4-ireland": {
    lead: "CAT4 provides a profile of reasoning across four batteries. Look at differences and uncertainty alongside classroom performance.",
    points: [
      [2, "Words and numbers", "Verbal and quantitative tasks explore relationships in language and number.", "Compare how a student interprets written instructions and numerical patterns. Ask them to explain how they recognised a relationship."],
      [3, "Figures and space", "Non-verbal and spatial tasks draw on visual relationships and mental manipulation.", "A strong visual result may suggest a representation worth trying. Check the effect instead of assigning a fixed learning style."],
      [5, "Scores", "Read the standard age score, percentile and confidence band together.", "A band reminds us that a score is an estimate. CAT4 alone cannot diagnose a learning difficulty or determine a class placement."]
    ],
    example: "Try a diagram beside a multi-step written problem. Ask the student to explain which information it helped them organise."
  },
  "pearson-wisc-v-example": {
    lead: "This WISC-V sample illustrates a psychologist’s report from an individually administered cognitive assessment. The full-scale score is one part of a wider profile.",
    points: [
      [3, "Scales", "Subtests and composite indices use different reporting scales.", "Use the psychologist’s explanation of confidence intervals and the context of testing. Scores are estimates with uncertainty."],
      [15, "Subtests", "Seven subtests contribute to the standard Full Scale IQ calculation.", "The broader assessment also considers verbal comprehension, visual spatial skills, fluid reasoning, working memory and processing speed."],
      [16, "Interpretation", "Read recommendations and strengths alongside the Full Scale IQ.", "A teacher uses the professional interpretation to plan and review supports. Classroom observations alone cannot establish a clinical conclusion."]
    ],
    example: "Where the report recommends reducing working-memory demands, provide a visible sequence of steps and check how independently the student completes a related task."
  },
  "digital-example": {
    lead: "Holy Family Community School’s 2019 digital plan is an example of how staff can organise improvement. Its priorities belong to that school.",
    points: [
      [0, "Purpose", "Identify the teaching or learning problem a digital tool should help address.", "Look for the connection between the school’s priorities, the action proposed and evidence of progress."],
      [6, "Staff learning", "Professional collaboration can help staff learn how to use a tool effectively.", "Plan time to try a technique with students, observe the results and discuss what helped."],
      [7, "Sharing practice", "Staff meetings can spread a concrete example across departments.", "Bring a student task and an account of what changed. Adopt only approaches that fit the local context and current school policy."]
    ],
    example: "Share an anonymous quiz response pattern that exposed a misconception, the adjustment you made and the result of a second check."
  },
  "locker-investigation": {
    lead: "Each locker changes state once per positive divisor. Pairing factors explains why only perfect squares finish open and why five lockers tie for most switches.",
    points: [
      [1, "Model", "On pass k, change the state of every multiple of k.", "Try the first ten lockers. List the passes that affect locker 6 and compare them with the positive divisors of 6."],
      [1, "Explain", "Factors normally come in pairs. A square has one factor paired with itself.", "An odd number of switches leaves a locker open. The ten squares from 1 to 100 therefore finish open."],
      [1, "Extend", "The greatest number of switches is twelve, at 60, 72, 84, 90 and 96.", "Count divisors systematically. For example, 60 is 2² × 3 × 5, so the choices of exponents give 3 × 2 × 2 divisors."]
    ],
    example: "Ask why locker 36 stays open while locker 60 changes more often. One question is about oddness and the other is about the number of factors."
  },
  "current-droichead": {
    lead: "The Teaching Council’s Droichead page is the starting point for current professional induction procedures and resources.",
    points: [
      [0, "Eligibility", "Check which arrangements apply to the teacher’s registration and post.", "Confirm the current requirements and dates with the school before beginning."],
      [0, "School support", "Identify the Professional Support Team and arrange regular conversations.", "Agree the practical focus for observation, feedback and reflection."],
      [0, "Completion", "Follow the Council’s current process for recording participation.", "Check the applicable forms and deadlines rather than relying on an older framework alone."]
    ],
    example: "Ask a colleague to observe your questioning and discuss which students had opportunities to explain their thinking."
  },
  "continuity": {
    lead: "Department guidance on continuity of schooling helps a school plan for interruptions to ordinary classroom teaching.",
    points: [
      [0, "Access", "Check who can reach the agreed learning materials.", "Coordinate arrangements for students who need alternative formats or support."],
      [0, "Teaching", "Make tasks and contact arrangements predictable.", "Include instruction, independent practice and a route for questions."],
      [0, "Feedback", "Review engagement and follow up concerns.", "Use agreed school channels to coordinate with colleagues and families."]
    ],
    example: "Provide one worked example and a related problem, then use the responses to decide what to revisit."
  },
  "assessment-workshop-1_en.pdf": {
    lead: "A learning intention names the learning. Success criteria help students recognise when they have achieved it.",
    points: [
      [8, "Intention", "Express the learning in language students can use.", "An activity such as completing a worksheet may contribute to several different learning goals."],
      [11, "Criteria", "Show what quality looks like.", "Compare two examples and ask the class to identify the features of the stronger one."],
      [10, "Review", "Use the criteria during and after the task.", "Ask students to identify their evidence and improve one feature before finishing."]
    ],
    example: "For explaining a trend, agree that a good answer names the direction, gives two values and includes the units."
  },
  "assessment-booklet-2_en.pdf": {
    lead: "A good question makes students’ reasoning available to the teacher. Its value lies in the response it elicits and how that response influences the lesson.",
    points: [
      [7, "Purpose", "Decide what the answer needs to reveal.", "A prediction followed by a justification can expose a misconception that a routine calculation leaves hidden."],
      [6, "Participation", "Give everyone an opportunity to think and respond.", "A simultaneous response on mini-whiteboards lets the teacher see the distribution of answers before inviting explanations."],
      [19, "Thinking time", "Allow students to formulate and reconsider their answers.", "Give a student time to think after a follow-up question. Listen for the reasoning that led to the original response."]
    ],
    example: "Does a 10% rise followed by a 10% fall restore the original price? Ask students to identify the amount they used as the base at each stage."
  },
  "assessment-booklet-4_en.pdf": {
    lead: "Reflection helps students recognise their own progress and decide what to do next.",
    points: [
      [4, "Evidence", "Return to the original learning intention.", "Ask the learner to point to a feature of their work that shows progress."],
      [7, "Judgement", "Use examples and clear criteria to support self-assessment.", "Model a balanced comment, including what worked and a specific uncertainty."],
      [13, "Next step", "Give time to put reflection into action.", "Revisit the learner’s choice on the next task and check its effect."]
    ],
    example: "After a practical, ask which measurement was least reliable and what the student would change next time."
  },
  "learning-outcomes-booklet_en.pdf": {
    lead: "Learning outcomes inform planning across a period of learning. Teachers translate them into intentions and criteria students can use to evaluate their work.",
    points: [
      [5, "Outcome", "Identify the knowledge, skills and understanding students should demonstrate.", "In a problem-solving outcome, the reasoning used to select a strategy may be as important as the solution."],
      [6, "Intention and criteria", "Connect the outcome to the particular learning and to evidence of success.", "In a graphing lesson, students might explain why the units of the gradient depend on both axes."],
      [9, "Student perspective", "Help students recognise and monitor their own progress.", "Ask what they can now explain and which part still needs attention."]
    ],
    example: "For an investigation, ask students to identify one measurement that supports their conclusion and one limitation of that evidence."
  },
  "facilitators-guide-final-en.pdf": {
    lead: "This guide helps a facilitator run professional learning on formative assessment and connect staff discussion to classroom practice.",
    points: [
      [7, "Prepare", "Select a focus in response to a learning need.", "Choose a relevant workshop and examples of student work that can be shared appropriately."],
      [6, "Discuss", "Make time for teachers to compare approaches and rehearse a change.", "Invite specific examples of what students might say, do or produce."],
      [7, "Follow up", "Agree a classroom trial and a date to review it.", "Compare evidence of the effect rather than simply recording attendance at the session."]
    ],
    example: "Try a common exit question in two classes and bring the different strategies to the next department meeting."
  },
  "reporting_guidelines.pdf": {
    lead: "Junior Cycle reporting should communicate achievement, progress and how learning can develop to students and families.",
    points: [
      [8, "Purpose", "Make reports understandable and useful to the recipient.", "Explain the learning being described in language a family can recognise."],
      [4, "Range", "Draw on evidence across a period of learning.", "Keep the meaning of classroom descriptors, examination grades and other areas of learning clear."],
      [6, "Action", "Offer a specific, achievable next step.", "Connect formal reports with earlier conversations and later feedback. Check current reporting arrangements for the cohort."]
    ],
    example: "Describe what a learner can already do with data and identify the next skill, such as selecting a suitable graph."
  },
  "assessment_guidelines_mathematics.pdf": {
    lead: "The Maths guidelines explain how to judge mathematical and statistical investigations using the Features of Quality. Check the current cohort rules separately.",
    points: [
      [12, "Mathematical investigation", "Look for a strategy, justification and a solution checked in context.", "Page 20 gives the Features of Quality. Consider the reasoning across the complete investigation."],
      [24, "Statistical investigation", "Follow the question through data collection, analysis and interpretation.", "Check that the conclusion addresses the question and acknowledges any limitations in the data."],
      [30, "Judgement", "Use the descriptors and discuss samples with colleagues at SLAR.", "Make an on-balance judgement. Use the current circular for which CBAs and tasks apply this year."]
    ],
    example: "When students recommend a location for a new facility, ask how their sample and choice of graph affect the conclusion."
  },
  "assessment-guidelines_science_oct_2018.pdf": {
    lead: "The Science guidelines distinguish an experimental investigation from an investigation of science in society. Each requires evidence and justified conclusions.",
    points: [
      [12, "Experiment", "Look for a testable question, a plan and meaningful analysis of results.", "Page 19 explains the Features of Quality. Check how students evaluate their method and uncertainty."],
      [23, "Science in society", "Evaluate how the student finds, judges and communicates information.", "Look for a reasoned view supported by credible evidence and consideration of different sources."],
      [31, "Judgement", "Use the relevant Features of Quality and compare samples with colleagues.", "Consult the current circular for the applicable CBA and Assessment Task arrangements."]
    ],
    example: "Ask a learner to explain why two accounts of the same environmental issue reach different conclusions."
  },
  "assesments_items_maths_en.pdf": {
    lead: "These sample questions illustrate possible ways to assess Junior Cycle mathematical reasoning and application.",
    points: [
      [0, "Read", "Identify what each question is asking students to demonstrate.", "Separate the mathematical demand from the reading and representation demands."],
      [0, "Solve", "Compare methods before choosing one to model.", "Notice where students need to explain or justify a decision as well as calculate."],
      [0, "Adapt", "Change a condition and see whether the reasoning transfers.", "The examples support teacher learning. Use current examination material for the actual format."]
    ],
    example: "Replace a diagram with a short description and ask students to draw the model before solving."
  },
  "junior-cycle-science-questions-6.pdf": {
    lead: "The sample Science questions illustrate how knowledge, investigation skills and interpretation can be assessed together.",
    points: [
      [0, "Context", "Identify the scientific idea behind the situation.", "Ask which parts of the information are relevant to the question."],
      [0, "Evidence", "Investigate what students must extract from a diagram, table or description.", "Distinguish recalling a fact from making an inference based on evidence."],
      [0, "Response", "Model the precision expected by the action verb.", "Use these examples for discussion and task design. Check current examination materials for format."]
    ],
    example: "Give a graph without its conclusion and ask students to separate an observation from a possible explanation."
  },
  "m24.pdf": {
    lead: "Circular M24/04 draws attention to safety in secondary school laboratories. Read this historical circular alongside current school and official safety guidance.",
    points: [
      [0, "Preparation", "Check the agreed procedures and risk assessment before a practical.", "Confirm that the activity, facilities and supervision arrangements are suitable for the class."],
      [0, "Resources", "The circular directs schools to guidance on science and laboratory safety.", "Use current safety information, school procedures and appropriate specialist advice when planning."],
      [0, "Concerns", "Bring unresolved safety issues to the appropriate person in school.", "Change or defer an activity where safe arrangements cannot be assured."]
    ],
    example: "Before a new practical, review the department’s agreed procedure and check that all students can understand and follow it."
  },
  "jc-l1-programme-statement-eng-int-p2.pdf": {
    lead: "The 2026 Junior Cycle Level 1 programme provides a framework for individual learning through Priority Learning Units and meaningful participation.",
    points: [
      [0, "Starting point", "Identify strengths, interests, communication and access needs with the learner and team.", "Use an established way of recognising the student’s choices and responses."],
      [0, "Planning", "Select relevant learning outcomes and connect them to familiar experiences.", "An ordinary shared activity can provide an opportunity to develop communication, anticipation or choice."],
      [0, "Progress", "Record the response, context and support provided.", "Look for greater consistency or independence across settings. Check the programme statement for the applicable arrangements."]
    ],
    example: "During a shared activity, offer a familiar choice and wait for the student’s response. Note the level of prompting required."
  },
  "l1lps-guidelinesforteachers.pdf": {
    lead: "The earlier Level 1 teacher guidelines illustrate individual planning, teaching and recognition of small but significant steps in learning.",
    points: [
      [0, "Profile", "Build on the learner’s established communication and interests.", "Ask family members and colleagues how they recognise engagement, preference or a request for a break."],
      [0, "Participation", "Choose relevant Priority Learning Unit outcomes and create repeated opportunities.", "Plan access to the shared activity and a meaningful way for the learner to contribute."],
      [0, "Evidence", "Describe what the learner actually did and the support involved.", "Use the examples for teaching ideas and consult the 2026 statement for current programme arrangements."]
    ],
    example: "Record whether a learner selects an item independently, with a cue or with direct support, then compare across several lessons."
  },
  "jc-l2-programme-statement-eng-int-p2.pdf": {
    lead: "The 2026 Junior Cycle Level 2 programme connects learning in Priority Learning Units with practical participation, independence and progression.",
    points: [
      [0, "Profile", "Plan from individual strengths, needs and priorities.", "The programme decision is distinct from a decision about physical class placement."],
      [0, "Learning", "Connect outcomes to real tasks that give the learner a reason to use the skill.", "Include opportunities to practise communication, numeracy and decision-making in different settings."],
      [0, "Evidence", "Record the learner’s contribution and how independently the skill transfers.", "Use the 2026 statement and relevant reporting guidance for current programme requirements."]
    ],
    example: "Plan a small purchase. Ask the student to compare prices, choose coins and check change in a second setting."
  },
  "key-dates-for-cbas-2026-2027_en.pdf": {
    lead: "For the 2027 and 2028 Junior Cycle examinations, check the school’s CBA choice. Students complete at least one per subject and no Assessment Task.",
    points: [
      [1, "Choice", "The school can organise one or both CBAs in the subjects shown here.", "Agree the task and timeline with the department and communicate the plan to students."],
      [2, "Third Year", "Complete CBA 2 by 9 April 2027 for Maths and Science.", "Provisional descriptors are due by 16 April, with SLAR and final descriptors by 23 April."],
      [3, "Second Year", "The CBA 1 window runs from 19 October 2026 to 30 April 2027 for Maths and Science.", "Provisional descriptors are due by 12 May, with SLAR and final descriptors by 19 May."]
    ],
    example: "Reserve the investigation period, time for provisional judgements and a SLAR meeting before committing to the classroom start date."
  },
  "circular-number-0062-2026-arrangements-for-the-implementation-for-junior-cycle-2026-2027.pdf": {
    lead: "Section 3 sets out Junior Cycle assessment and reporting arrangements for 2026/27. Consult the current arrangements alongside the relevant subject guidance.",
    points: [
      [14, "Assessment arrangements", "Classroom assessment and feedback complement the external examination.", "For assessment of a CBA, page 16 explains how the teacher makes an on-balance judgement using the Features of Quality."],
      [17, "Planning the year", "Check the arrangements for the particular subject and cohort.", "Consider the cumulative assessment burden. Schools must plan for CBAs to replace in-house examinations where relevant."],
      [18, "Review and reporting", "Schedule the Subject Learning and Assessment Review meeting.", "Consult sections 3.6 and 3.7 on page 19 for the current examination arrangements and section 3.8 on page 20 for reporting."]
    ],
    example: "When preparing the departmental assessment calendar, check which CBA is planned, the relevant dates and how the work will be reviewed and reported."
  },
  "scsec25_maths_syllabus_examination-2015_english.pdf": {
    lead: "This Leaving Certificate Mathematics syllabus sets out the course for Foundation, Ordinary and Higher Levels under the established syllabus.",
    points: [
      [0, "Structure", "Locate the relevant level and strand before planning.", "The strands cover statistics and probability, geometry and trigonometry, number, algebra and functions."],
      [0, "Depth", "Read the learning outcomes and any distinctions between levels carefully.", "Build fluency and problem-solving together. Ask students to connect methods across strands."],
      [0, "Assessment", "Use the syllabus applicable to the examination cohort.", "Keep the separate 2026 consultation proposals clearly identified as drafts."]
    ],
    example: "Teach a quadratic through its factors, graph and roots. Ask students to explain what each representation reveals."
  },
  "leaving-certificate-specification-applied-mathematics_en_1.pdf": {
    lead: "Applied Mathematics uses modelling to translate a situation into mathematics, investigate it and evaluate the result in context.",
    points: [
      [0, "Formulate", "Identify a question, define variables and justify assumptions.", "Decide which features of the real situation to retain and which to simplify."],
      [0, "Solve", "Use a suitable mathematical representation and method.", "Check units, signs and limiting cases. Explain what the result means in the original situation."],
      [0, "Evaluate", "Test the model, discuss limitations and refine it.", "Connect classroom problems with the independent modelling project and its applicable brief."]
    ],
    example: "Model a journey at constant speed, compare the prediction with observed times and refine the assumption about stops."
  },
  "21042-leaving-cert-applied-maths-guidance-for-modelling-v3.pdf": {
    lead: "The modelling guidance explains how students develop and communicate their own response to an Applied Mathematics project brief.",
    points: [
      [0, "Define", "Interpret the brief and identify a manageable question.", "State assumptions, sources of information and why the chosen quantities are relevant."],
      [0, "Iterate", "Construct, test and refine a mathematical model.", "Keep evidence of decisions and unsuccessful approaches that prompted a useful change."],
      [0, "Report", "Explain the reasoning and the significance of the final result.", "Follow the applicable brief and authentication requirements. Readers should be able to trace the student’s own decisions."]
    ],
    example: "Ask how the conclusion changes if a key parameter is increased by ten per cent and what that reveals about the model."
  },
  "science.pdf": {
    lead: "This LCA Science document presents practical elective modules with common preparation for working in a laboratory.",
    points: [
      [0, "Preparation", "Address the shared laboratory learning before starting practical work.", "Use current school safety procedures for every activity and check the learner’s understanding."],
      [0, "Modules", "Choose a meaningful application of science from the course material.", "Connect the practical activity with the intended learning and the questions students will investigate."],
      [0, "Evidence", "Plan the records learners need for module work.", "Check key assignments and current programme requirements against the applicable guidance. This PDF is labelled draft."]
    ],
    example: "Use an everyday materials comparison and ask each learner to record a prediction, a result and an explanation."
  },
  "sc-biology-spec-eng.pdf": {
    lead: "The 2025 Biology specification links the nature of science with the organisation, structures, processes and interactions of life.",
    points: [
      [0, "Organisation", "Connect observations at different levels of biological organisation.", "Ask students to move between a diagram, a description and an explanation of function."],
      [0, "Processes", "Use evidence to explain how living systems operate.", "Identify variables and consider natural variation when comparing observations."],
      [0, "Interactions", "Examine relationships within and between living systems.", "Develop investigation skills across the course and consult the separate Biology in Practice guidance."]
    ],
    example: "Use a sample of plant observations to discuss variation, patterns and whether the sample supports a general claim."
  },
  "sc-chemistry-specification-en.pdf": {
    lead: "The 2025 Chemistry specification links the nature of science with the nature, behaviour and interactions of matter and its place in our world.",
    points: [
      [0, "Representations", "Relate observable changes to particles and symbols.", "Ask students to explain the link between an observation, a model and a chemical equation."],
      [0, "Evidence", "Develop measurement, analysis and evaluation through suitable practical work.", "Distinguish the observation from the explanation and discuss uncertainty in quantitative results."],
      [0, "Application", "Connect chemical understanding to decisions in everyday contexts.", "Use the separate Chemistry in Practice guidance when preparing investigation skills."]
    ],
    example: "Compare data on materials and ask which properties support a particular use and what other evidence is needed."
  },
  "aac_guidelines_biology_final.pdf": {
    lead: "The Biology in Practice guide takes a student from a brief to an individual investigation report through research, planning, evidence and evaluation.",
    points: [
      [0, "Question", "Develop a biologically meaningful question within the brief.", "Use background sources to justify the question and record references in a working log."],
      [0, "Design", "Account for natural variation and relevant ethical and safety considerations.", "Explain sampling, comparisons and repeated measurements. Record decisions as the work progresses."],
      [0, "Report", "Use analysed data to answer the question and discuss limitations.", "Follow the current brief and preserve the student’s ownership of the investigation and report."]
    ],
    example: "Ask how variation between samples could affect the conclusion and what additional evidence would improve confidence."
  },
  "aac_guidelines_chemistry_final.pdf": {
    lead: "Chemistry in Practice develops independent scientific investigation from a defined brief through planning, practical evidence and a final report.",
    points: [
      [0, "Focus", "Link the chosen question to relevant chemistry and background research.", "Record the reasoning in the investigative log and identify the quantities that matter."],
      [0, "Design", "Justify measurements, comparisons and the controls needed for a fair investigation.", "Plan within school safety procedures and document any changes to the approach."],
      [0, "Evaluation", "Relate results to the chemical explanation and limitations of the method.", "Use the current brief and reporting instructions. Distinguish original evidence from cited background material."]
    ],
    example: "Ask which measurement contributes most uncertainty and how that affects the strength of the conclusion."
  },
  "aac_guidelines_physics_final.pdf": {
    lead: "The Physics in Practice guidelines organise the investigation from initial research and design through evidence, analysis and an individual report.",
    points: [
      [0, "Question", "Use the brief to identify a physical relationship worth investigating.", "Record relevant theory, background sources and decisions in an investigative log."],
      [0, "Measurements", "Justify the variables, range, controls and measurements.", "Use appropriate units and consider uncertainty. Explain any decisions to repeat or revise a measurement."],
      [0, "Analysis", "Use a graph or model to interpret the evidence and evaluate the conclusion.", "Follow the current brief and reporting instructions. Explain where the data support the model and where they depart from it."]
    ],
    example: "Ask what the gradient represents physically and whether the intercept is consistent with the assumptions."
  },
  "gld-overview": {
    lead: "The NCCA overview helps teachers select learning experiences for students with general learning disabilities. Begin with the individual learner’s strengths, needs and current skills.",
    points: [
      [6, "Starting point", "Select relevant material across the guidelines to suit this student.", "Observe how the learner approaches a familiar task. Identify an achievable next step and agree the support that will help."],
      [7, "Terminology", "The guidelines cover mild, moderate, and severe and profound general learning disabilities.", "These headings organise teaching resources. The Continuum of Support describes the intensity of educational support. The two serve different purposes."],
      [0, "Transfer", "Check whether learning carries over into another situation.", "Record what the learner did independently, what prompts helped and whether those prompts can be reduced."]
    ],
    example: "A learner can choose coins for an exact amount in class. Practise buying an item in a different setting and observe whether the skill transfers."
  },
  "adhd-ireland-annual-report-2023-2.pdf": {
    lead: "ADHD Ireland’s annual report describes its work with the ADHD community in 2023. Use its background figures as context when discussing inclusion.",
    points: [
      [12, "Prevalence", "The report gives population context for ADHD.", "A population estimate cannot tell you which students in a class have an identified need."],
      [0, "Community", "The report describes activity and services for people with ADHD and their families.", "Separate evidence about service use from evidence about how common ADHD is in the population."],
      [0, "Classroom relevance", "Start with what the individual says helps them engage.", "Check the support plan and observe attention, organisation, task initiation and participation across contexts."]
    ],
    example: "Break the first task into visible steps and check privately whether the student can get started and continue with less prompting."
  },
  "factsheets-for-second-level-school-2024.pdf": {
    lead: "The 2024 factsheets explain how dyslexia can affect access across secondary subjects and how teachers can support reading, writing and organisation.",
    points: [
      [4, "Profile", "Students can have significant literacy difficulties alongside strong reasoning and oral skills.", "Ask which part of the task creates difficulty. Reading a question, organising a response and spelling unfamiliar terms are separate demands."],
      [0, "Access", "Make instructions clear and reduce unnecessary copying.", "Provide an accessible copy, teach subject vocabulary explicitly and check whether an agreed tool helps the learner work independently."],
      [0, "Confidence", "Recognise progress and avoid putting a student on the spot over reading.", "Ask privately about preferences. Give specific feedback on the intended learning and a manageable next step."]
    ],
    example: "Read a multi-step Maths problem aloud where appropriate. Ask the student to draw the relationships and then explain the method."
  },
  "factsheets-for-second-level-school-2021.pdf": {
    lead: "These earlier teacher factsheets explain how dyslexia can affect secondary school learning. The 2024 factsheets provide an updated edition.",
    points: [
      [3, "Understanding", "Start with the individual’s literacy profile and strengths.", "Notice where reading or writing costs time and effort compared with an oral explanation."],
      [0, "Teaching", "Make key information accessible and allow time for processing.", "Organise material visibly and introduce technical words before using them in longer questions."],
      [0, "Review", "Check whether the learner can now demonstrate their understanding.", "Discuss helpful approaches with the learner and colleagues. Check current arrangements for formal assessment."]
    ],
    example: "Provide a partly completed Science diagram and ask the learner to explain the process using a short word bank."
  },
  "safeguarding-inspection.pdf": {
    lead: "Child protection and safeguarding inspections examine the school’s arrangements, records and staff understanding of how to respond to a concern.",
    points: [
      [5, "Evidence", "Inspectors review how child protection arrangements operate in practice.", "Know where to find the school’s safeguarding statement, risk assessment and current procedures."],
      [7, "Staff understanding", "Staff may be asked how they would respond if a concern arises.", "Know the designated liaison roles, the reporting route and your own responsibilities as a mandated person."],
      [0, "Preparation", "Review the agreed procedure and training regularly.", "Keep personal records secure and discuss safeguarding matters only through the appropriate channels."]
    ],
    example: "Rehearse the response to a fictional disclosure, including listening, recording the facts, prompt reporting and the teacher’s own mandated responsibilities."
  },
  "d819973f5ed1418e8ae76f9f8fcffe10.pdf": {
    lead: "The Inspectorate Code of Practice describes how inspections should be conducted and how inspectors work with school communities.",
    points: [
      [15, "Learners", "The quality of learners’ experiences and outcomes is central to evaluation.", "Explain what students are doing, what they understand and which evidence supports that judgement."],
      [0, "Evidence", "Inspection judgements draw on relevant information gathered through the inspection process.", "Distinguish description, evidence and interpretation when discussing an aspect of provision."],
      [0, "Engagement", "Professional dialogue and respectful communication support improvement.", "Use feedback to clarify the finding and identify a next step that can be reviewed with colleagues."]
    ],
    example: "If an inspector asks about participation, describe who contributed, how you checked understanding and what you changed for the next task."
  },
  "update_to_post_primary_schools_-_04.11.2026_-_english.pdf": {
    lead: "The November 2026 Inspectorate update highlights current work on inclusion, access and participation in post-primary education.",
    points: [
      [1, "Focus", "The update outlines evaluation and advisory work relevant to inclusion.", "Consider how learners experience access to subjects, activities and supports across the school."],
      [1, "Evidence", "Look at the experience of different groups as well as overall participation.", "Ask which learners are missing from the activity and whether their own accounts explain why."],
      [0, "Follow-up", "Distinguish the dated update from the detailed findings in the individual publications.", "Use the relevant inspection guide and current procedures for a specific evaluation."]
    ],
    example: "Review whether a student attending a shared lesson takes a meaningful role and can demonstrate progress on an agreed goal."
  }
};
