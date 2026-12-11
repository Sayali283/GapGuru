import {
  AssessmentQuestion,
  MasteryBand,
  MindtraceScenario,
  MisconceptionRecord,
  Subject,
  SupportedLanguage,
} from "@/types/gapguru";

export function getMasteryBand(proficiency: number | null): MasteryBand {
  if (proficiency === null) return "not_assessed";
  if (proficiency <= 39) return "Beginner";
  if (proficiency <= 69) return "Developing";
  if (proficiency <= 79) return "Near mastery";
  return "Mastered";
}

export const LANGUAGE_LABELS: Record<SupportedLanguage, { name: string; native: string }> = {
  en: { name: "English", native: "EN" },
  hi: { name: "Hindi", native: "हिंदी" },
  mr: { name: "Marathi", native: "मराठी" },
};

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: "subj-python",
    name: "Python Programming",
    slug: "python-programming",
    description:
      "Core execution model, memory references, mutable defaults, closures, and Pythonic data structures.",
    accent: "cyan",
    topics: [
      {
        id: "topic-py-mutable",
        subjectId: "subj-python",
        name: "Mutable Default Arguments",
        slug: "mutable-default-arguments",
        description: "Function definition-time binding vs call-time allocation.",
        difficulty: "Intermediate",
        proficiency: 34,
        targetProficiency: 80,
      },
      {
        id: "topic-py-refs",
        subjectId: "subj-python",
        name: "Object References & Aliasing",
        slug: "object-references",
        description: "Shallow vs deep copy, list aliasing, and identity vs equality.",
        difficulty: "Foundational",
        proficiency: 74,
        targetProficiency: 80,
      },
      {
        id: "topic-py-gen",
        subjectId: "subj-python",
        name: "Generators & Lazy Evaluation",
        slug: "generators",
        description: "Iterator protocol, yield suspension, and memory efficiency.",
        difficulty: "Advanced",
        proficiency: null,
        targetProficiency: 80,
      },
    ],
  },
  {
    id: "subj-dbms",
    name: "Database Management Systems",
    slug: "dbms",
    description:
      "Relational algebra, SQL three-valued NULL logic, normalization (BCNF/3NF), and ACID transactions.",
    accent: "indigo",
    topics: [
      {
        id: "topic-db-null",
        subjectId: "subj-dbms",
        name: "SQL Three-Valued NULL Logic",
        slug: "sql-null-logic",
        description: "Why NULL = NULL evaluates to UNKNOWN instead of TRUE.",
        difficulty: "Foundational",
        proficiency: 48,
        targetProficiency: 80,
      },
      {
        id: "topic-db-norm",
        subjectId: "subj-dbms",
        name: "Normalization & Functional Dependencies",
        slug: "normalization",
        description: "Eliminating update anomalies across 2NF, 3NF, and BCNF.",
        difficulty: "Intermediate",
        proficiency: 84,
        targetProficiency: 80,
      },
      {
        id: "topic-db-acid",
        subjectId: "subj-dbms",
        name: "Transaction Isolation Levels",
        slug: "isolation-levels",
        description: "Dirty reads, phantom reads, and snapshot isolation.",
        difficulty: "Advanced",
        proficiency: null,
        targetProficiency: 80,
      },
    ],
  },
  {
    id: "subj-stats",
    name: "Statistics",
    slug: "statistics",
    description:
      "Inferential reasoning, confounding variables, p-value interpretation, and conditional probability.",
    accent: "emerald",
    topics: [
      {
        id: "topic-st-corr",
        subjectId: "subj-stats",
        name: "Correlation vs Causation",
        slug: "correlation-vs-causation",
        description: "Identifying confounders, spurious correlation, and causal inference.",
        difficulty: "Foundational",
        proficiency: 42,
        targetProficiency: 80,
      },
      {
        id: "topic-st-pval",
        subjectId: "subj-stats",
        name: "Hypothesis Testing & P-Values",
        slug: "p-values",
        description: "Conditional probability under H0 vs probability that H0 is true.",
        difficulty: "Intermediate",
        proficiency: 65,
        targetProficiency: 80,
      },
      {
        id: "topic-st-bayes",
        subjectId: "subj-stats",
        name: "Bayes Theorem & Base Rates",
        slug: "bayes-theorem",
        description: "Updating posterior beliefs when base rates are skewed.",
        difficulty: "Advanced",
        proficiency: null,
        targetProficiency: 80,
      },
    ],
  },
];

export const ASSESSMENT_QUESTIONS: Record<string, AssessmentQuestion[]> = {
  "subj-python": [
    {
      id: "q-py-1",
      topicId: "topic-py-mutable",
      topicName: "Mutable Default Arguments",
      prompt:
        "What does `append_item(2)` return after `append_item(1)` was already called on `def append_item(x, lst=[]): lst.append(x); return lst`?",
      options: ["[2]", "[1, 2]", "TypeError", "[2, 1]"],
      correctIndex: 1,
      explanation:
        "Default arguments in Python are evaluated once at function definition time (`def`), not on each call, so `lst` is shared across calls.",
    },
    {
      id: "q-py-2",
      topicId: "topic-py-refs",
      topicName: "Object References & Aliasing",
      prompt:
        "Given `a = [1, 2]; b = a; b.append(3)`, what is `a`?",
      options: ["[1, 2]", "[1, 2, 3]", "None", "Raises ValueError"],
      correctIndex: 1,
      explanation:
        "`b = a` binds `b` to the exact same list object in memory rather than creating a copy.",
    },
    {
      id: "q-py-3",
      topicId: "topic-py-gen",
      topicName: "Generators & Lazy Evaluation",
      prompt: "When does the body of a generator function (using `yield`) begin executing?",
      options: [
        "Immediately when the function is called",
        "When `next()` or iteration is first requested on the generator object",
        "At module import time",
        "Only after `return` is reached",
      ],
      correctIndex: 1,
      explanation:
        "Calling a generator function returns a generator iterator; execution pauses until `next()` is invoked.",
    },
  ],
  "subj-dbms": [
    {
      id: "q-db-1",
      topicId: "topic-db-null",
      topicName: "SQL Three-Valued NULL Logic",
      prompt: "In standard SQL, what does `SELECT * FROM users WHERE bonus = NULL;` return?",
      options: [
        "All rows where bonus is NULL",
        "All rows where bonus is 0",
        "Zero rows (empty set)",
        "A syntax error",
      ],
      correctIndex: 2,
      explanation:
        "`bonus = NULL` evaluates to `UNKNOWN`, never `TRUE`. You must use `IS NULL`.",
    },
    {
      id: "q-db-2",
      topicId: "topic-db-norm",
      topicName: "Normalization & Functional Dependencies",
      prompt: "Which normal form eliminates transitive dependencies of non-prime attributes on a candidate key?",
      options: ["1NF", "2NF", "3NF", "4NF"],
      correctIndex: 2,
      explanation: "Third Normal Form (3NF) removes transitive functional dependencies.",
    },
    {
      id: "q-db-3",
      topicId: "topic-db-acid",
      topicName: "Transaction Isolation Levels",
      prompt: "Which anomaly is prevented by `READ COMMITTED` in standard SQL?",
      options: ["Dirty reads", "Phantom reads", "Lost updates", "Serialization skew"],
      correctIndex: 0,
      explanation: "`READ COMMITTED` ensures a transaction only reads committed data, preventing dirty reads.",
    },
  ],
  "subj-stats": [
    {
      id: "q-st-1",
      topicId: "topic-st-corr",
      topicName: "Correlation vs Causation",
      prompt:
        "Ice cream sales and drowning incidents both rise sharply in July (r = 0.89). What is the most scientifically accurate conclusion?",
      options: [
        "Eating ice cream causes higher drowning risk",
        "Drowning news drives ice cream purchases",
        "A confounding variable (summer temperature) drives both",
        "Correlation coefficient is invalid above 0.8",
      ],
      correctIndex: 2,
      explanation:
        "Strong correlation between two variables can be driven by a third confounding variable—here, warm weather.",
    },
    {
      id: "q-st-2",
      topicId: "topic-st-pval",
      topicName: "Hypothesis Testing & P-Values",
      prompt: "A p-value of 0.03 means:",
      options: [
        "There is a 3% probability that the null hypothesis is true",
        "If the null hypothesis were true, observing data at least this extreme has 3% probability",
        "The effect size is 97% important",
        "The experiment has 3% measurement error",
      ],
      correctIndex: 1,
      explanation:
        "The p-value is P(data as extreme or more | H0 is true), not P(H0 is true | data).",
    },
    {
      id: "q-st-3",
      topicId: "topic-st-bayes",
      topicName: "Bayes Theorem & Base Rates",
      prompt:
        "A test is 99% accurate, but the condition affects only 1 in 10,000 people. If someone tests positive, the probability they actually have the condition is:",
      options: ["99%", "Around 50%", "Under 10% (very low due to base rate)", "0%"],
      correctIndex: 2,
      explanation:
        "With a very low base rate (0.01%), false positives (1% of 9,999 ≈ 100) far outnumber true positives (~1).",
    },
  ],
};

export const MINDTRACE_SCENARIOS: Record<string, MindtraceScenario> = {
  "topic-st-corr": {
    topicId: "topic-st-corr",
    subjectName: "Statistics",
    topicName: "Correlation vs Causation",
    initialQuestion:
      "A campus study finds a strong positive correlation (r = 0.84) between carrying a scientific calculator to class and scoring above 85% in Calculus. A student concludes: 'If everyone buys a scientific calculator, average Calculus scores will rise.' Which option best evaluates this claim?",
    initialOptions: [
      "Valid — r = 0.84 is strong enough to prove direct causation.",
      "Invalid — correlation alone cannot prove causation; study motivation or prior math prep may be a confounder.",
      "Valid — positive correlation always means the first variable causes the second.",
      "Invalid — only negative correlations can indicate causation.",
    ],
    correctInitialIndex: 1,
    defaultReasoning:
      "Since r = 0.84 is very close to 1.0, carrying the calculator directly helps students get higher scores.",
    diagnosisByLang: {
      en: {
        diagnosis_status: "likely_misconception",
        misconception_code: "CORRELATION_CAUSATION",
        misconception_title: "Equating High Correlation (r) with Direct Causation",
        student_belief_summary:
          "You appear to treat a high correlation coefficient (r = 0.84) as proof that one variable directly causes the other.",
        evidence_from_response: [
          "Selected an option or reasoned that strong r-value proves direct causal impact.",
          "Did not account for lurking/confounding variables such as prior preparation.",
        ],
        conceptual_explanation:
          "Correlation measures how tightly two variables move together linearly, not why they move together. A third variable (confounder)—like student engagement or prior math aptitude—can drive both.",
        confidence: 0.88,
        recommended_strategy: "Use a confounding-variable counterexample to separate association from mechanism.",
        response_language: "en",
      },
      hi: {
        diagnosis_status: "likely_misconception",
        misconception_code: "CORRELATION_CAUSATION",
        misconception_title: "उच्च Correlation (r) को सीधा Causation मान लेना",
        student_belief_summary:
          "आपके उत्तर से लगता है कि आप उच्च correlation (r = 0.84) को इस बात का प्रमाण मान रहे हैं कि एक चीज़ दूसरी का सीधा कारण है।",
        evidence_from_response: [
          "उच्च r-मान के आधार पर सीधा कारण-परिणाम संबंध माना गया।",
          "तीसरे छिपे कारक (confounding variable) जैसे पढ़ाई की तैयारी पर विचार नहीं किया गया।",
        ],
        conceptual_explanation:
          "Correlation केवल यह बताता है कि दो variables साथ-साथ कैसे बदलते हैं, यह नहीं कि एक दूसरे को पैदा करता है। कोई तीसरा कारक (जैसे छात्र की रुचि) दोनों को बढ़ा सकता है।",
        confidence: 0.88,
        recommended_strategy: "एक confounding variable वाले उदाहरण से अंतर स्पष्ट करें।",
        response_language: "hi",
      },
      mr: {
        diagnosis_status: "likely_misconception",
        misconception_code: "CORRELATION_CAUSATION",
        misconception_title: "उच्च Correlation (r) ला थेट Causation समजणे",
        student_belief_summary:
          "तुमच्या उत्तरावरून असे दिसते की उच्च correlation (r = 0.84) म्हणजे एका घटकामुळे दुसरा घटक थेट घडतो असे तुम्ही मानता.",
        evidence_from_response: [
          "मोठ्या r-मूल्यावरून थेट कारण-परिणाम संबंध गृहीत धरला.",
          "तिसऱ्या लपलेल्या घटकाचा (confounding variable) विचार केला नाही.",
        ],
        conceptual_explanation:
          "Correlation फक्त दोन गोष्टी एकत्र कशा बदलतात हे दाखवते; ते कारण सिद्ध करत नाही. तिसरा घटक (उदा. अभ्यासाची तयारी) दोन्हीवर परिणाम करू शकतो.",
        confidence: 0.88,
        recommended_strategy: "Confounding variable च्या उदाहरणावरून संकल्पना तपासा.",
        response_language: "mr",
      },
    },
    challengeByLang: {
      en: {
        type: "Counterexample",
        title: "The Umbrella & Rain Paradox",
        content:
          "On days when more people carry umbrellas in Pune, traffic accidents also spike (r = 0.81). If we banned umbrellas tomorrow, would traffic accidents drop? No—because a third variable (heavy monsoon rain) causes both umbrella use and slippery roads!",
        promptHint: "Explain in your own words why banning umbrellas won't stop accidents, and connect it back to the calculator study.",
      },
      hi: {
        type: "Counterexample",
        title: "छाता और बारिश का विरोधाभास",
        content:
          "जिन दिनों ज़्यादा लोग छाता लेकर निकलते हैं, उन दिनों सड़क दुर्घटनाएँ भी बढ़ जाती हैं (r = 0.81)। अगर हम कल छातों पर प्रतिबंध लगा दें, तो क्या दुर्घटनाएँ कम होंगी? नहीं—क्योंकि भारी बारिश (तीसरा कारक) दोनों का कारण है!",
        promptHint: "अपने शब्दों में समझाएँ कि छाते बंद करने से दुर्घटनाएँ क्यों नहीं रुकेंगी, और इसे calculator वाले उदाहरण से जोड़ें।",
      },
      mr: {
        type: "Counterexample",
        title: "छत्री आणि पावसाचे उदाहरण",
        content:
          "ज्या दिवशी जास्त लोक छत्री घेऊन बाहेर पडतात, त्या दिवशी अपघातही वाढतात (r = 0.81). जर आपण उद्या छत्र्यांवर बंदी घातली, तर अपघात कमी होतील का? नाही—कारण मुसळधार पाऊस हा तिसरा घटक दोन्हीस कारणीभूत आहे!",
        promptHint: "तुमच्या शब्दांत सांगा की छत्र्या बंद केल्याने अपघात का थांबणार नाहीत आणि हे calculator च्या उदाहरणाशी जोडा.",
      },
    },
    transferQuestion:
      "A hospital dataset shows patients who visit the clinic more than 10 times a year have higher recovery rates from chronic fatigue (r = 0.76). Which experimental design or conclusion is most valid before recommending mandatory 10+ visits for everyone?",
    transferOptions: [
      "Mandate 10+ visits immediately because r = 0.76 proves visits cure fatigue.",
      "Check for confounders such as health insurance access or baseline nutrition, or run a randomized controlled trial.",
      "Drop the study because r is below 0.90.",
      "Assume recovery causes people to visit clinics more often.",
    ],
    correctTransferIndex: 1,
    transferExplanation:
      "Checking for confounders (insurance, nutrition, severity) or running an RCT isolates true causal effect from observational correlation.",
  },

  "topic-py-mutable": {
    topicId: "topic-py-mutable",
    subjectName: "Python Programming",
    topicName: "Mutable Default Arguments",
    initialQuestion:
      "Consider `def add_tag(tag, tags=[]): tags.append(tag); return tags`. A student calls `add_tag('ai')` and then `add_tag('ml')`. What do they expect vs what actually happens?",
    initialOptions: [
      "Returns ['ml'] because `tags=[]` resets on every function call.",
      "Returns ['ai', 'ml'] because the default list object is created once when `def` executes.",
      "Raises an UnboundLocalError on the second call.",
      "Returns ['ai'] because default arguments are immutable.",
    ],
    correctInitialIndex: 1,
    defaultReasoning:
      "Every time you call add_tag('ml'), Python re-runs the function header tags=[] and creates a fresh empty list.",
    diagnosisByLang: {
      en: {
        diagnosis_status: "likely_misconception",
        misconception_code: "CALL_TIME_DEFAULT_EVAL",
        misconception_title: "Assuming Default Arguments Re-evaluate Per Call",
        student_belief_summary:
          "You seem to believe Python evaluates `tags=[]` fresh each time `add_tag()` is invoked.",
        evidence_from_response: [
          "Assumed `tags=[]` creates a brand-new list on every function call.",
          "Overlooked that `def` is an executable statement that binds defaults once.",
        ],
        conceptual_explanation:
          "In Python, `def` executes once when the module loads and stores the default list object inside `add_tag.__defaults__`. Subsequent calls without `tags` mutate that exact same list.",
        confidence: 0.91,
        recommended_strategy: "Contrast definition-time binding with the `tags=None` sentinel pattern.",
        response_language: "en",
      },
      hi: {
        diagnosis_status: "likely_misconception",
        misconception_code: "CALL_TIME_DEFAULT_EVAL",
        misconception_title: "Default Arguments को हर Call पर नया मान लेना",
        student_belief_summary:
          "आप मान रहे हैं कि `add_tag()` हर बार कॉल होने पर `tags=[]` से नई खाली list बनाता है।",
        evidence_from_response: [
          "हर call पर नई list बनने की धारणा।",
          "यह अनदेखा किया गया कि `def` केवल एक बार default object को bind करता है।",
        ],
        conceptual_explanation:
          "Python में `def` चलते समय default list एक ही बार बनती है और `__defaults__` में सेव रहती है। हर call उसी एक list में बदलाव करता है।",
        confidence: 0.91,
        recommended_strategy: "`tags=None` पैटर्न से अंतर दिखाएँ।",
        response_language: "hi",
      },
      mr: {
        diagnosis_status: "likely_misconception",
        misconception_code: "CALL_TIME_DEFAULT_EVAL",
        misconception_title: "Default Arguments प्रत्येक Call ला नवीन तयार होतात असे मानणे",
        student_belief_summary:
          "तुम्ही मानता की प्रत्येक वेळी `add_tag()` कॉल केल्यावर `tags=[]` नवीन रिकामी list तयार करते.",
        evidence_from_response: [
          "प्रत्येक call ला नवीन list मिळेल असे गृहीत धरले.",
          "`def` हे स्टेटमेंट फक्त एकदाच default bind करते हे लक्षात घेतले नाही.",
        ],
        conceptual_explanation:
          "Python मध्ये `def` रन होताना default list एकदाच तयार होते आणि `__defaults__` मध्ये राहते. पुढील calls त्याच list मध्ये बदल करतात.",
        confidence: 0.91,
        recommended_strategy: "`tags=None` पॅटर्न वापरून स्पष्ट करा.",
        response_language: "mr",
      },
    },
    challengeByLang: {
      en: {
        type: "Guided Question",
        title: "The Shared Whiteboard Analogy",
        content:
          "Think of `def` as hanging a single physical whiteboard in a classroom. Calling `add_tag('ai')` writes 'ai' on that board. Calling `add_tag('ml')` doesn't buy a new whiteboard—it writes 'ml' right below 'ai'! How does `def add_tag(tag, tags=None): if tags is None: tags = []` fix this?",
        promptHint: "Explain why `None` + `if tags is None` gives each call its own fresh list.",
      },
      hi: {
        type: "Guided Question",
        title: "साझा व्हाइटबोर्ड का उदाहरण",
        content:
          "`def` को कमरे में एक व्हाइटबोर्ड टांगने जैसा समझें। पहली call उस पर 'ai' लिखती है, दूसरी call नया बोर्ड नहीं खरीदती—उसी पर 'ml' लिखती है! `tags=None` और `if tags is None: tags = []` इसे कैसे ठीक करता है?",
        promptHint: "बताएँ कि `tags=None` लिखने से हर call को नई list क्यों मिलती है।",
      },
      mr: {
        type: "Guided Question",
        title: "सामायिक व्हाईटबोर्डचे उदाहरण",
        content:
          "`def` म्हणजे वर्गात एक व्हाईटबोर्ड लावण्यासारखे आहे. पहिला call त्यावर 'ai' लिहितो, तर दुसरा call त्याच बोर्डवर 'ml' लिहितो! `tags=None` आणि `if tags is None: tags = []` ही समस्या कशी सोडवते?",
        promptHint: "`None` वापरल्यामुळे प्रत्येक call ला स्वतंत्र list का मिळते ते सांगा.",
      },
    },
    transferQuestion:
      "You write `def register_score(score, history={}): history[len(history)] = score; return history`. What is the safest refactor to prevent scores from leaking between different students?",
    transferOptions: [
      "Keep `history={}` but call `history.clear()` at the end.",
      "Use `history=None` and initialize `if history is None: history = {}` inside the function body.",
      "Change `{}` to `dict()` in the function signature.",
      "Use a global dictionary instead.",
    ],
    correctTransferIndex: 1,
    transferExplanation:
      "Using `history=None` and creating `{}` inside the function body ensures a fresh dictionary on every call.",
  },

  "topic-db-null": {
    topicId: "topic-db-null",
    subjectName: "Database Management Systems",
    topicName: "SQL Three-Valued NULL Logic",
    initialQuestion:
      "A student runs `SELECT name FROM students WHERE scholarship != 'Merit';` expecting to see students who have `scholarship = NULL` (no scholarship). Why are those students missing?",
    initialOptions: [
      "SQL automatically deletes rows with NULL during SELECT.",
      "`NULL != 'Merit'` evaluates to UNKNOWN, not TRUE, so WHERE filters those rows out.",
      "NULL is treated as an empty string '' which equals 'Merit'.",
      "The `!=` operator only works on integers.",
    ],
    correctInitialIndex: 1,
    defaultReasoning:
      "NULL means nothing, so nothing is obviously not equal to 'Merit', which should be TRUE.",
    diagnosisByLang: {
      en: {
        diagnosis_status: "likely_misconception",
        misconception_code: "NULL_AS_EMPTY_VALUE",
        misconception_title: "Treating SQL NULL as a Known Empty Value in Boolean Logic",
        student_belief_summary:
          "You appear to treat `NULL` as a concrete 'nothing' value that can be compared with `=` or `!=` to yield TRUE/FALSE.",
        evidence_from_response: [
          "Expected `NULL != 'Merit'` to evaluate to TRUE.",
          "Applied two-valued (TRUE/FALSE) logic instead of SQL's three-valued logic.",
        ],
        conceptual_explanation:
          "In SQL, `NULL` represents an unknown or missing value. Any comparison (`=`, `!=`, `<`) with `NULL` produces `UNKNOWN`, and `WHERE` only keeps rows where the predicate is `TRUE`.",
        confidence: 0.9,
        recommended_strategy: "Use the 'sealed envelope' analogy for UNKNOWN vs FALSE.",
        response_language: "en",
      },
      hi: {
        diagnosis_status: "likely_misconception",
        misconception_code: "NULL_AS_EMPTY_VALUE",
        misconception_title: "SQL NULL को एक ज्ञात खाली मान समझना",
        student_belief_summary:
          "आप `NULL` को एक ज्ञात 'खाली' मान समझ रहे हैं जिसकी तुलना `=` या `!=` से TRUE/FALSE में हो सकती है।",
        evidence_from_response: [
          "`NULL != 'Merit'` को TRUE मान लिया गया।",
          "SQL के Three-Valued Logic (TRUE/FALSE/UNKNOWN) की जगह Two-Valued Logic लगाया गया।",
        ],
        conceptual_explanation:
          "SQL में `NULL` का अर्थ 'अज्ञात' (Unknown) है। किसी भी अज्ञात मान से `!=` की तुलना करने पर परिणाम `UNKNOWN` आता है, और `WHERE` केवल `TRUE` पंक्तियाँ दिखाता है।",
        confidence: 0.9,
        recommended_strategy: "बंद लिफाफे (Sealed Envelope) के उदाहरण से समझाएँ।",
        response_language: "hi",
      },
      mr: {
        diagnosis_status: "likely_misconception",
        misconception_code: "NULL_AS_EMPTY_VALUE",
        misconception_title: "SQL NULL ला एक ज्ञात रिकामे मूल्य मानणे",
        student_belief_summary:
          "तुम्ही `NULL` ला एक ठोस 'काहीही नाही' मूल्य मानता ज्याची `=` किंवा `!=` ने TRUE/FALSE मध्ये तुलना होऊ शकते.",
        evidence_from_response: [
          "`NULL != 'Merit'` हे TRUE येईल असे मानले.",
          "SQL च्या Three-Valued Logic ऐवजी Two-Valued Logic वापरले.",
        ],
        conceptual_explanation:
          "SQL मध्ये `NULL` म्हणजे अज्ञात (Unknown) मूल्य. अज्ञात मूल्याशी कोणतीही तुलना केल्यास `UNKNOWN` मिळते, आणि `WHERE` फक्त `TRUE` ओळी ठेवते.",
        confidence: 0.9,
        recommended_strategy: "बंद लिफाफ्याच्या (Sealed Envelope) उदाहरणाने समजावून सांगा.",
        response_language: "mr",
      },
    },
    challengeByLang: {
      en: {
        type: "Analogy",
        title: "The Sealed Envelope Test",
        content:
          "Imagine a sealed envelope with an unknown number inside. If I ask 'Is the number inside NOT equal to 5?', you cannot truthfully answer YES or NO—you must answer UNKNOWN! That's why SQL requires `scholarship IS NULL OR scholarship != 'Merit'`.",
        promptHint: "In your own words, explain why `!=` fails on NULL and how `IS NULL` solves it.",
      },
      hi: {
        type: "Analogy",
        title: "बंद लिफाफे का परीक्षण",
        content:
          "मान लें एक बंद लिफाफे में कोई संख्या है। अगर मैं पूछूँ 'क्या अंदर की संख्या 5 के बराबर नहीं है?', तो आप हाँ या ना नहीं कह सकते—उत्तर UNKNOWN होगा! इसलिए SQL में `IS NULL` ज़रूरी है।",
        promptHint: "अपने शब्दों में बताएँ कि `!=` NULL पर काम क्यों नहीं करता और `IS NULL` कैसे मदद करता है।",
      },
      mr: {
        type: "Analogy",
        title: "बंद लिफाफ्याची चाचणी",
        content:
          "समजा एका बंद लिफाफ्यात एक संख्या आहे. जर मी विचारले 'आतील संख्या 5 पेक्षा वेगळी आहे का?', तर तुम्ही हो किंवा नाही म्हणू शकत नाही—उत्तर UNKNOWN येईल! म्हणून SQL मध्ये `IS NULL` लागते.",
        promptHint: "`!=` NULL वर का चालत नाही आणि `IS NULL` कसे काम करते ते तुमच्या शब्दांत सांगा.",
      },
    },
    transferQuestion:
      "You want to find all orders where `discount_code` is either missing or not equal to `'VIP20'`. Which `WHERE` clause returns the correct rows?",
    transferOptions: [
      "WHERE discount_code != 'VIP20'",
      "WHERE discount_code <> 'VIP20' AND discount_code != NULL",
      "WHERE discount_code IS NULL OR discount_code != 'VIP20'",
      "WHERE NOT (discount_code = NULL)",
    ],
    correctTransferIndex: 2,
    transferExplanation:
      "`IS NULL` explicitly catches missing values while `!= 'VIP20'` catches known non-VIP20 codes.",
  },
};

export const INITIAL_STAR_MAP_NODES: MisconceptionRecord[] = [
  {
    id: "node-stats-corr",
    subjectName: "Statistics",
    topicName: "Correlation vs Causation",
    code: "CORRELATION_CAUSATION",
    title: "Correlation vs Causation",
    description: "Confounding variables can produce high r-values without causal mechanisms.",
    status: "detected",
    confidence: 0.88,
    lastAttempt: "2 mins ago",
    nextAction: "Run MINDTRACE Challenge",
    nodeType: "concept",
    mastery: 42,
    x: 48,
    y: 26,
    relations: [
      { targetId: "node-stats-pval", label: "requires" },
      { targetId: "node-stats-bayes", label: "extends" },
    ],
  },
  {
    id: "node-py-mutable",
    subjectName: "Python Programming",
    topicName: "Mutable Default Arguments",
    code: "CALL_TIME_DEFAULT_EVAL",
    title: "Mutable Default Arguments",
    description: "Default arguments bind at `def` execution time, not per function call.",
    status: "unresolved",
    confidence: 0.91,
    lastAttempt: "18 mins ago",
    nextAction: "Investigate in MINDTRACE",
    nodeType: "skill",
    mastery: 34,
    x: 28,
    y: 44,
    relations: [{ targetId: "node-py-refs", label: "builds on" }],
  },
  {
    id: "node-py-refs",
    subjectName: "Python Programming",
    topicName: "Object References & Aliasing",
    code: "SHALLOW_ALIASING",
    title: "Object References",
    description: "Variable assignment binds names to shared objects in memory.",
    status: "developing",
    confidence: 0.76,
    lastAttempt: "1 hour ago",
    nextAction: "Verify transfer problem",
    nodeType: "concept",
    mastery: 74,
    x: 24,
    y: 70,
    relations: [],
  },
  {
    id: "node-db-null",
    subjectName: "Database Management Systems",
    topicName: "SQL Three-Valued NULL Logic",
    code: "NULL_AS_EMPTY_VALUE",
    title: "Three-Valued NULL Logic",
    description: "Comparisons with NULL return UNKNOWN rather than TRUE or FALSE.",
    status: "developing",
    confidence: 0.84,
    lastAttempt: "Yesterday",
    nextAction: "Complete Teach-back",
    nodeType: "fact",
    mastery: 48,
    x: 50,
    y: 74,
    relations: [{ targetId: "node-db-norm", label: "requires" }],
  },
  {
    id: "node-db-norm",
    subjectName: "Database Management Systems",
    topicName: "Normalization & Functional Dependencies",
    code: "TRANSITIVE_DEP",
    title: "3NF & Normalization",
    description: "Eliminates transitive dependencies to prevent update anomalies.",
    status: "corrected",
    confidence: 0.94,
    lastAttempt: "Yesterday",
    nextAction: "Verified — maintain",
    nodeType: "concept",
    mastery: 84,
    x: 72,
    y: 66,
    relations: [],
  },
  {
    id: "node-stats-pval",
    subjectName: "Statistics",
    topicName: "Hypothesis Testing & P-Values",
    code: "P_VALUE_INVERSION",
    title: "P-Value Interpretation",
    description: "P(Data | H0) is distinct from P(H0 | Data).",
    status: "developing",
    confidence: 0.79,
    lastAttempt: "3 hours ago",
    nextAction: "Practice in AI Tutor",
    nodeType: "concept",
    mastery: 65,
    x: 56,
    y: 46,
    relations: [],
  },
  {
    id: "node-stats-bayes",
    subjectName: "Statistics",
    topicName: "Bayes Theorem & Base Rates",
    code: "BASE_RATE_NEGLECT",
    title: "Base Rate Updating",
    description: "Posterior probability depends heavily on prior prevalence.",
    status: "detected",
    confidence: 0.72,
    lastAttempt: "Not yet started",
    nextAction: "Start Diagnostic",
    nodeType: "skill",
    mastery: 18,
    x: 76,
    y: 34,
    relations: [],
  },
];

export function generateTutorReply(
  prompt: string,
  subjectName: string,
  language: SupportedLanguage
): string {
  const q = prompt.toLowerCase();
  if (language === "hi") {
    if (q.includes("null") || subjectName.includes("Database")) {
      return `**${subjectName} Tutor (हिंदी):**\nSQL में \`NULL\` का मतलब "0" या खाली string नहीं है—इसका मतलब **अज्ञात (Unknown)** है। जब आप \`WHERE col = NULL\` लिखते हैं, तो SQL \`UNKNOWN\` लौटाता है, \`TRUE\` नहीं। इसलिए हमेशा \`IS NULL\` या \`IS NOT NULL\` का उपयोग करें।`;
    }
    if (q.includes("mutable") || q.includes("list") || subjectName.includes("Python")) {
      return `**${subjectName} Tutor (हिंदी):**\nPython में default argument (जैसे \`lst=[]\`) केवल एक बार \`def\` चलते समय बनता है। हर function call में नई list पाने के लिए \`lst=None\` और अंदर \`if lst is None: lst = []\` लिखें।`;
    }
    return `**${subjectName} Tutor (हिंदी):**\nबहुत अच्छा प्रश्न! "${prompt}" को समझने के लिए पहले मूल कारण-परिणाम मॉडल को देखें: कोई भी दो घटनाएँ साथ बदलें तो ज़रूरी नहीं कि एक दूसरे का कारण हो। क्या आप इस पर एक MINDTRACE अभ्यास करना चाहेंगे?`;
  }

  if (language === "mr") {
    if (q.includes("null") || subjectName.includes("Database")) {
      return `**${subjectName} Tutor (मराठी):**\nSQL मध्ये \`NULL\` म्हणजे "0" किंवा रिकामी जागा नसून **अज्ञात (Unknown)** मूल्य आहे. म्हणून \`col = NULL\` हे नेहमी \`UNKNOWN\` देते. अचूक परिणामासाठी नेहमी \`IS NULL\` वापरा.`;
    }
    if (q.includes("mutable") || q.includes("list") || subjectName.includes("Python")) {
      return `**${subjectName} Tutor (मराठी):**\nPython मध्ये \`def\` रन होताना default list एकदाच तयार होते. प्रत्येक call ला नवीन list मिळवण्यासाठी \`lst=None\` ठेवून फंक्शनच्या आत \`if lst is None: lst = []\` लिहा.`;
    }
    return `**${subjectName} Tutor (मराठी):**\nउत्तम प्रश्न! "${prompt}" समजून घेण्यासाठी आपण प्रथम मूळ संकल्पना (underlying concept) आणि तिचे व्यावहारिक उदाहरण पाहूया. यावर MINDTRACE सेशन सुरू करायचे का?`;
  }

  // English
  if (q.includes("null") || subjectName.includes("Database")) {
    return `**${subjectName} Tutor (EN):**\nIn SQL's three-valued logic, \`NULL\` means **missing/unknown**, not zero or empty string. Comparing anything with \`=\` or \`!=\` against \`NULL\` returns \`UNKNOWN\`, which \`WHERE\` drops. Always use \`IS NULL\` or \`IS NOT NULL\`.`;
  }
  if (q.includes("mutable") || q.includes("list") || subjectName.includes("Python")) {
    return `**${subjectName} Tutor (EN):**\nPython binds default argument values once when \`def\` executes—not per function call. If a default is mutable like \`[]\`, every call shares the same object. Fix it with the \`None\` sentinel pattern: \`if items is None: items = []\`.`;
  }
  return `**${subjectName} Tutor (EN):**\nGreat question on **${subjectName}**! When unpacking "${prompt}", focus on the underlying mechanism rather than surface patterns. For example, check whether a confounding factor or shared reference is driving the behavior. Want to test your mental model in **MINDTRACE**?`;
}
