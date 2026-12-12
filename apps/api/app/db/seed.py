from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.models import Misconception, Profile, Subject, Topic, TopicMastery

SEED_SUBJECTS = [
    {
        "id": "subj-python",
        "name": "Python Programming",
        "slug": "python-programming",
        "description": "Core execution model, memory references, mutable defaults, closures, and Pythonic data structures.",
        "accent": "cyan",
        "topics": [
            ("topic-py-mutable", "Mutable Default Arguments", "mutable-default-arguments", "Function definition-time binding vs call-time allocation.", "Intermediate"),
            ("topic-py-refs", "Object References & Aliasing", "object-references", "Shallow vs deep copy, list aliasing, and identity vs equality.", "Foundational"),
            ("topic-py-gen", "Generators & Lazy Evaluation", "generators", "Iterator protocol, yield suspension, and memory efficiency.", "Advanced"),
        ],
    },
    {
        "id": "subj-dbms",
        "name": "Database Management Systems",
        "slug": "dbms",
        "description": "Relational algebra, SQL three-valued NULL logic, normalization (BCNF/3NF), and ACID transactions.",
        "accent": "indigo",
        "topics": [
            ("topic-db-null", "SQL Three-Valued NULL Logic", "sql-null-logic", "Why NULL = NULL evaluates to UNKNOWN instead of TRUE.", "Foundational"),
            ("topic-db-norm", "Normalization & Functional Dependencies", "normalization", "Eliminating update anomalies across 2NF, 3NF, and BCNF.", "Intermediate"),
            ("topic-db-acid", "Transaction Isolation Levels", "isolation-levels", "Dirty reads, phantom reads, and snapshot isolation.", "Advanced"),
        ],
    },
    {
        "id": "subj-stats",
        "name": "Statistics",
        "slug": "statistics",
        "description": "Inferential reasoning, confounding variables, p-value interpretation, and conditional probability.",
        "accent": "emerald",
        "topics": [
            ("topic-st-corr", "Correlation vs Causation", "correlation-vs-causation", "Identifying confounders, spurious correlation, and causal inference.", "Foundational"),
            ("topic-st-pval", "Hypothesis Testing & P-Values", "p-values", "Conditional probability under H0 vs probability that H0 is true.", "Intermediate"),
            ("topic-st-bayes", "Bayes Theorem & Base Rates", "bayes-theorem", "Updating posterior beliefs when base rates are skewed.", "Advanced"),
        ],
    },
]

ASSESSMENT_BANK = {
    "subj-python": [
        {
            "id": "q-py-1",
            "topic_id": "topic-py-mutable",
            "topic_name": "Mutable Default Arguments",
            "prompt": "What does `append_item(2)` return after `append_item(1)` was already called on `def append_item(x, lst=[]): lst.append(x); return lst`?",
            "options": ["[2]", "[1, 2]", "TypeError", "[2, 1]"],
            "correct_index": 1,
            "explanation": "Default arguments in Python are evaluated once at function definition time (`def`), not on each call, so `lst` is shared across calls.",
        },
        {
            "id": "q-py-2",
            "topic_id": "topic-py-refs",
            "topic_name": "Object References & Aliasing",
            "prompt": "Given `a = [1, 2]; b = a; b.append(3)`, what is `a`?",
            "options": ["[1, 2]", "[1, 2, 3]", "None", "Raises ValueError"],
            "correct_index": 1,
            "explanation": "`b = a` binds `b` to the exact same list object in memory rather than creating a copy.",
        },
        {
            "id": "q-py-3",
            "topic_id": "topic-py-gen",
            "topic_name": "Generators & Lazy Evaluation",
            "prompt": "When does the body of a generator function (using `yield`) begin executing?",
            "options": [
                "Immediately when the function is called",
                "When `next()` or iteration is first requested on the generator object",
                "At module import time",
                "Only after `return` is reached",
            ],
            "correct_index": 1,
            "explanation": "Calling a generator function returns a generator iterator; execution pauses until `next()` is invoked.",
        },
    ],
    "subj-dbms": [
        {
            "id": "q-db-1",
            "topic_id": "topic-db-null",
            "topic_name": "SQL Three-Valued NULL Logic",
            "prompt": "In standard SQL, what does `SELECT * FROM users WHERE bonus = NULL;` return?",
            "options": ["All rows where bonus is NULL", "All rows where bonus is 0", "Zero rows (empty set)", "A syntax error"],
            "correct_index": 2,
            "explanation": "`bonus = NULL` evaluates to `UNKNOWN`, never `TRUE`. You must use `IS NULL`.",
        },
        {
            "id": "q-db-2",
            "topic_id": "topic-db-norm",
            "topic_name": "Normalization & Functional Dependencies",
            "prompt": "Which normal form eliminates transitive dependencies of non-prime attributes on a candidate key?",
            "options": ["1NF", "2NF", "3NF", "4NF"],
            "correct_index": 2,
            "explanation": "Third Normal Form (3NF) removes transitive functional dependencies.",
        },
        {
            "id": "q-db-3",
            "topic_id": "topic-db-acid",
            "topic_name": "Transaction Isolation Levels",
            "prompt": "Which anomaly is prevented by `READ COMMITTED` in standard SQL?",
            "options": ["Dirty reads", "Phantom reads", "Lost updates", "Serialization skew"],
            "correct_index": 0,
            "explanation": "`READ COMMITTED` ensures a transaction only reads committed data, preventing dirty reads.",
        },
    ],
    "subj-stats": [
        {
            "id": "q-st-1",
            "topic_id": "topic-st-corr",
            "topic_name": "Correlation vs Causation",
            "prompt": "Ice cream sales and drowning incidents both rise sharply in July (r = 0.89). What is the most scientifically accurate conclusion?",
            "options": [
                "Eating ice cream causes higher drowning risk",
                "Drowning news drives ice cream purchases",
                "A confounding variable (summer temperature) drives both",
                "Correlation coefficient is invalid above 0.8",
            ],
            "correct_index": 2,
            "explanation": "Strong correlation between two variables can be driven by a third confounding variable—here, warm weather.",
        },
        {
            "id": "q-st-2",
            "topic_id": "topic-st-pval",
            "topic_name": "Hypothesis Testing & P-Values",
            "prompt": "A p-value of 0.03 means:",
            "options": [
                "There is a 3% probability that the null hypothesis is true",
                "If the null hypothesis were true, observing data at least this extreme has 3% probability",
                "The effect size is 97% important",
                "The experiment has 3% measurement error",
            ],
            "correct_index": 1,
            "explanation": "The p-value is P(data as extreme or more | H0 is true), not P(H0 is true | data).",
        },
        {
            "id": "q-st-3",
            "topic_id": "topic-st-bayes",
            "topic_name": "Bayes Theorem & Base Rates",
            "prompt": "A test is 99% accurate, but the condition affects only 1 in 10,000 people. If someone tests positive, the probability they actually have the condition is:",
            "options": ["99%", "Around 50%", "Under 10% (very low due to base rate)", "0%"],
            "correct_index": 2,
            "explanation": "With a very low base rate (0.01%), false positives (1% of 9,999 ≈ 100) far outnumber true positives (~1).",
        },
    ],
}


def seed_student_defaults(db: Session, student_id: str) -> None:
    if db.query(TopicMastery).filter(TopicMastery.student_id == student_id).count() == 0:
        defaults = {
            "topic-py-mutable": 34,
            "topic-py-refs": 74,
            "topic-py-gen": None,
            "topic-db-null": 48,
            "topic-db-norm": 84,
            "topic-db-acid": None,
            "topic-st-corr": 42,
            "topic-st-pval": 65,
            "topic-st-bayes": None,
        }
        for tid, prof in defaults.items():
            db.add(TopicMastery(student_id=student_id, topic_id=tid, proficiency=prof, target=80))

    if db.query(Misconception).filter(Misconception.student_id == student_id).count() == 0:
        initial_nodes = [
            ("subj-stats", "topic-st-corr", "CORRELATION_CAUSATION", "Correlation vs Causation", "Confounding variables can produce high r-values without causal mechanisms.", "detected", 0.88, "concept", 48, 26),
            ("subj-python", "topic-py-mutable", "CALL_TIME_DEFAULT_EVAL", "Mutable Default Arguments", "Default arguments bind at def execution time, not per function call.", "unresolved", 0.91, "skill", 28, 44),
            ("subj-python", "topic-py-refs", "SHALLOW_ALIASING", "Object References", "Variable assignment binds names to shared objects in memory.", "developing", 0.76, "concept", 24, 70),
            ("subj-dbms", "topic-db-null", "NULL_AS_EMPTY_VALUE", "Three-Valued NULL Logic", "Comparisons with NULL return UNKNOWN rather than TRUE or FALSE.", "developing", 0.84, "fact", 50, 74),
            ("subj-dbms", "topic-db-norm", "TRANSITIVE_DEP", "3NF & Normalization", "Eliminates transitive dependencies to prevent update anomalies.", "corrected", 0.94, "concept", 72, 66),
            ("subj-stats", "topic-st-pval", "P_VALUE_INVERSION", "P-Value Interpretation", "P(Data | H0) is distinct from P(H0 | Data).", "developing", 0.79, "concept", 56, 46),
            ("subj-stats", "topic-st-bayes", "BASE_RATE_NEGLECT", "Base Rate Updating", "Posterior probability depends heavily on prior prevalence.", "detected", 0.72, "skill", 76, 34),
        ]
        for subj_id, tid, code, title, desc, status, conf, ntype, px, py in initial_nodes:
            db.add(
                Misconception(
                    student_id=student_id,
                    subject_id=subj_id,
                    topic_id=tid,
                    code=code,
                    title=title,
                    description=desc,
                    status=status,
                    confidence=conf,
                    node_type=ntype,
                    pos_x=px,
                    pos_y=py,
                )
            )
    db.commit()


def run_seed(db: Session) -> None:
    for s in SEED_SUBJECTS:
        if not db.query(Subject).filter(Subject.id == s["id"]).first():
            db.add(
                Subject(
                    id=s["id"],
                    name=s["name"],
                    slug=s["slug"],
                    description=s["description"],
                    accent=s["accent"],
                    active=True,
                )
            )
        for tid, tname, tslug, tdesc, tdiff in s["topics"]:
            if not db.query(Topic).filter(Topic.id == tid).first():
                db.add(
                    Topic(
                        id=tid,
                        subject_id=s["id"],
                        name=tname,
                        slug=tslug,
                        description=tdesc,
                        difficulty=tdiff,
                    )
                )
    db.commit()

    demo_email = "aarav.k@college.edu"
    demo = db.query(Profile).filter(Profile.email == demo_email).first()
    if not demo:
        demo = Profile(
            email=demo_email,
            password_hash=hash_password("demo1234"),
            name="Aarav Kulkarni",
            preferred_language="en",
            education_level="B.Tech Computer Science (Sem 4)",
        )
        db.add(demo)
        db.commit()
        db.refresh(demo)

    seed_student_defaults(db, demo.id)
