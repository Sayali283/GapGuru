# Product Requirements Document (PRD)
## AI-Powered Personalised Learning Platform with MINDTRACE

| Document field | Value |
|---|---|
| Document ID | PRD-EDU-001 |
| Version | 2.0 |
| Status | Hackathon MVP baseline — Pending Product Owner Approval |
| Product name | `GapGuru` (TBD) |
| Flagship feature | **MINDTRACE** |
| Target audience | College and university students |
| Team size | 3 members |
| Build window | 24 hours (presentation separate) |
| Delivery constraint | Free-tier services and tools wherever feasible |
| Related specification | `SRS_hackthon.md` (execution specification), `SRS.md` (full technical reference) |

> This PRD defines what the hackathon product must deliver and why. Technical implementation details, APIs, database design, folder structure, and agent instructions are defined in the SRS documents.

---

# 1. Product overview

## 1.1 Introduction

`GapGuru` is an AI-powered personalised learning platform for college students. It helps learners understand their current knowledge, identify gaps, receive explanations in a preferred language, and verify whether their understanding has improved.

The product combines diagnostic assessments, a multilingual text-based tutor, personalised learning guidance, and **MINDTRACE**—a flagship experience that investigates the reasoning behind a student's incorrect or incomplete understanding.

Rather than simply telling students which answer is correct, the platform aims to understand why they reached their answer and help them rebuild the underlying concept.

## 1.2 Product vision

Make personalised, understandable, and adaptive learning more accessible to college students, regardless of their starting knowledge or preferred language.

## 1.3 Product mission

Help students discover what they understand, identify what is confusing them, learn through explanations that work for them, and demonstrate measurable improvement.

## 1.4 Core product promise

**Understand the learner. Identify their gaps. Teach in their language. Challenge misconceptions. Verify improvement.**

## 1.5 Product differentiator

The flagship differentiator is **MINDTRACE**.

**MINDTRACE — Understand the thinking. Transform the learning.**

MINDTRACE investigates a learner's reasoning, identifies a likely misconception, provides a personalised challenge, asks the learner to explain the concept in their own words, and checks whether they can apply the corrected understanding to a new problem.

The product should be presented as a learning companion with an evidence-based correction loop—not merely another AI chatbot or quiz application.

---

# 2. Problem statement

College students commonly face these challenges:

1. **One-size-fits-all learning:** Students have different levels of prior knowledge, but often receive the same explanations and exercises.
2. **Language barriers:** Students may understand a difficult academic concept more easily when it is explained in a familiar language.
3. **Hidden misconceptions:** A student may repeatedly get questions wrong because they hold an incorrect mental model, not simply because they have forgotten a fact.
4. **Unclear learning priorities:** Students may not know which topic or prerequisite they should study next.
5. **Limited individual attention:** Teachers cannot always investigate every student's reasoning individually.
6. **Weak evidence of improvement:** A better quiz score alone may not prove that a student can apply a concept in a different situation.

## 2.1 Proposed solution

The platform provides an initial understanding of the learner through diagnostic questions, identifies topic-level gaps, supports learning through a multilingual AI tutor, and uses MINDTRACE to investigate and correct conceptual misunderstandings.

It then checks improvement with a new question and reflects the result in the learner's progress view.

---

# 3. Target audience and user persona

## 3.1 Primary audience

Undergraduate and postgraduate college students who want help understanding academic subjects, preparing for assessments, or improving weak concepts.

## 3.2 Primary persona

**The struggling but motivated college student**

- Studies an undergraduate subject such as engineering, computer science, or business.
- Understands some topics but struggles to apply others.
- May memorise definitions without understanding the underlying concept.
- Prefers explanations in English, Hindi, or Marathi.
- Wants to know exactly what to study next.
- Benefits from examples, questions, and feedback rather than long generic explanations.

## 3.3 Initial subject catalogue

The platform's long-term vision is to support a broad range of college subjects. The hackathon demonstration will use a small curated catalogue:

- Python Programming
- Database Management Systems (DBMS)
- Statistics

The MVP must not claim to provide complete content for every college subject. Additional subjects can be added after the hackathon.

## 3.4 Initial languages

- English
- Hindi
- Marathi

Students should be able to select a preferred response language. Standard academic and technical terms may remain in English where that improves clarity.

---

# 4. Product goals and success criteria

## 4.1 Primary goals

1. Help students understand their current topic-level knowledge.
2. Identify learning gaps through diagnostic assessment.
3. Make academic explanations more accessible through multilingual tutoring.
4. Identify likely conceptual misconceptions, not just incorrect answers.
5. Help students challenge and correct those misconceptions.
6. Verify improvement through a new application question.
7. Present progress and next learning actions clearly.

## 4.2 Hackathon success criteria

The hackathon MVP is successful when a judge can experience a complete journey:

1. A student signs in.
2. The student selects a subject and completes a diagnostic assessment.
3. The platform displays a score and topic-level gaps.
4. The student starts MINDTRACE for a selected topic.
5. MINDTRACE analyses the student's answer and reasoning.
6. The student receives a relevant challenge.
7. The student explains the concept in their own words.
8. The platform evaluates the explanation and presents a new transfer question.
9. The student answers the new question.
10. The platform displays and saves the outcome.
11. The student's dashboard or MINDTRACE Map reflects the result.

A complete, reliable journey is more important than a large number of partially working features.

---

# 5. Core product experience

## 5.1 Student onboarding

Students should be able to:
- Create an account and sign in.
- Provide their name and education level.
- Select a preferred language.
- Choose a subject they want to learn.

**Expected outcome:** The platform can identify the student's basic learning preferences and provide a starting point.

## 5.2 Diagnostic assessment

Students complete a short multiple-choice assessment for a selected subject or topic.

The platform should:
- Present clear questions and answer choices.
- Evaluate submitted answers.
- Show an overall result.
- Show topic-level strengths and areas needing attention.
- Avoid revealing correct answers before the assessment is submitted.

**Expected outcome:** The student understands where they currently stand.

## 5.3 Skill-gap insights

The platform should show:
- Topics the student appears to understand well.
- Topics that need improvement.
- Topics that have not yet been assessed.
- A suggested next learning action.

A topic that has not been assessed must not be presented as a confirmed weakness.

## 5.4 Multilingual AI tutor

Students can ask text-based academic questions and receive explanations in their selected language.

The tutor should:
- Explain concepts in simple, understandable language.
- Use examples relevant to the topic.
- Adjust explanations to the learner's apparent level.
- Use available topic and learning-gap context when helpful.
- Preserve conversation history for the student.
- Be transparent when it cannot confidently answer.

The tutor is a learning support feature. It is not the flagship differentiator by itself.

---

# 6. Flagship feature: MINDTRACE

## 6.1 Feature overview

**MINDTRACE is a reasoning-based misconception detection and correction experience.**

Traditional quiz feedback often tells a student that an answer is wrong and provides the correct answer. MINDTRACE goes further by investigating the thinking behind the answer.

It aims to answer:

- What does the student currently believe?
- What part of their reasoning appears incorrect or incomplete?
- What example could help challenge that belief?
- Can the student explain the concept correctly afterwards?
- Can the student apply the concept to a different situation?

MINDTRACE should communicate findings respectfully. A detected misconception is a learning opportunity, not a judgement about the student's intelligence or ability.

## 6.2 MINDTRACE learner journey

### Stage 1 — Investigate

The student receives a concept question or scenario designed to reveal understanding.

The student:
- Selects an answer.
- Explains why they selected it.

### Stage 2 — Diagnose

The AI analyses the selected answer and the student's reasoning.

It presents:
- A likely misconception, if evidence supports one.
- A short explanation of what the student appears to believe.
- Evidence from the student's own response.
- Why the reasoning may be incomplete or incorrect.
- A suggested way to address it.

If there is insufficient evidence, the platform should ask a clarifying question rather than invent a misconception.

### Stage 3 — Challenge

The AI creates a targeted learning challenge, such as:
- A counterexample.
- A real-world analogy.
- A guided question.
- A short worked example.

The challenge must address the identified misconception rather than provide a generic explanation.

### Stage 4 — Teach back

The student explains the concept in their own words.

The AI evaluates the explanation for:
- Conceptual accuracy.
- Reasoning.
- Ability to apply the concept.

The feedback should highlight what the student understood and what remains confusing.

### Stage 5 — Verify

The platform presents a new question that tests the same underlying concept in a different scenario.

The new question should not simply repeat the original question with different names or numbers.

### Stage 6 — Show the outcome

The platform combines the teach-back evaluation and transfer result to show one of three outcomes:

- **Corrected:** The student gave a strong explanation and answered the new transfer question correctly.
- **Developing:** The student showed partial or mixed evidence of improvement.
- **Unresolved:** The student still demonstrates significant confusion or cannot yet apply the concept.

A corrected result means the student demonstrated improvement in this session. It does not guarantee permanent mastery.

## 6.3 MINDTRACE Map

Students should be able to view a simple map or organised list of misconceptions by subject and topic.

Each item should show:
- Topic and misconception title.
- Current status: detected, developing, corrected, or unresolved.
- A short explanation.
- When it was last observed.
- A suggested next action.

The map should make learning progress understandable at a glance. Status must be communicated through labels/icons as well as colour.

## 6.4 MINDTRACE product requirements

| ID | Requirement | Priority |
|---|---|---|
| PR-MT-01 | Student can start a MINDTRACE investigation for a topic. | P0 |
| PR-MT-02 | The experience captures both the student's selected answer and reasoning. | P0 |
| PR-MT-03 | The platform identifies a likely misconception only when there is supporting evidence. | P0 |
| PR-MT-04 | The platform explains the misconception in respectful, understandable language. | P0 |
| PR-MT-05 | The platform generates a personalised counterexample or challenge. | P0 |
| PR-MT-06 | Student can explain the concept in their own words. | P0 |
| PR-MT-07 | The platform evaluates the student's explanation and provides actionable feedback. | P0 |
| PR-MT-08 | The platform presents a new transfer question. | P0 |
| PR-MT-09 | The platform records whether the student demonstrated improvement. | P0 |
| PR-MT-10 | Student can view previous and current misconception states. | P0 |
| PR-MT-11 | MINDTRACE results influence the suggested next learning activity. | P0 |

---

# 7. Personalised learning guidance

The platform should help students decide what to learn next using their assessment results and MINDTRACE outcomes.

For the hackathon MVP, guidance can be simple and understandable:
- Prioritise topics with larger learning gaps.
- Consider prerequisite topics where relevant.
- Prioritise topics with unresolved misconceptions.
- Suggest a relevant practice or learning activity.

An advanced adaptive recommendation engine is not required for the hackathon.

A lesson marked as completed must not automatically be treated as proof of mastery. Verified improvement should be based on assessment or MINDTRACE evidence.

---

# 8. Functional requirements and priorities

| ID | Requirement | Priority |
|---|---|---|
| PR-01 | Student registration and login | P0 |
| PR-02 | Student profile and preferred language | P0 |
| PR-03 | Curated subject and topic catalogue | P0 |
| PR-04 | Diagnostic MCQ assessment | P0 |
| PR-05 | Assessment results and topic-level insights | P0 |
| PR-06 | Skill-gap identification | P0 |
| PR-07 | Multilingual text-based AI tutor | P0 |
| PR-08 | MINDTRACE investigation and reasoning capture | P0 |
| PR-09 | MINDTRACE misconception diagnosis | P0 |
| PR-10 | Personalised MINDTRACE challenge | P0 |
| PR-11 | MINDTRACE teach-back evaluation | P0 |
| PR-12 | MINDTRACE transfer verification | P0 |
| PR-13 | Persistent MINDTRACE Map and outcome | P0 |
| PR-14 | Dashboard with progress and next action | P0 |
| PR-15 | Basic personalised learning path | P1 |
| PR-16 | Improved tutor history experience | P1 |
| PR-17 | Additional dashboard analytics | P1 |
| PR-18 | Text-based PDF upload and learning support | Deferred |
| PR-19 | Scanned PDF OCR | Deferred |
| PR-20 | Voice tutor and speech recognition | Deferred |
| PR-21 | Teacher/institution dashboard | Deferred |
| PR-22 | Native mobile applications | Deferred |
| PR-23 | LMS integrations and advanced gamification | Deferred |

P1 work must begin only after every P0 acceptance criterion passes.

---

# 9. User journeys

## 9.1 First-time student journey

1. Student opens the platform.
2. Student registers or signs in.
3. Student completes a short profile.
4. Student selects a preferred language.
5. Student chooses a subject.
6. Student starts a diagnostic assessment.
7. Student sees topic-level strengths and gaps.
8. Student receives a recommended next action.

## 9.2 MINDTRACE journey

1. Student selects a topic that needs improvement.
2. Student answers a concept question and explains their reasoning.
3. MINDTRACE identifies a likely misconception with supporting evidence.
4. Student receives a targeted challenge.
5. Student explains the corrected concept in their own words.
6. MINDTRACE evaluates the explanation.
7. Student answers a new transfer question.
8. MINDTRACE displays corrected, developing, or unresolved.
9. The MINDTRACE Map and next learning recommendation update.

## 9.3 Multilingual tutor journey

1. Student selects English, Hindi, or Marathi.
2. Student opens the tutor for a subject/topic.
3. Student asks a question.
4. Tutor explains the concept in the selected language.
5. Student can continue the conversation.
6. The conversation remains available after returning to the session.

---

# 10. User experience requirements

The product should feel like a coherent learning platform, not a collection of disconnected AI tools.

Required screens:
1. Landing / entry.
2. Registration and login.
3. Student onboarding.
4. Dashboard.
5. Subject and topic selection.
6. Diagnostic assessment.
7. Assessment results and skill gaps.
8. AI tutor.
9. MINDTRACE investigation.
10. MINDTRACE Map.
11. Profile and language settings.

P1:
- Basic learning path screen.

UX expectations:
- Clear, modern, student-friendly interface.
- Responsive desktop and mobile-web layouts.
- Consistent typography, spacing, and components.
- Simple navigation and clear progress indicators.
- Loading, empty, success, and error states for important actions.
- Accessible labels, readable contrast, keyboard support, and visible focus states.
- Avoid unnecessary animations or complex visual effects that put delivery at risk.

---

# 11. Non-functional product expectations

## 11.1 Usability

Students should understand what to do next without needing technical knowledge or lengthy instructions.

## 11.2 Responsiveness

The core experience should work on common desktop and mobile browser sizes.

## 11.3 Reliability

The platform should preserve student progress and show a useful message when an AI or network service is temporarily unavailable.

## 11.4 Privacy and trust

The platform should protect student accounts and learning records. It should not expose private student information or present AI-generated conclusions as unquestionable facts.

## 11.5 AI quality

AI-generated diagnoses and feedback should:
- Be relevant to the selected topic.
- Use the selected response language.
- Be grounded in the student's submitted reasoning.
- Avoid shaming or labelling students.
- Acknowledge uncertainty when evidence is insufficient.

---

# 12. Hackathon constraints and delivery strategy

## 12.1 Team and collaboration

The project is built by three members in one shared GitHub repository using feature branches and Pull Requests.

Suggested ownership:
- **Frontend member:** student-facing screens, dashboard, assessment UI, tutor UI, MINDTRACE experience.
- **AI member:** Gemini-powered tutor, reasoning analysis, misconception diagnosis, challenge generation, teach-back evaluation.
- **Backend/integration member:** authentication integration, data persistence, APIs, scoring, MINDTRACE workflow state, deployment coordination.

All members should agree on API contracts before implementing connected features. Work should be merged through small PRs, keeping the main branch runnable.

## 12.2 Free-tier constraint

The product should use free-tier services and open-source tools wherever feasible. The team must verify actual provider limits, model availability, hosting restrictions, and quotas before relying on them.

The product must not promise unlimited AI access. When an AI provider quota or service is unavailable, the student should receive a clear recoverable message.

## 12.3 24-hour schedule

| Time | Product milestone |
|---|---|
| Hours 0–2 | Project foundation and service configuration |
| Hours 2–5 | Authentication, profile, subjects and topics |
| Hours 5–8 | Diagnostic assessment, scoring and skill gaps |
| Hours 8–11 | Multilingual AI tutor |
| Hours 11–16 | Complete MINDTRACE workflow |
| Hours 16–18 | MINDTRACE Map and dashboard integration |
| Hours 18–20 | Integration testing and bug fixing |
| Hours 20–21 | Deployment |
| Hours 21–22 | Deployed smoke test |
| Hours 22–24 | Stabilisation, contingency and demo rehearsal |

At hour 18, stop starting optional work. At hour 20, stop adding features. Protect the remaining time for stability and presentation preparation.

---

# 13. Success metrics and acceptance criteria

The hackathon MVP is accepted when:

- [ ] A student can register, sign in, and sign out.
- [ ] Student profile and preferred language persist.
- [ ] The curated subject and topic catalogue is available.
- [ ] A diagnostic assessment can be completed.
- [ ] Assessment results and topic-level gaps are displayed.
- [ ] The tutor can respond in English, Hindi, and Marathi when selected.
- [ ] MINDTRACE captures a student's answer and reasoning.
- [ ] MINDTRACE provides a likely misconception supported by the student's response.
- [ ] MINDTRACE generates a relevant challenge.
- [ ] The student can submit a teach-back explanation.
- [ ] The platform evaluates the explanation.
- [ ] A distinct transfer question is presented.
- [ ] The transfer answer is evaluated and an outcome is displayed.
- [ ] The MINDTRACE result persists and appears in the learner's map/dashboard.
- [ ] The main student journey works in the deployed environment.
- [ ] No critical authentication, ownership, or secret-exposure issue remains.

Primary demonstration metric: **A judge can observe one complete MINDTRACE cycle from initial reasoning to verified transfer outcome without developer intervention.**

The team should also track:
- Number of core user journeys successfully completed during testing.
- Number of critical defects remaining at feature freeze.
- Whether all three supported response languages work for the demo prompts.

Do not claim educational effectiveness from a small hackathon demo. The demo proves the workflow works; broader learning-impact validation would require a larger study.

---

# 14. Risks and mitigations

| Risk | Product impact | Mitigation |
|---|---|---|
| Gemini free-tier quota or model access issue | Tutor or MINDTRACE interruption | Verify access early, limit redundant calls, show recoverable errors |
| AI gives an incorrect diagnosis | Student may receive misleading feedback | Present diagnosis as a hypothesis, show evidence, verify with teach-back and transfer |
| Team attempts too many features | Incomplete or unstable demo | Protect P0 scope; defer P1 and future features |
| PR integration conflicts | Delayed shared build | Agree on contracts, assign ownership, merge small PRs |
| Deployment cold starts or limits | Slow or unavailable demo | Deploy early and smoke-test before presentation |
| Incomplete subject content | Weak or inconsistent demonstration | Curate a small set of high-quality topics and questions |
| AI output format is invalid | Workflow interruption | Validate outputs and provide retryable error states |

---

# 15. Future opportunities

After the hackathon, the product may expand with:
- PDF-based learning and grounded document Q&A.
- OCR for scanned study material.
- Voice-based multilingual tutor.
- Flashcards and spaced-repetition revision.
- Mock examinations and practice sets.
- More advanced adaptive learning paths.
- Teacher and mentor dashboards.
- Learning analytics and progress reports.
- Additional regional languages.
- More subjects and curated topic libraries.
- LMS and institutional integrations.
- Offline learning support.

These are future opportunities, not commitments for the 24-hour MVP.

---

# 16. Product decisions and open items

| Item | Current decision |
|---|---|
| Product name | `GapGuru` — to be finalised |
| Flagship feature | MINDTRACE |
| Primary audience | College students |
| Initial subjects | Python, DBMS, Statistics |
| Initial languages | English, Hindi, Marathi |
| Tutor mode | Text |
| Assessment type | Objective MCQ for MVP |
| MINDTRACE outcome | Corrected, developing, unresolved |
| PDF, OCR, voice | Deferred |
| Team workflow | Three members, one repository, feature branches and PRs |
| Delivery target | Working P0 MVP within 24 hours |

Open items:
1. Final product name.
2. Final curated demo questions and topic content.
3. Confirmation of available Gemini model and quota.
4. Confirmation of free-tier hosting availability.

Do not represent these open items as final decisions until confirmed.

---

**PRD status:** Hackathon MVP baseline — Pending Product Owner Approval  
**Version:** 2.0  
**End of document.**
