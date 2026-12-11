from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.ai.gemini_adapter import AIProviderError, GeminiAdapter
from app.ai.prompts.mindtrace_prompts import (
    build_challenge_prompt,
    build_diagnosis_prompt,
    build_teachback_prompt,
    build_tutor_prompt,
)
from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.db.database import get_db
from app.db.seed import ASSESSMENT_BANK, seed_student_defaults
from app.models.models import (
    Assessment,
    AssessmentAttempt,
    MindtraceSession,
    Misconception,
    MisconceptionEvent,
    Profile,
    Subject,
    Topic,
    TopicMastery,
    TutorMessage,
    TutorSession,
)
from app.schemas.gapguru import (
    AssessmentGenerateRequest,
    AssessmentSubmitRequest,
    ChallengeOutput,
    DiagnosisOutput,
    LoginRequest,
    MindtraceStartRequest,
    ProfileUpdateRequest,
    ReasoningRequest,
    RegisterRequest,
    TeachbackEvaluation,
    TeachbackRequest,
    TransferRequest,
    TutorMessageCreateRequest,
    TutorSessionCreateRequest,
)
from app.services.mindtrace_engine import compute_mindtrace_outcome

router = APIRouter(prefix="/api/v1")
gemini = GeminiAdapter()

MINDTRACE_BANK = {
    "topic-st-corr": {
        "initial_question": "A campus study finds a strong positive correlation (r = 0.84) between carrying a scientific calculator to class and scoring above 85% in Calculus. A student concludes: 'If everyone buys a scientific calculator, average Calculus scores will rise.' Which option best evaluates this claim?",
        "initial_options": [
            "Valid — r = 0.84 is strong enough to prove direct causation.",
            "Invalid — correlation alone cannot prove causation; study motivation or prior math prep may be a confounder.",
            "Valid — positive correlation always means the first variable causes the second.",
            "Invalid — only negative correlations can indicate causation.",
        ],
        "transfer_question": "A hospital dataset shows patients who visit the clinic more than 10 times a year have higher recovery rates from chronic fatigue (r = 0.76). Which experimental design or conclusion is most valid before recommending mandatory 10+ visits for everyone?",
        "transfer_options": [
            "Mandate 10+ visits immediately because r = 0.76 proves visits cure fatigue.",
            "Check for confounders such as health insurance access or baseline nutrition, or run a randomized controlled trial.",
            "Drop the study because r is below 0.90.",
            "Assume recovery causes people to visit clinics more often.",
        ],
        "correct_transfer_index": 1,
        "transfer_explanation": "Checking for confounders (insurance, nutrition, severity) or running an RCT isolates true causal effect from observational correlation.",
    },
    "topic-py-mutable": {
        "initial_question": "Consider `def add_tag(tag, tags=[]): tags.append(tag); return tags`. A student calls `add_tag('ai')` and then `add_tag('ml')`. What happens?",
        "initial_options": [
            "Returns ['ml'] because `tags=[]` resets on every function call.",
            "Returns ['ai', 'ml'] because the default list object is created once when `def` executes.",
            "Raises an UnboundLocalError on the second call.",
            "Returns ['ai'] because default arguments are immutable.",
        ],
        "transfer_question": "You write `def register_score(score, history={}): history[len(history)] = score; return history`. What is the safest refactor to prevent scores from leaking between different students?",
        "transfer_options": [
            "Keep `history={}` but call `history.clear()` at the end.",
            "Use `history=None` and initialize `if history is None: history = {}` inside the function body.",
            "Change `{}` to `dict()` in the function signature.",
            "Use a global dictionary instead.",
        ],
        "correct_transfer_index": 1,
        "transfer_explanation": "Using `history=None` and creating `{}` inside the function body ensures a fresh dictionary on every call.",
    },
    "topic-db-null": {
        "initial_question": "A student runs `SELECT name FROM students WHERE scholarship != 'Merit';` expecting to see students who have `scholarship = NULL` (no scholarship). Why are those students missing?",
        "initial_options": [
            "SQL automatically deletes rows with NULL during SELECT.",
            "`NULL != 'Merit'` evaluates to UNKNOWN, not TRUE, so WHERE filters those rows out.",
            "NULL is treated as an empty string '' which equals 'Merit'.",
            "The `!=` operator only works on integers.",
        ],
        "transfer_question": "You want to find all orders where `discount_code` is either missing or not equal to `'VIP20'`. Which `WHERE` clause returns the correct rows?",
        "transfer_options": [
            "WHERE discount_code != 'VIP20'",
            "WHERE discount_code <> 'VIP20' AND discount_code != NULL",
            "WHERE discount_code IS NULL OR discount_code != 'VIP20'",
            "WHERE NOT (discount_code = NULL)",
        ],
        "correct_transfer_index": 2,
        "transfer_explanation": "`IS NULL` explicitly catches missing values while `!= 'VIP20'` catches known non-VIP20 codes.",
    },
    "topic-py-refs": {
        "initial_question": "A student writes `a = [[0]*3]*3; a[0][1] = 5` expecting only row 0 column 1 to change, but all three rows now have `5` at index 1. Why?",
        "initial_options": [
            "Python lists are immutable so all elements must stay identical.",
            "`[[0]*3]*3` copies the reference to the same inner list three times instead of creating 3 separate lists.",
            "Integer `5` is a singleton that mutates across rows.",
            "List indexing in Python updates columns before rows.",
        ],
        "transfer_question": "Which expression safely creates a 3x3 grid of zeros where mutating `grid[0][1]` does NOT affect `grid[1][1]`?",
        "transfer_options": [
            "grid = [[0] * 3] * 3",
            "grid = [[0] * 3 for _ in range(3)]",
            "grid = [row for row in [[0]*3]*3]",
            "grid = list([[0]*3] * 3)",
        ],
        "correct_transfer_index": 1,
        "transfer_explanation": "A list comprehension evaluates `[0] * 3` freshly on each iteration, creating 3 independent row objects.",
    },
    "topic-py-gen": {
        "initial_question": "A student writes `nums = (x*2 for x in range(3))`, loops over `nums` once, and then calls `list(nums)` expecting `[0, 2, 4]`, but gets `[]`. Why?",
        "initial_options": [
            "Generator expressions only store the last yielded value.",
            "A generator is a single-pass iterator; once exhausted, it yields nothing on subsequent iterations.",
            "Calling `list()` clears any iterable in Python.",
            "`range(3)` only works once per program.",
        ],
        "transfer_question": "You need to compute both `max(stream)` and `min(stream)` from a large data pipeline without running out of values on the second pass. Which approach works?",
        "transfer_options": [
            "Pass the same generator directly to `max(stream)` then `min(stream)`.",
            "Materialize or iterate once (or recreate the generator), because a single generator cannot be rewound.",
            "Call `stream.reset()` before `min(stream)`.",
            "Wrap the generator in `iter(stream)`.",
        ],
        "correct_transfer_index": 1,
        "transfer_explanation": "Generators cannot be rewound once exhausted; either compute in one pass or re-instantiate the generator.",
    },
    "topic-db-norm": {
        "initial_question": "A table `Enrollments(student_id, course_id, instructor_name, instructor_office)` has primary key `(student_id, course_id)`. Why does it violate 3NF/BCNF even though every column is atomic?",
        "initial_options": [
            "Because `student_id` is an integer instead of a UUID.",
            "Because `instructor_office` depends on `instructor_name` (or `course_id`), creating a partial/transitive dependency.",
            "Because composite primary keys are not allowed in 3NF.",
            "Because 3NF forbids more than 3 columns per table.",
        ],
        "transfer_question": "In `Orders(order_id, customer_id, customer_city)` with PK `order_id`, what anomaly occurs if `customer_city` stays in `Orders`?",
        "transfer_options": [
            "SQL cannot index `customer_city`.",
            "Updating a customer's city requires updating multiple order rows, risking inconsistent data (update anomaly).",
            "Orders cannot have more than one item.",
            "`order_id` stops being unique.",
        ],
        "correct_transfer_index": 1,
        "transfer_explanation": "Transitive dependency `order_id -> customer_id -> customer_city` causes update, insert, and delete anomalies.",
    },
    "topic-db-acid": {
        "initial_question": "Transaction A updates a row's balance from 500 to 900 without committing yet. Transaction B reads 900, then A rolls back. What anomaly just occurred?",
        "initial_options": [
            "Phantom read",
            "Dirty read",
            "Deadlock",
            "Serializable skew",
        ],
        "transfer_question": "Which minimum standard SQL isolation level prevents Transaction B from ever reading A's uncommitted balance of 900?",
        "transfer_options": [
            "READ UNCOMMITTED",
            "READ COMMITTED",
            "NO ISOLATION",
            "AUTOCOMMIT OFF",
        ],
        "correct_transfer_index": 1,
        "transfer_explanation": "`READ COMMITTED` ensures transactions only see data that has been committed, preventing dirty reads.",
    },
    "topic-st-pval": {
        "initial_question": "A researcher gets `p = 0.02` in an A/B test and writes: 'There is only a 2% chance that the null hypothesis (no difference) is true.' What is wrong with this statement?",
        "initial_options": [
            "p = 0.02 means the effect size is 2%.",
            "p-value is P(data this extreme | H0 is true), NOT P(H0 is true | data).",
            "p-values are only valid when p > 0.05.",
            "2% is too large to reject H0 at alpha = 0.05.",
        ],
        "transfer_question": "If a clinical trial reports `p = 0.001` for a drug vs placebo, which conclusion is statistically accurate?",
        "transfer_options": [
            "The drug is 99.9% guaranteed to cure every patient.",
            "Assuming the drug has zero real effect (H0), observing a difference this extreme by chance alone is 0.1%.",
            "There is a 0.1% probability of measurement error.",
            "The drug's effect size is 99.9%.",
        ],
        "correct_transfer_index": 1,
        "transfer_explanation": "The p-value conditions on H0 being true; it does not directly measure the probability of H0 or clinical effect size.",
    },
    "topic-st-bayes": {
        "initial_question": "A fraud detector is 98% accurate, and actual fraud occurs in 1 out of 1,000 transactions. If an alert fires, why is the chance of true fraud still under 5%?",
        "initial_options": [
            "98% accuracy means 98% of alerts are true.",
            "Because of the very low base rate (0.1%), false positives (2% of 999 ≈ 20) outnumber true positives (~1).",
            "Bayes' theorem ignores false positive rates.",
            "The sample size is too small.",
        ],
        "transfer_question": "A campus screening test for a rare 0.5% condition has a 5% false-positive rate and 95% sensitivity. Before treating everyone who tests positive as confirmed, what should you apply?",
        "transfer_options": [
            "Assume 95% of positive tests are true cases.",
            "Use Bayes' theorem with the 0.5% prior base rate and run a confirmatory test.",
            "Ignore the base rate since sensitivity is 95%.",
            "Double the sample size without retesting.",
        ],
        "correct_transfer_index": 1,
        "transfer_explanation": "Low prior prevalence causes false positives to dominate; Bayes' theorem combines prior base rate with test likelihood.",
    },
}


@router.get("/health")
def health_check():
    return {"status": "ok", "service": "gapguru-api"}


# --- Auth & Profile ---
@router.post("/auth/register")
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(Profile).filter(Profile.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = Profile(
        email=payload.email,
        password_hash=hash_password(payload.password),
        name=payload.name,
        education_level=payload.education_level,
        preferred_language=payload.preferred_language,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token(user.id, user.email)
    return {
        "access_token": token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "education_level": user.education_level,
            "preferred_language": user.preferred_language,
        },
    }


@router.post("/auth/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(Profile).filter(Profile.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user.id, user.email)
    return {
        "access_token": token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "education_level": user.education_level,
            "preferred_language": user.preferred_language,
        },
    }


@router.get("/users/me")
def get_me(user: Profile = Depends(get_current_user), db: Session = Depends(get_db)):
    latest_attempt = (
        db.query(AssessmentAttempt)
        .filter(AssessmentAttempt.student_id == user.id)
        .order_by(AssessmentAttempt.completed_at.desc())
        .first()
    )
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "education_level": user.education_level,
        "preferred_language": user.preferred_language,
        "last_assessment_score": latest_attempt.score if latest_attempt else None,
    }


@router.patch("/users/me")
def update_me(
    payload: ProfileUpdateRequest,
    user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.name is not None:
        user.name = payload.name
    if payload.education_level is not None:
        user.education_level = payload.education_level
    if payload.preferred_language is not None:
        user.preferred_language = payload.preferred_language
    db.commit()
    db.refresh(user)
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "education_level": user.education_level,
        "preferred_language": user.preferred_language,
    }


# --- Subjects & Skills ---
@router.get("/subjects")
def list_subjects(user: Profile = Depends(get_current_user), db: Session = Depends(get_db)):
    subjects = db.query(Subject).filter(Subject.active == True).all()  # noqa: E712
    masteries = {
        m.topic_id: m for m in db.query(TopicMastery).filter(TopicMastery.student_id == user.id).all()
    }
    result = []
    for s in subjects:
        topics = db.query(Topic).filter(Topic.subject_id == s.id).all()
        result.append(
            {
                "id": s.id,
                "name": s.name,
                "slug": s.slug,
                "description": s.description,
                "accent": s.accent,
                "topics": [
                    {
                        "id": t.id,
                        "subjectId": t.subject_id,
                        "name": t.name,
                        "slug": t.slug,
                        "description": t.description,
                        "difficulty": t.difficulty,
                        "proficiency": masteries[t.id].proficiency if t.id in masteries else None,
                        "targetProficiency": masteries[t.id].target if t.id in masteries else 80,
                    }
                    for t in topics
                ],
            }
        )
    return {"subjects": result}


@router.get("/skills/gaps")
def get_skill_gaps(user: Profile = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(TopicMastery).filter(TopicMastery.student_id == user.id).all()
    gaps = []
    for r in rows:
        if r.proficiency is not None:
            gaps.append(
                {
                    "topic_id": r.topic_id,
                    "proficiency": r.proficiency,
                    "target": r.target,
                    "gap": max(0, r.target - r.proficiency),
                }
            )
    return {"gaps": sorted(gaps, key=lambda x: x["gap"], reverse=True)}


# --- Diagnostic Assessments (answer keys kept private on backend) ---
@router.post("/assessments/generate")
def generate_assessment(
    payload: AssessmentGenerateRequest,
    user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    bank = ASSESSMENT_BANK.get(payload.subject_id)
    if not bank:
        raise HTTPException(status_code=404, detail="Subject assessment not found")
    subj = db.query(Subject).filter(Subject.id == payload.subject_id).first()
    assessment = Assessment(
        subject_id=payload.subject_id,
        student_id=user.id,
        title=f"{subj.name if subj else payload.subject_id} Diagnostic",
        questions=bank,
    )
    db.add(assessment)
    db.commit()
    db.refresh(assessment)
    safe_questions = [
        {
            "id": q["id"],
            "topicId": q["topic_id"],
            "topicName": q["topic_name"],
            "prompt": q["prompt"],
            "options": q["options"],
        }
        for q in assessment.questions
    ]
    return {"assessment_id": assessment.id, "title": assessment.title, "questions": safe_questions}


@router.post("/assessments/{assessment_id}/submit")
def submit_assessment(
    assessment_id: str,
    payload: AssessmentSubmitRequest,
    user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    assessment = (
        db.query(Assessment)
        .filter(Assessment.id == assessment_id, Assessment.student_id == user.id)
        .first()
    )
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    correct = 0
    results = []
    for q in assessment.questions:
        chosen = payload.answers.get(q["id"])
        is_correct = chosen == q["correct_index"]
        if is_correct:
            correct += 1
        new_prof = 84 if is_correct else 38
        tm = (
            db.query(TopicMastery)
            .filter(TopicMastery.student_id == user.id, TopicMastery.topic_id == q["topic_id"])
            .first()
        )
        if tm:
            tm.proficiency = new_prof
        else:
            db.add(TopicMastery(student_id=user.id, topic_id=q["topic_id"], proficiency=new_prof, target=80))
        results.append(
            {
                "question_id": q["id"],
                "topic_id": q["topic_id"],
                "is_correct": is_correct,
                "correct_index": q["correct_index"],
                "explanation": q["explanation"],
            }
        )

    score_pct = round((correct / max(1, len(assessment.questions))) * 100)
    attempt = AssessmentAttempt(
        assessment_id=assessment.id,
        student_id=user.id,
        answers=payload.answers,
        score=score_pct,
        topic_results=results,
    )
    db.add(attempt)
    db.commit()
    return {"score": score_pct, "results": results}


# --- Multilingual Gemini Tutor ---
@router.post("/tutor/sessions")
def create_tutor_session(
    payload: TutorSessionCreateRequest,
    user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = TutorSession(
        student_id=user.id,
        subject_id=payload.subject_id,
        topic_id=payload.topic_id,
        language=payload.language,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return {"session_id": session.id}


@router.get("/tutor/sessions")
def list_tutor_sessions(user: Profile = Depends(get_current_user), db: Session = Depends(get_db)):
    sessions = (
        db.query(TutorSession)
        .filter(TutorSession.student_id == user.id)
        .order_by(TutorSession.created_at.desc())
        .all()
    )
    return {
        "sessions": [
            {
                "id": s.id,
                "subject_id": s.subject_id,
                "language": s.language,
                "messages": [
                    {
                        "id": m.id,
                        "role": m.role,
                        "content": m.message,
                        "language": m.language,
                        "timestamp": m.created_at.strftime("%H:%M"),
                    }
                    for m in db.query(TutorMessage)
                    .filter(TutorMessage.session_id == s.id)
                    .order_by(TutorMessage.created_at.asc())
                    .all()
                ],
            }
            for s in sessions
        ]
    }


@router.post("/tutor/sessions/{session_id}/messages")
def send_tutor_message(
    session_id: str,
    payload: TutorMessageCreateRequest,
    user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = (
        db.query(TutorSession)
        .filter(TutorSession.id == session_id, TutorSession.student_id == user.id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Tutor session not found")

    lang = payload.language or session.language
    subj = db.query(Subject).filter(Subject.id == session.subject_id).first()
    topic = db.query(Topic).filter(Topic.id == session.topic_id).first() if session.topic_id else None
    history_rows = (
        db.query(TutorMessage)
        .filter(TutorMessage.session_id == session.id)
        .order_by(TutorMessage.created_at.asc())
        .all()
    )

    prompt = build_tutor_prompt(
        subj.name if subj else session.subject_id,
        topic.name if topic else None,
        lang,
        [{"role": h.role, "message": h.message} for h in history_rows],
        payload.message,
    )

    try:
        reply_text = gemini.generate_text(prompt)
    except AIProviderError as exc:
        raise HTTPException(status_code=503, detail={"code": exc.code, "message": exc.message}) from exc

    user_msg = TutorMessage(session_id=session.id, role="user", message=payload.message, language=lang)
    ai_msg = TutorMessage(session_id=session.id, role="assistant", message=reply_text, language=lang)
    db.add_all([user_msg, ai_msg])
    db.commit()
    db.refresh(ai_msg)

    return {
        "reply": {
            "id": ai_msg.id,
            "role": "assistant",
            "content": ai_msg.message,
            "language": lang,
            "timestamp": ai_msg.created_at.strftime("%H:%M"),
        }
    }


# --- MINDTRACE Complete Workflow ---
@router.post("/mindtrace/sessions")
def start_mindtrace(
    payload: MindtraceStartRequest,
    user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    topic = db.query(Topic).filter(Topic.id == payload.topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    bank_item = MINDTRACE_BANK.get(payload.topic_id) or MINDTRACE_BANK["topic-st-corr"]
    session = MindtraceSession(
        student_id=user.id,
        subject_id=topic.subject_id,
        topic_id=topic.id,
        state="awaiting_reasoning",
        language=payload.language,
        initial_question={
            "prompt": bank_item["initial_question"],
            "options": bank_item["initial_options"],
        },
        transfer_question={
            "prompt": bank_item["transfer_question"],
            "options": bank_item["transfer_options"],
            "correct_index": bank_item["correct_transfer_index"],
            "explanation": bank_item["transfer_explanation"],
        },
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return {
        "session_id": session.id,
        "state": session.state,
        "initial_question": session.initial_question,
    }


@router.post("/mindtrace/sessions/{session_id}/reasoning")
def submit_reasoning(
    session_id: str,
    payload: ReasoningRequest,
    user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = (
        db.query(MindtraceSession)
        .filter(MindtraceSession.id == session_id, MindtraceSession.student_id == user.id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="MINDTRACE session not found")

    topic = db.query(Topic).filter(Topic.id == session.topic_id).first()
    subj = db.query(Subject).filter(Subject.id == session.subject_id).first()
    selected_opt = session.initial_question["options"][payload.selected_option_index]

    prompt = build_diagnosis_prompt(
        subj.name if subj else "",
        topic.name if topic else "",
        session.initial_question["prompt"],
        selected_opt,
        payload.reasoning,
        payload.language,
    )
    try:
        diagnosis = gemini.generate_structured(prompt, DiagnosisOutput)
    except AIProviderError as exc:
        raise HTTPException(status_code=503, detail={"code": exc.code, "message": exc.message}) from exc

    session.selected_option_index = payload.selected_option_index
    session.student_reasoning = payload.reasoning
    session.language = payload.language
    session.diagnosis = diagnosis.model_dump()
    session.state = "diagnosed"
    db.commit()
    return {"state": session.state, "diagnosis": session.diagnosis}


@router.post("/mindtrace/sessions/{session_id}/challenge")
def get_challenge(
    session_id: str,
    user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = (
        db.query(MindtraceSession)
        .filter(MindtraceSession.id == session_id, MindtraceSession.student_id == user.id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="MINDTRACE session not found")
    if session.challenge:
        return {"state": session.state, "challenge": session.challenge}

    topic = db.query(Topic).filter(Topic.id == session.topic_id).first()
    subj = db.query(Subject).filter(Subject.id == session.subject_id).first()
    prompt = build_challenge_prompt(
        subj.name if subj else "",
        topic.name if topic else "",
        session.diagnosis or {},
        session.language,
    )
    try:
        challenge = gemini.generate_structured(prompt, ChallengeOutput)
    except AIProviderError as exc:
        raise HTTPException(status_code=503, detail={"code": exc.code, "message": exc.message}) from exc

    session.challenge = challenge.model_dump()
    session.state = "awaiting_teachback"
    db.commit()
    return {"state": session.state, "challenge": session.challenge}


@router.post("/mindtrace/sessions/{session_id}/teachback")
def submit_teachback(
    session_id: str,
    payload: TeachbackRequest,
    user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = (
        db.query(MindtraceSession)
        .filter(MindtraceSession.id == session_id, MindtraceSession.student_id == user.id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="MINDTRACE session not found")

    topic = db.query(Topic).filter(Topic.id == session.topic_id).first()
    prompt = build_teachback_prompt(
        topic.name if topic else "",
        session.challenge or {},
        payload.explanation,
        payload.language,
    )
    try:
        evaluation = gemini.generate_structured(prompt, TeachbackEvaluation)
    except AIProviderError as exc:
        raise HTTPException(status_code=503, detail={"code": exc.code, "message": exc.message}) from exc

    session.teachback_text = payload.explanation
    session.evaluation = evaluation.model_dump()
    session.state = "transfer_pending"
    db.commit()

    safe_transfer = {
        "prompt": session.transfer_question["prompt"],
        "options": session.transfer_question["options"],
    }
    return {"state": session.state, "evaluation": session.evaluation, "transfer_question": safe_transfer}


@router.post("/mindtrace/sessions/{session_id}/transfer")
def submit_transfer(
    session_id: str,
    payload: TransferRequest,
    user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = (
        db.query(MindtraceSession)
        .filter(MindtraceSession.id == session_id, MindtraceSession.student_id == user.id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="MINDTRACE session not found")

    if session.state == "completed" and session.outcome:
        return {
            "state": session.state,
            "transfer_correct": session.transfer_correct,
            "outcome": session.outcome,
            "explanation": session.transfer_question.get("explanation", ""),
        }

    is_correct = payload.selected_option_index == session.transfer_question["correct_index"]
    eval_level = (session.evaluation or {}).get("evaluation", "partial")
    outcome = compute_mindtrace_outcome(eval_level, is_correct)

    session.transfer_answer_index = payload.selected_option_index
    session.transfer_correct = is_correct
    session.outcome = outcome
    session.state = "completed"

    # Update TopicMastery & Misconception Map
    mastery_boost = 85 if outcome == "corrected" else 62 if outcome == "developing" else 35
    tm = (
        db.query(TopicMastery)
        .filter(TopicMastery.student_id == user.id, TopicMastery.topic_id == session.topic_id)
        .first()
    )
    if tm:
        tm.proficiency = mastery_boost
    else:
        db.add(TopicMastery(student_id=user.id, topic_id=session.topic_id, proficiency=mastery_boost, target=80))

    diag = session.diagnosis or {}
    code = diag.get("misconception_code", "CONCEPT_GAP")
    misc = (
        db.query(Misconception)
        .filter(Misconception.student_id == user.id, Misconception.topic_id == session.topic_id)
        .first()
    )
    if misc:
        misc.status = outcome
        misc.confidence = diag.get("confidence", misc.confidence)
    else:
        misc = Misconception(
            student_id=user.id,
            subject_id=session.subject_id,
            topic_id=session.topic_id,
            code=code,
            title=diag.get("misconception_title", "Conceptual Gap"),
            description=diag.get("conceptual_explanation", ""),
            status=outcome,
            confidence=diag.get("confidence", 0.8),
        )
        db.add(misc)
        db.flush()

    db.add(
        MisconceptionEvent(
            misconception_id=misc.id,
            session_id=session.id,
            event_type="completed",
            evidence={"outcome": outcome, "transfer_correct": is_correct},
        )
    )
    db.commit()

    return {
        "state": session.state,
        "transfer_correct": is_correct,
        "outcome": outcome,
        "explanation": session.transfer_question.get("explanation", ""),
    }


@router.get("/mindtrace/map")
def get_mindtrace_map(user: Profile = Depends(get_current_user), db: Session = Depends(get_db)):
    nodes = db.query(Misconception).filter(Misconception.student_id == user.id).all()
    masteries = {
        m.topic_id: m.proficiency for m in db.query(TopicMastery).filter(TopicMastery.student_id == user.id).all()
    }
    subjects = {s.id: s.name for s in db.query(Subject).all()}
    topics = {t.id: t.name for t in db.query(Topic).all()}

    return {
        "nodes": [
            {
                "id": n.id,
                "subjectName": subjects.get(n.subject_id, n.subject_id),
                "topicName": topics.get(n.topic_id, n.topic_id),
                "topicId": n.topic_id,
                "code": n.code,
                "title": n.title,
                "description": n.description,
                "status": n.status,
                "confidence": n.confidence,
                "lastAttempt": n.updated_at.strftime("%Y-%m-%d %H:%M"),
                "nextAction": "Verified — maintain" if n.status == "corrected" else "Investigate in MINDTRACE",
                "nodeType": n.node_type,
                "mastery": masteries.get(n.topic_id) or 20,
                "x": n.pos_x,
                "y": n.pos_y,
                "relations": [],
            }
            for n in nodes
        ]
    }
