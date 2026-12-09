// AI interview: roles, skills, the question bank and a scripted scorer.
// Honest note: until a live model is wired in, Sen's questions come from this bank and answers are
// scored by a keyword-and-structure check. The UI says so. `scoreAnswer` / `buildReport` are the seams a model replaces.

export type Family = "sde" | "frontend" | "backend" | "fullstack" | "data" | "ml" | "mobile" | "devops" | "qa" | "product";
export type Level = "intern" | "newgrad" | "junior";
export type Style = "friendly" | "standard" | "tough";
export type Focus = "technical" | "behavioral" | "mixed";

export type RoleDef = { label: string; family: Family; group: string };

// A starting catalog. Learners can also type any role; `familyFor` maps it to the closest question set.
export const ROLES: RoleDef[] = [
  { label: "Software engineer", family: "sde", group: "Engineering" },
  { label: "SDE intern", family: "sde", group: "Engineering" },
  { label: "Software engineer in test", family: "qa", group: "Engineering" },
  { label: "Frontend developer", family: "frontend", group: "Engineering" },
  { label: "React developer", family: "frontend", group: "Engineering" },
  { label: "UI engineer", family: "frontend", group: "Engineering" },
  { label: "Backend developer", family: "backend", group: "Engineering" },
  { label: "Java developer", family: "backend", group: "Engineering" },
  { label: "Python developer", family: "backend", group: "Engineering" },
  { label: "Node.js developer", family: "backend", group: "Engineering" },
  { label: "Full stack developer", family: "fullstack", group: "Engineering" },
  { label: "MERN stack developer", family: "fullstack", group: "Engineering" },
  { label: "Data analyst", family: "data", group: "Data and AI" },
  { label: "Business analyst", family: "data", group: "Data and AI" },
  { label: "Data engineer", family: "data", group: "Data and AI" },
  { label: "Data scientist", family: "ml", group: "Data and AI" },
  { label: "Machine learning engineer", family: "ml", group: "Data and AI" },
  { label: "AI engineer", family: "ml", group: "Data and AI" },
  { label: "Android developer", family: "mobile", group: "Mobile" },
  { label: "iOS developer", family: "mobile", group: "Mobile" },
  { label: "React Native developer", family: "mobile", group: "Mobile" },
  { label: "Flutter developer", family: "mobile", group: "Mobile" },
  { label: "DevOps engineer", family: "devops", group: "Infrastructure" },
  { label: "Site reliability engineer", family: "devops", group: "Infrastructure" },
  { label: "Cloud engineer", family: "devops", group: "Infrastructure" },
  { label: "QA engineer", family: "qa", group: "Quality" },
  { label: "Automation tester", family: "qa", group: "Quality" },
  { label: "Product manager", family: "product", group: "Product" },
  { label: "Associate product manager", family: "product", group: "Product" },
  { label: "Technical program manager", family: "product", group: "Product" },
];

const FAMILY_WORDS: [Family, RegExp][] = [
  ["fullstack", /full[\s-]?stack|mern|mean\b/],
  ["frontend", /front[\s-]?end|react\b|angular|vue|\bui\b|web developer|javascript developer/],
  ["mobile", /android|ios|mobile|flutter|react native|swift|kotlin/],
  ["ml", /machine learning|\bml\b|\bai\b|data scien|deep learning|nlp|llm/],
  ["data", /data (analy|engineer)|analyst|business intelligence|\bbi\b|analytics|sql/],
  ["devops", /devops|\bsre\b|reliab|cloud|infrastructure|platform engineer|kubernetes/],
  ["qa", /\bqa\b|tester|testing|quality|sdet|in test/],
  ["product", /product|program manager|\bpm\b|\bapm\b|project manager/],
  ["backend", /back[\s-]?end|java\b|python|node|golang|\bapi\b|server|spring|django/],
];

/** Closest question set for any role the learner types, falling back to the job description, then to general software. */
export function familyFor(role: string, jd = ""): Family {
  const exact = ROLES.find((r) => r.label.toLowerCase() === role.trim().toLowerCase());
  if (exact) return exact.family;
  const r = role.toLowerCase();
  for (const [f, re] of FAMILY_WORDS) if (re.test(r)) return f;
  const t = jd.toLowerCase();
  for (const [f, re] of FAMILY_WORDS) if (re.test(t)) return f;
  return "sde";
}

export const LEVELS: { id: Level; label: string }[] = [
  { id: "intern", label: "Intern" },
  { id: "newgrad", label: "New grad" },
  { id: "junior", label: "1–3 years" },
];

export const STYLES: { id: Style; label: string; hint: string }[] = [
  { id: "friendly", label: "Friendly", hint: "Warm, gives you room to think." },
  { id: "standard", label: "Standard", hint: "Like a typical campus round." },
  { id: "tough", label: "Tough", hint: "Probes every answer twice." },
];

export const LENGTHS = [
  { id: 3, label: "Quick · 3 questions", mins: 10 },
  { id: 5, label: "Standard · 5 questions", mins: 20 },
  { id: 7, label: "Full · 7 questions", mins: 30 },
];

export type Config = {
  family: Family;
  role: string;
  company: string;
  level: Level;
  jd: string;
  skills: Skill[];
  focus: Focus;
  count: number;
  style: Style;
};

export const SKILLS = [
  "Data structures",
  "Algorithms",
  "Problem solving",
  "JavaScript",
  "React",
  "Web fundamentals",
  "APIs",
  "Databases",
  "System design",
  "Operating systems",
  "SQL & analytics",
  "Statistics",
  "Machine learning",
  "Mobile",
  "DevOps",
  "Testing",
  "Product thinking",
  "Communication",
  "Ownership",
] as const;
// Catalog skills have question sets; learners can also add their own, so a skill is any string.
export type Skill = string;
type CatalogSkill = (typeof SKILLS)[number];

const SKILL_WORDS: Record<CatalogSkill, string[]> = {
  "Data structures": ["data structure", "array", "tree", "graph", "hash", "linked list", "heap", "stack", "queue"],
  Algorithms: ["algorithm", "dynamic programming", "sorting", "binary search", "complexity", "big o", "recursion"],
  "Problem solving": ["problem solving", "problem-solving", "analytical", "debug"],
  JavaScript: ["javascript", "typescript", "node", "es6", "async"],
  React: ["react", "next.js", "nextjs", "hooks", "redux"],
  "Web fundamentals": ["html", "css", "browser", "accessibility", "responsive", "web performance", "dom"],
  APIs: ["api", "rest", "graphql", "microservice", "http", "grpc"],
  Databases: ["sql", "database", "postgres", "mysql", "mongodb", "redis", "index"],
  "System design": ["system design", "scalab", "distributed", "architecture", "low latency", "high availability"],
  "Operating systems": ["operating system", "linux", "concurrency", "thread", "process", "memory"],
  "SQL & analytics": ["sql", "analytics", "dashboard", "tableau", "power bi", "excel", "etl", "reporting"],
  Statistics: ["statistic", "a/b test", "hypothesis", "probability", "regression"],
  "Machine learning": ["machine learning", "model", "pytorch", "tensorflow", "deep learning", "llm", "nlp", "scikit"],
  Mobile: ["android", "ios", "kotlin", "swift", "flutter", "react native", "mobile"],
  DevOps: ["ci/cd", "docker", "kubernetes", "terraform", "aws", "azure", "gcp", "monitoring", "deployment", "devops"],
  Testing: ["test automation", "selenium", "cypress", "qa", "test case", "unit test", "quality"],
  "Product thinking": ["roadmap", "stakeholder", "prioriti", "product manag", "product thinking", "product strategy", "user research", "metrics", "customer"],
  Communication: ["communicat", "collaborat", "stakeholder", "team player", "cross-functional"],
  Ownership: ["ownership", "own the", "self-starter", "initiative", "end-to-end", "mentor"],
};

export const ROLE_DEFAULTS: Record<Family, Skill[]> = {
  sde: ["Data structures", "Algorithms", "Problem solving", "Operating systems", "Communication"],
  frontend: ["JavaScript", "React", "Web fundamentals", "Problem solving", "Communication"],
  backend: ["APIs", "Databases", "System design", "Data structures", "Ownership"],
  fullstack: ["React", "APIs", "Databases", "JavaScript", "Ownership"],
  data: ["SQL & analytics", "Statistics", "Problem solving", "Communication"],
  ml: ["Machine learning", "Statistics", "Problem solving", "Communication"],
  mobile: ["Mobile", "Data structures", "Problem solving", "Ownership"],
  devops: ["DevOps", "Operating systems", "System design", "Ownership"],
  qa: ["Testing", "Problem solving", "Web fundamentals", "Communication"],
  product: ["Product thinking", "Problem solving", "Communication", "Ownership"],
};

export function extractSkills(jd: string, family: Family): Skill[] {
  const text = jd.toLowerCase();
  // Short terms (api, sql, ios…) match whole words only, so "capital" is not an API and "production" is not a product.
  const has = (w: string) => (w.length <= 4 ? new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(text) : text.includes(w));
  const found = SKILLS.filter((s) => SKILL_WORDS[s].some(has));
  const base = found.length >= 3 ? found : [...new Set([...found, ...ROLE_DEFAULTS[family]])];
  return base.slice(0, 6) as Skill[];
}

const sample = (title: string, body: string) => `We are hiring a ${title}. ${body} You will work closely with your team, communicate clearly and take ownership of what you build.`;
export const SAMPLE_JD: Record<Family, string> = {
  sde: sample("Software Development Engineer (new grad)", "You will build and ship features end to end with strong data structures and algorithms, and debug production issues. Operating systems basics are a plus."),
  frontend: sample("Frontend Developer", "You will build fast, accessible interfaces in React and TypeScript and own web performance. Strong JavaScript and browser fundamentals are a must."),
  backend: sample("Backend Developer", "You will design REST APIs, model data in PostgreSQL, add caching with Redis and keep services reliable at scale, with system design basics."),
  fullstack: sample("Full Stack Developer", "You will build React interfaces and Node.js APIs backed by a SQL database, and ship features across the whole stack."),
  data: sample("Data Analyst", "You will write SQL, build dashboards, run A/B tests and turn data into decisions for product and business teams."),
  ml: sample("Machine Learning Engineer", "You will train and evaluate models, build data pipelines and ship machine learning features. Statistics and Python are a must."),
  mobile: sample("Mobile Developer", "You will build Android or iOS apps, handle offline use, app lifecycle and performance, and ship to the store."),
  devops: sample("DevOps Engineer", "You will own CI/CD pipelines, Docker and Kubernetes deployments on AWS, and monitoring and incident response."),
  qa: sample("QA Engineer", "You will design test cases, automate tests with Cypress or Selenium and report bugs clearly with quality in mind."),
  product: sample("Associate Product Manager", "You will talk to users, prioritise a roadmap, write specs and track product metrics with engineering and design."),
};

/* ---------------- questions ---------------- */

export type Kind = "concept" | "design" | "behavioral";
export type Question = {
  id: string;
  skill: Skill;
  kind: Kind;
  text: string;
  followUp: string;
  hint: string;
  // Each group is one idea a good answer covers; any word in the group counts.
  points: { label: string; any: string[] }[];
  better: string;
};

const Q: Record<string, Question> = {
  hash: {
    id: "hash", skill: "Data structures", kind: "concept",
    text: "Explain how a hash map works, and what happens when two keys land in the same bucket.",
    followUp: "If the map gets very full, what does it do, and what does that cost?",
    hint: "Start with what a hash function does to a key, then talk about collisions.",
    points: [
      { label: "Hash function maps a key to an index", any: ["hash function", "hashes", "index", "bucket"] },
      { label: "Collisions, handled by chaining or probing", any: ["collision", "chaining", "linked list", "probing", "open addressing"] },
      { label: "Average O(1) lookup, worst case O(n)", any: ["o(1)", "constant", "o(n)", "average"] },
      { label: "Resizing and rehashing as it fills", any: ["resize", "rehash", "load factor", "grow"] },
    ],
    better: "A hash function turns the key into an index into an array of buckets. Two keys can share a bucket (a collision), which we handle with chaining or probing. Lookups are O(1) on average and O(n) in the worst case, and when the load factor passes a threshold the map resizes and rehashes.",
  },
  complexity: {
    id: "complexity", skill: "Algorithms", kind: "concept",
    text: "You have a sorted array and need to find a value. Walk me through your approach and its complexity.",
    followUp: "What if the array is rotated at an unknown pivot?",
    hint: "Think about how much of the array you can throw away each step.",
    points: [
      { label: "Binary search on a sorted array", any: ["binary search", "middle", "mid", "half"] },
      { label: "Narrow with low and high pointers", any: ["low", "high", "left", "right", "pointer"] },
      { label: "Time O(log n), space O(1)", any: ["log n", "logn", "o(log"] },
      { label: "Edge cases: empty array, duplicates, not found", any: ["empty", "edge", "duplicate", "not found"] },
    ],
    better: "Use binary search: keep low and high pointers, compare the middle element and discard half each step. That is O(log n) time and O(1) space. I would check the empty array, duplicates and the not-found case.",
  },
  approach: {
    id: "approach", skill: "Problem solving", kind: "design",
    text: "Given a stream of numbers, how would you return the k largest seen so far?",
    followUp: "How does that change if k is close to n?",
    hint: "A structure that always knows its smallest member helps here.",
    points: [
      { label: "Min-heap of size k", any: ["heap", "priority queue", "min-heap", "min heap"] },
      { label: "Evict the smallest when a bigger one arrives", any: ["pop", "evict", "remove", "replace", "smallest"] },
      { label: "O(log k) per element, O(k) space", any: ["log k", "o(k)", "logk"] },
      { label: "Compared with sorting everything", any: ["sort", "o(n log n)", "n log n"] },
    ],
    better: "Keep a min-heap of size k. For each new number, if it beats the heap's smallest, pop that and push the new one. Each step is O(log k) with O(k) space, which beats sorting everything at O(n log n).",
  },
  os: {
    id: "os", skill: "Operating systems", kind: "concept",
    text: "What is the difference between a process and a thread, and when would you pick one over the other?",
    followUp: "What can go wrong when two threads update the same variable?",
    hint: "Compare what each one shares, and what each one costs to create.",
    points: [
      { label: "Processes have separate memory, threads share it", any: ["separate memory", "own memory", "share", "address space", "isolated"] },
      { label: "Threads are lighter to create and switch", any: ["lightweight", "light", "context switch", "cheaper", "overhead"] },
      { label: "Race conditions and locks", any: ["race", "lock", "mutex", "synchron", "deadlock"] },
      { label: "A concrete example of when to use each", any: ["for example", "browser", "server", "tab", "e.g"] },
    ],
    better: "A process has its own address space, so it is isolated and heavier. Threads inside a process share memory, so they are cheaper to create and switch but need locks to avoid race conditions. A browser uses processes per tab for isolation and threads within a tab for work.",
  },
  js: {
    id: "js", skill: "JavaScript", kind: "concept",
    text: "Explain closures in JavaScript and give an example of where you have used one.",
    followUp: "What is the classic bug with var inside a for loop and a setTimeout?",
    hint: "A function remembers the variables around where it was defined.",
    points: [
      { label: "A function keeps access to its outer scope", any: ["outer", "scope", "remember", "lexical", "enclos"] },
      { label: "Still works after the outer function returned", any: ["after", "returned", "even when", "still"] },
      { label: "A real example (counter, debounce, private state)", any: ["counter", "debounce", "private", "callback", "for example", "e.g"] },
      { label: "Awareness of loop and var pitfalls", any: ["let", "var", "loop", "memory leak"] },
    ],
    better: "A closure is a function that keeps access to the variables of the scope it was created in, even after that scope has returned. I used one for a debounce: the timer id lives in the outer function and the inner handler clears it. In loops, let gives each iteration its own binding, where var does not.",
  },
  react: {
    id: "react", skill: "React", kind: "design",
    text: "A React list page re-renders too often and feels slow. How would you find the cause and fix it?",
    followUp: "When is useMemo the wrong tool?",
    hint: "Measure first, then change one thing at a time.",
    points: [
      { label: "Measure with the React Profiler first", any: ["profiler", "devtools", "measure", "profile"] },
      { label: "Find unnecessary renders (props, state, context)", any: ["unnecessary", "state", "context", "props", "re-render"] },
      { label: "memo, useMemo, useCallback, stable keys", any: ["memo", "usememo", "usecallback", "key"] },
      { label: "Virtualise long lists, split state down", any: ["virtual", "window", "split", "colocate", "lift"] },
    ],
    better: "I would profile with the React Profiler to see which components re-render and why. Then I would move state closer to where it is used, stabilise props with memo and useCallback, make sure keys are stable, and virtualise the list if it is long.",
  },
  web: {
    id: "web", skill: "Web fundamentals", kind: "concept",
    text: "What happens between typing a URL and seeing the page? Cover as much as you can.",
    followUp: "Which step would you optimise first for speed?",
    hint: "Go in order: name, connection, request, response, render.",
    points: [
      { label: "DNS lookup", any: ["dns"] },
      { label: "TCP / TLS connection", any: ["tcp", "tls", "https", "handshake"] },
      { label: "HTTP request and response", any: ["http", "request", "response", "server"] },
      { label: "Parsing HTML, building the DOM, rendering", any: ["parse", "dom", "render", "css", "paint"] },
    ],
    better: "The browser resolves the domain with DNS, opens a TCP and TLS connection, sends an HTTP request and gets a response. It parses the HTML into the DOM, fetches CSS and scripts, then lays out and paints the page.",
  },
  api: {
    id: "api", skill: "APIs", kind: "design",
    text: "Design a REST API for a to-do app. What endpoints, status codes and error handling would you use?",
    followUp: "How would you add pagination and keep it fast?",
    hint: "Name the resource, then map verbs to actions.",
    points: [
      { label: "Resource-based routes with the right verbs", any: ["get", "post", "put", "patch", "delete", "/todos"] },
      { label: "Correct status codes (200, 201, 400, 404)", any: ["201", "404", "400", "status code", "200"] },
      { label: "Validation and consistent error shape", any: ["validat", "error", "message", "schema"] },
      { label: "Auth, pagination or idempotency", any: ["auth", "pagination", "cursor", "idempot", "token"] },
    ],
    better: "Routes like GET /todos, POST /todos, PATCH /todos/:id and DELETE /todos/:id. Return 201 on create, 400 for bad input, 404 when missing. Validate input, use one error shape, and add auth plus cursor pagination for the list.",
  },
  db: {
    id: "db", skill: "Databases", kind: "concept",
    text: "A query on a large table is slow. How do you investigate, and when does an index help?",
    followUp: "What is the cost of adding too many indexes?",
    hint: "Ask the database how it plans to run the query.",
    points: [
      { label: "Use EXPLAIN to read the query plan", any: ["explain", "query plan", "execution plan"] },
      { label: "Index the columns used to filter or join", any: ["index", "where", "join", "column"] },
      { label: "Index trade-offs: slower writes, more storage", any: ["write", "storage", "trade", "cost", "slower"] },
      { label: "Other fixes: select fewer columns, cache, paginate", any: ["cache", "select", "limit", "paginat", "denormal"] },
    ],
    better: "I would run EXPLAIN to see whether it does a full scan, then index the columns used in WHERE and JOIN. Indexes speed reads but slow writes and use storage, so I add them with care, and also trim selected columns, paginate and cache hot results.",
  },
  design: {
    id: "design", skill: "System design", kind: "design",
    text: "Design a URL shortener. Talk me through the main pieces and how it scales.",
    followUp: "How do you generate unique short codes without collisions?",
    hint: "Start with the two operations: create a link and follow a link.",
    points: [
      { label: "Clear write and read paths", any: ["create", "redirect", "read", "write", "lookup"] },
      { label: "Key generation (base62, counter, hash)", any: ["base62", "counter", "hash", "unique", "id"] },
      { label: "Storage choice and caching", any: ["database", "key-value", "cache", "redis", "store"] },
      { label: "Scale: replicas, sharding, rate limiting", any: ["shard", "replica", "load balanc", "rate limit", "scale"] },
    ],
    better: "Two paths: create maps a long URL to a short code (base62 of a unique id), and redirect looks the code up. A key-value store holds mappings, with a cache like Redis for hot links. To scale I add load balancers, read replicas, sharding by code and rate limiting.",
  },
  sql: {
    id: "sql", skill: "SQL & analytics", kind: "concept",
    text: "You have orders and customers tables. How would you find the top 5 customers by total spend last month?",
    followUp: "What changes if some customers have no orders?",
    hint: "Join, filter by date, group, then order and limit.",
    points: [
      { label: "Join the two tables on the customer id", any: ["join", "on customer", "customer_id"] },
      { label: "Filter to last month with a date range", any: ["where", "date", "month", "between"] },
      { label: "GROUP BY customer and SUM the amount", any: ["group by", "sum", "aggregate"] },
      { label: "ORDER BY total DESC with LIMIT 5", any: ["order by", "desc", "limit", "top 5"] },
    ],
    better: "Join orders to customers, filter orders to last month's date range, GROUP BY customer, SUM the amount, ORDER BY the total descending and LIMIT 5. A LEFT JOIN keeps customers with no orders.",
  },
  metric: {
    id: "metric", skill: "SQL & analytics", kind: "design",
    text: "Daily active users dropped 10% overnight. How do you find out why?",
    followUp: "How do you tell a real drop from a data bug?",
    hint: "Check the data first, then segment.",
    points: [
      { label: "Check data quality and tracking first", any: ["data quality", "tracking", "pipeline", "bug", "logging", "instrument"] },
      { label: "Segment by platform, region, version, channel", any: ["segment", "platform", "region", "version", "channel", "cohort"] },
      { label: "Compare with past trends and seasonality", any: ["trend", "season", "week", "holiday", "compare", "baseline"] },
      { label: "Form hypotheses and recommend an action", any: ["hypothes", "release", "outage", "campaign", "recommend", "next step"] },
    ],
    better: "First confirm the data is right (tracking, pipeline). Then segment by platform, region, app version and channel to localise the drop, compare with the usual weekly pattern, list hypotheses like a release or outage, and recommend a next step.",
  },
  stats: {
    id: "stats", skill: "Statistics", kind: "concept",
    text: "You ran an A/B test and variant B has a higher conversion rate. How do you decide whether to ship it?",
    followUp: "What if the test ran for only two days?",
    hint: "Higher is not the same as significant.",
    points: [
      { label: "Statistical significance, p-value or confidence interval", any: ["significan", "p-value", "p value", "confidence"] },
      { label: "Enough sample size and test duration", any: ["sample size", "duration", "weekday", "enough users", "power"] },
      { label: "Guardrail metrics and side effects", any: ["guardrail", "side effect", "retention", "other metric", "revenue"] },
      { label: "Practical impact, not only statistical", any: ["practical", "effect size", "worth", "business impact", "lift"] },
    ],
    better: "Check significance (p-value or confidence interval), that the sample size and duration cover a full weekly cycle, guardrail metrics for harm, and whether the lift is large enough to matter before shipping.",
  },
  overfit: {
    id: "overfit", skill: "Machine learning", kind: "concept",
    text: "Your model scores 98% on training data but 70% on test data. What is happening and what do you do?",
    followUp: "How would you tell if more data would help?",
    hint: "The model learned the training set too well.",
    points: [
      { label: "Name it: overfitting, high variance", any: ["overfit", "variance", "memoriz"] },
      { label: "Regularisation, simpler model, early stopping, dropout", any: ["regulariz", "regularis", "simpler", "early stopping", "dropout", "prune"] },
      { label: "More data or augmentation, cross-validation", any: ["more data", "augment", "cross-valid", "cross valid", "k-fold"] },
      { label: "Check for data leakage and a clean split", any: ["leak", "split", "validation set", "holdout"] },
    ],
    better: "That is overfitting: the model memorised the training set. I would simplify it, add regularisation or early stopping, use cross-validation, get or augment data, and check for leakage between the train and test split.",
  },
  evalm: {
    id: "evalm", skill: "Machine learning", kind: "concept",
    text: "For a fraud detection model where 1% of cases are fraud, why is accuracy a bad metric, and what would you use?",
    followUp: "How do you pick the decision threshold?",
    hint: "A model that always says 'not fraud' is 99% accurate.",
    points: [
      { label: "Class imbalance makes accuracy misleading", any: ["imbalanc", "99%", "misleading", "skew"] },
      { label: "Precision and recall", any: ["precision", "recall"] },
      { label: "F1, PR curve or ROC-AUC", any: ["f1", "pr curve", "roc", "auc"] },
      { label: "Cost of false positives versus false negatives", any: ["false positive", "false negative", "cost", "trade-off", "tradeoff", "threshold"] },
    ],
    better: "Accuracy is misleading with imbalanced classes. Use precision, recall, F1 or PR-AUC, and choose the threshold by the cost of missing fraud versus flagging a good customer.",
  },
  pipeline: {
    id: "pipeline", skill: "Machine learning", kind: "design",
    text: "Walk me through taking a model from a notebook to production.",
    followUp: "How do you know the model has gone stale?",
    hint: "Think data, serving, and monitoring.",
    points: [
      { label: "Reproducible data and feature pipeline", any: ["pipeline", "feature", "reproduc", "version"] },
      { label: "Serving: API, batch, latency", any: ["api", "serving", "batch", "latency", "endpoint", "deploy"] },
      { label: "Monitoring drift and performance", any: ["monitor", "drift", "decay", "stale", "alert"] },
      { label: "Retraining and rollback", any: ["retrain", "rollback", "a/b", "shadow", "canary"] },
    ],
    better: "Make the data and features reproducible, package the model behind an API or batch job, test it with shadow or canary traffic, monitor drift and accuracy, and retrain with a rollback path.",
  },
  lifecycle: {
    id: "lifecycle", skill: "Mobile", kind: "concept",
    text: "Explain the lifecycle of a screen in a mobile app and one bug that comes from getting it wrong.",
    followUp: "What happens to your state when the device rotates?",
    hint: "Think about what happens when the app goes to the background.",
    points: [
      { label: "Create, start, resume, pause, destroy", any: ["oncreate", "onresume", "onpause", "viewdidload", "lifecycle", "background", "foreground"] },
      { label: "Save and restore state", any: ["save", "restore", "state", "viewmodel", "persist"] },
      { label: "Release resources and listeners", any: ["release", "leak", "unsubscribe", "cleanup", "memory"] },
      { label: "A concrete bug (leak, lost input, crash)", any: ["crash", "lost", "bug", "leak", "rotation", "rotate"] },
    ],
    better: "A screen is created, becomes visible, resumes, pauses and is destroyed. State must be saved and restored (rotation or background kill), and listeners released, otherwise you get leaks, lost input or crashes.",
  },
  offline: {
    id: "offline", skill: "Mobile", kind: "design",
    text: "Design a notes app that works offline and syncs when the network returns.",
    followUp: "What if the same note was edited on two devices?",
    hint: "Local storage first, sync second.",
    points: [
      { label: "Local database as the source of truth", any: ["local database", "sqlite", "room", "core data", "local storage", "cache"] },
      { label: "A sync queue that retries", any: ["queue", "retry", "background sync", "pending"] },
      { label: "Conflict handling", any: ["conflict", "last write", "merge", "version", "timestamp"] },
      { label: "Network and battery awareness", any: ["network", "battery", "wifi", "backoff", "connectivity"] },
    ],
    better: "Write to a local database first, queue changes and sync with retries and backoff when online, resolve conflicts with versions or last-write-wins, and respect battery and network state.",
  },
  cicd: {
    id: "cicd", skill: "DevOps", kind: "design",
    text: "Design a CI/CD pipeline for a web service. What stages, and how do you deploy safely?",
    followUp: "How do you roll back a bad release?",
    hint: "From a commit to production, one stage at a time.",
    points: [
      { label: "Build, test and lint on every commit", any: ["build", "test", "lint", "commit", "pull request"] },
      { label: "Artifacts and environments (staging, production)", any: ["artifact", "image", "staging", "environment", "registry"] },
      { label: "Safe rollout: canary, blue-green, feature flags", any: ["canary", "blue-green", "blue green", "rolling", "feature flag"] },
      { label: "Rollback and monitoring", any: ["rollback", "revert", "monitor", "alert", "health check"] },
    ],
    better: "On every commit, build, lint and test, publish an image, deploy to staging, then roll out to production with canary or blue-green and health checks, with monitoring and an automatic rollback.",
  },
  container: {
    id: "container", skill: "DevOps", kind: "concept",
    text: "What is a container, how is it different from a virtual machine, and what does Kubernetes add?",
    followUp: "What happens when a pod crashes?",
    hint: "Compare what each one shares with the host.",
    points: [
      { label: "Containers share the host kernel, VMs have their own OS", any: ["kernel", "share", "own os", "hypervisor", "lightweight"] },
      { label: "Images and isolation (namespaces, cgroups)", any: ["image", "namespace", "cgroup", "isolat", "dockerfile"] },
      { label: "Kubernetes orchestrates: scheduling, scaling, self-healing", any: ["orchestrat", "schedul", "scal", "self-heal", "restart", "replica"] },
      { label: "Services, config and rolling updates", any: ["service", "configmap", "secret", "rolling", "deployment"] },
    ],
    better: "Containers share the host kernel and are isolated with namespaces and cgroups, so they are lighter than VMs. Kubernetes schedules them, scales replicas, restarts failures and handles rolling updates.",
  },
  incident: {
    id: "incident", skill: "DevOps", kind: "design",
    text: "Production latency has tripled and alerts are firing. Walk me through the first 30 minutes.",
    followUp: "How do you stop it happening again?",
    hint: "Stabilise first, understand second.",
    points: [
      { label: "Acknowledge, communicate and assign roles", any: ["acknowledge", "communicat", "incident commander", "status page", "notify", "war room"] },
      { label: "Check recent changes and rollback", any: ["recent deploy", "rollback", "revert", "change", "release"] },
      { label: "Use metrics, logs and traces to localise", any: ["metrics", "logs", "traces", "dashboard", "cpu", "database"] },
      { label: "Postmortem and prevention", any: ["postmortem", "root cause", "prevent", "alert", "runbook"] },
    ],
    better: "Acknowledge and communicate, check the latest deploy and roll back if it is the cause, use metrics, logs and traces to find the bottleneck, then write a blameless postmortem with preventive fixes.",
  },
  testpyr: {
    id: "testpyr", skill: "Testing", kind: "concept",
    text: "Explain the test pyramid and how you decide what to automate.",
    followUp: "What do you do about a flaky test?",
    hint: "Many fast tests at the bottom, few slow ones on top.",
    points: [
      { label: "Unit, integration and end-to-end layers", any: ["unit", "integration", "end-to-end", "e2e"] },
      { label: "Fast and cheap at the bottom, slow at the top", any: ["fast", "slow", "cost", "cheap", "maintain"] },
      { label: "Automate stable, repeated, high-risk flows", any: ["regression", "repeat", "critical", "risk", "stable"] },
      { label: "Keep exploratory testing for new areas", any: ["exploratory", "manual", "usability", "new feature"] },
    ],
    better: "Lots of fast unit tests, fewer integration tests and a small set of end-to-end tests. Automate stable, repeated, high-risk flows like regression, and keep manual exploratory testing for new or unclear areas.",
  },
  bugrep: {
    id: "bugrep", skill: "Testing", kind: "concept",
    text: "You found a bug and the developer says it works on their machine. What does a good bug report contain and what do you do next?",
    followUp: "How do you set its priority?",
    hint: "Make it reproducible.",
    points: [
      { label: "Clear steps to reproduce", any: ["steps", "reproduce", "repro"] },
      { label: "Expected versus actual result", any: ["expected", "actual"] },
      { label: "Environment, version, logs, screenshot", any: ["environment", "version", "logs", "screenshot", "browser", "device", "video"] },
      { label: "Severity and impact", any: ["severity", "priority", "impact", "users affected"] },
    ],
    better: "Give exact steps to reproduce, expected versus actual result, environment and version, with logs or a screenshot, and state severity and impact. Then pair with the developer to reproduce it in the same environment.",
  },
  automation: {
    id: "automation", skill: "Testing", kind: "design",
    text: "How would you build a UI test automation suite for a web app so it stays reliable?",
    followUp: "How do you run it in CI without slowing every build?",
    hint: "Reliability beats coverage.",
    points: [
      { label: "Page objects or a clear structure", any: ["page object", "structure", "reusable", "framework"] },
      { label: "Stable selectors and waits, not sleeps", any: ["selector", "data-testid", "wait", "flaky", "sleep"] },
      { label: "Test data and environment control", any: ["test data", "seed", "mock", "isolat", "environment"] },
      { label: "Run in CI with parallelism and reports", any: ["ci", "parallel", "report", "pipeline", "smoke"] },
    ],
    better: "Use a page-object structure, stable test ids with explicit waits, controlled test data and mocks, and run a fast smoke set on every commit with the full suite in parallel on a schedule.",
  },
  prio: {
    id: "prio", skill: "Product thinking", kind: "design",
    text: "You have ten feature requests and engineering capacity for two. How do you decide?",
    followUp: "How do you say no to a senior stakeholder?",
    hint: "Start from the goal, not the list.",
    points: [
      { label: "Start from the product goal and users", any: ["goal", "user", "problem", "objective", "okr"] },
      { label: "A framework: impact, effort, reach (RICE, ICE)", any: ["rice", "ice", "impact", "effort", "reach", "framework"] },
      { label: "Talk to users and use data", any: ["data", "research", "interview", "feedback", "metric"] },
      { label: "Communicate trade-offs and what you will not do", any: ["trade-off", "tradeoff", "communicate", "say no", "stakeholder", "roadmap"] },
    ],
    better: "Anchor on the goal and who it is for, score ideas on impact, reach and effort with data and user research, pick two, and explain the trade-offs and what is left out to stakeholders.",
  },
  pmetric: {
    id: "pmetric", skill: "Product thinking", kind: "design",
    text: "How would you measure the success of a new Search feature in a shopping app?",
    followUp: "Which metric could mislead you?",
    hint: "Pick one main metric and a few guardrails.",
    points: [
      { label: "A clear primary metric (conversion, success rate)", any: ["conversion", "success rate", "click", "north star", "primary metric"] },
      { label: "Supporting metrics (time to result, zero-result rate)", any: ["zero result", "time to", "engagement", "retention", "supporting"] },
      { label: "Guardrails (latency, revenue, complaints)", any: ["guardrail", "latency", "revenue", "complaint"] },
      { label: "How to test it: A/B test, baseline", any: ["a/b", "experiment", "baseline", "control"] },
    ],
    better: "Choose a primary metric like search-to-purchase conversion, supporting metrics like zero-result rate and time to result, guardrails like latency and revenue, and validate with an A/B test against a baseline.",
  },
  spec: {
    id: "spec", skill: "Product thinking", kind: "concept",
    text: "What goes into a good product requirements document, and how do you keep engineers and designers aligned?",
    followUp: "What do you do when requirements change mid-sprint?",
    hint: "Problem first, solution second.",
    points: [
      { label: "Problem, users and goals", any: ["problem", "user", "goal", "why"] },
      { label: "Scope, requirements and non-goals", any: ["scope", "requirement", "non-goal", "out of scope", "user stor"] },
      { label: "Success metrics and edge cases", any: ["metric", "success", "edge case", "acceptance"] },
      { label: "Collaboration: reviews with engineering and design", any: ["review", "engineer", "design", "sync", "feedback", "kickoff"] },
    ],
    better: "State the problem, users and goals, define scope with non-goals, acceptance criteria and success metrics, and review it early with engineers and designers so everyone owns it.",
  },
  trade: {
    id: "trade", skill: "Problem solving", kind: "design",
    text: "Engineering says a feature will take 6 weeks, but the launch is in 3. What do you do?",
    followUp: "How do you tell the customer?",
    hint: "Cut scope before you cut quality.",
    points: [
      { label: "Understand the real constraint and why 3 weeks", any: ["why", "constraint", "deadline", "understand", "reason"] },
      { label: "Reduce scope to an MVP", any: ["mvp", "scope", "phase", "cut", "must-have", "minimum"] },
      { label: "Options with trade-offs (more people, delay)", any: ["option", "trade-off", "tradeoff", "delay", "resource", "risk"] },
      { label: "Communicate early to stakeholders", any: ["communicat", "stakeholder", "update", "transparent", "early"] },
    ],
    better: "Understand why the date matters, split the work into a must-have MVP and later phases, lay out options and their risks, and tell stakeholders early with a clear recommendation.",
  },
  conflict: {
    id: "conflict", skill: "Communication", kind: "behavioral",
    text: "Tell me about a time you disagreed with a teammate. What happened and how did you resolve it?",
    followUp: "What would you do differently now?",
    hint: "Use Situation, Task, Action, Result. Keep it to one real story.",
    points: [
      { label: "A clear situation and what was at stake", any: ["situation", "project", "team", "when we", "deadline"] },
      { label: "What you did (action), in first person", any: ["i listened", "i asked", "i suggested", "i proposed", "i decided", "i set up", "i talked", "i "] },
      { label: "Listening to the other side", any: ["listen", "understand", "their view", "perspective", "asked"] },
      { label: "A concrete result and a lesson", any: ["result", "in the end", "shipped", "learned", "outcome", "lesson"] },
    ],
    better: "Situation: two of us disagreed on an approach before a deadline. Action: I listened to their reasoning, asked what risk they saw, then proposed a small test of both. Result: we picked the safer option, shipped on time, and I learned to ask for the concern behind a position.",
  },
  project: {
    id: "project", skill: "Ownership", kind: "behavioral",
    text: "Walk me through a project you are proud of. What was your part, and what would you change?",
    followUp: "What was the hardest bug, and how did you find it?",
    hint: "Say what you built, why it mattered, and one decision that was yours.",
    points: [
      { label: "What it is and why it mattered", any: ["built", "users", "problem", "goal", "app", "project"] },
      { label: "Your own part and decisions", any: ["i built", "i designed", "i chose", "i wrote", "my part", "i led", "i implemented"] },
      { label: "A technical challenge and how you solved it", any: ["challenge", "bug", "slow", "fixed", "debug", "solved", "tradeoff", "trade-off"] },
      { label: "What you would improve", any: ["improve", "would change", "next time", "differently", "refactor", "learned"] },
    ],
    better: "Say what the project does and who uses it, then your part: the decisions you made and one hard problem you solved with numbers if you have them. Close with what you would improve, which shows you can judge your own work.",
  },
  pressure: {
    id: "pressure", skill: "Ownership", kind: "behavioral",
    text: "Describe a time something you shipped broke. How did you handle it?",
    followUp: "What did you change so it would not happen again?",
    hint: "Own it plainly, then show the fix and the follow-up.",
    points: [
      { label: "Own the mistake without blaming", any: ["my mistake", "i missed", "i broke", "i should", "i forgot", "my fault", "responsib"] },
      { label: "Quick action to reduce impact", any: ["rollback", "revert", "hotfix", "fixed", "alert", "told", "informed"] },
      { label: "Find the root cause", any: ["root cause", "cause", "traced", "logs", "found that"] },
      { label: "A change that prevents it next time", any: ["test", "review", "monitor", "checklist", "process", "prevent", "next time"] },
    ],
    better: "Own it first: I missed a case and it broke for some users. I rolled back, told the team, traced the root cause in the logs, fixed it, and added a test and a review checklist so it would not repeat.",
  },
};

const BEH = ["conflict", "project", "pressure"];
const BY_FAMILY: Record<Family, string[]> = {
  sde: ["hash", "complexity", "approach", "os", ...BEH],
  frontend: ["js", "react", "web", "approach", ...BEH],
  backend: ["api", "db", "design", "hash", ...BEH],
  fullstack: ["react", "api", "db", "design", ...BEH],
  data: ["sql", "metric", "stats", "approach", ...BEH],
  ml: ["overfit", "evalm", "pipeline", "stats", ...BEH],
  mobile: ["lifecycle", "offline", "approach", "js", ...BEH],
  devops: ["cicd", "container", "incident", "os", ...BEH],
  qa: ["testpyr", "bugrep", "automation", "web", ...BEH],
  product: ["prio", "pmetric", "spec", "trade", ...BEH],
};

const TECH = new Set(["concept", "design"]);

export function pickQuestions(family: Family, count: number, focus: Focus, skills: Skill[]): Question[] {
  let pool = BY_FAMILY[family].map((id) => Q[id]);
  if (focus === "technical") pool = pool.filter((q) => TECH.has(q.kind));
  if (focus === "behavioral") pool = [...pool.filter((q) => q.kind === "behavioral"), ...pool.filter((q) => q.kind !== "behavioral")];
  // Skills from the JD first, behavioural last so the round ends on a human note.
  const score = (q: Question) => (skills.includes(q.skill) ? 0 : 1);
  const tech = pool.filter((q) => q.kind !== "behavioral").sort((a, b) => score(a) - score(b));
  const beh = pool.filter((q) => q.kind === "behavioral").sort((a, b) => score(a) - score(b));
  const nBeh = focus === "technical" ? 0 : focus === "behavioral" ? Math.min(count, beh.length) : Math.min(Math.max(1, Math.round(count / 3)), beh.length);
  const list = [...tech.slice(0, count - nBeh), ...beh.slice(0, nBeh)];
  if (list.length < count) for (const q of pool) if (!list.includes(q) && list.length < count) list.push(q);
  return list.slice(0, count);
}

/* ---------------- scoring ---------------- */

export type Answer = { qid: string; text: string; seconds: number; hinted: boolean; followUpText?: string };
export type Graded = {
  q: Question;
  answer: Answer;
  score: number; // 0–100
  hit: string[];
  missed: string[];
  fillers: number;
  words: number;
  signals: { label: string; tone: "good" | "warn" }[];
};

const FILLERS = /\b(um+|uh+|like|you know|basically|actually|kind of|sort of|i guess)\b/gi;

export function scoreAnswer(q: Question, a: Answer, style: Style): Graded {
  const text = `${a.text} ${a.followUpText ?? ""}`.toLowerCase();
  const words = a.text.trim() ? a.text.trim().split(/\s+/).length : 0;
  const hit: string[] = [];
  const missed: string[] = [];
  for (const p of q.points) (p.any.some((w) => text.includes(w)) ? hit : missed).push(p.label);
  let score = (hit.length / q.points.length) * 82;
  if (words >= 40) score += 8;
  else if (words >= 20) score += 4;
  if (a.followUpText && a.followUpText.trim().split(/\s+/).length >= 8) score += 6;
  if (a.hinted) score -= 6;
  if (words < 8) score = Math.min(score, 18);
  score -= style === "tough" ? 6 : style === "friendly" ? -4 : 0;
  const fillers = (a.text.match(FILLERS) ?? []).length;
  score -= Math.min(6, fillers * 1.5);
  score = Math.round(Math.max(0, Math.min(100, score)));

  const signals: Graded["signals"] = [];
  if (hit.length >= 3) signals.push({ label: "Covered the key ideas", tone: "good" });
  if (missed.length >= 2) signals.push({ label: `Missed ${missed.length} ideas`, tone: "warn" });
  if (words >= 40) signals.push({ label: "Well developed", tone: "good" });
  if (words < 20) signals.push({ label: "Answer was short", tone: "warn" });
  if (q.kind === "behavioral" && /\b(result|in the end|outcome|learned)\b/i.test(a.text)) signals.push({ label: "Ended with a result", tone: "good" });
  if (q.kind === "behavioral" && !/\b(result|in the end|outcome|learned)\b/i.test(a.text)) signals.push({ label: "No clear result", tone: "warn" });
  if (q.kind !== "behavioral" && /o\(|log n|n log|complexity/i.test(a.text)) signals.push({ label: "Gave complexity", tone: "good" });
  if (q.kind !== "behavioral" && !/o\(|log n|n log|complexity/i.test(a.text)) signals.push({ label: "No complexity stated", tone: "warn" });
  if (fillers >= 3) signals.push({ label: `${fillers} filler words`, tone: "warn" });
  if (a.hinted) signals.push({ label: "Used a hint", tone: "warn" });
  return { q, answer: a, score, hit, missed, fillers, words, signals: signals.slice(0, 4) };
}

export type Verdict = { label: string; tone: "success" | "accent" | "warn"; line: string };

export function verdictFor(score: number): Verdict {
  if (score >= 75) return { label: "Interview ready", tone: "success", line: "You would likely clear this round. Polish the gaps below and you are set." };
  if (score >= 55) return { label: "Close", tone: "accent", line: "A good base. A few ideas are missing from your answers, and they are fixable this week." };
  return { label: "Needs practice", tone: "warn", line: "Not there yet, and that is useful to know now. Sen built you a short plan." };
}

export type Report = {
  overall: number;
  verdict: Verdict;
  graded: Graded[];
  skills: { skill: Skill; score: number; target: number }[];
  strengths: string[];
  gaps: string[];
  patterns: { label: string; value: string; note: string; tone: "good" | "warn" }[];
  plan: { day: string; title: string; text: string; href: string; cta: string }[];
  notes: { title: string; text: string }[];
  summary: string;
  avgSeconds: number;
};

const TARGET: Record<Level, number> = { intern: 60, newgrad: 70, junior: 78 };

export function buildReport(graded: Graded[], level: Level, role: string, style: Style): Report {
  const n = Math.max(1, graded.length);
  const overall = Math.round(graded.reduce((a, g) => a + g.score, 0) / n);
  const bySkill = new Map<Skill, number[]>();
  for (const g of graded) bySkill.set(g.q.skill, [...(bySkill.get(g.q.skill) ?? []), g.score]);
  const skills = [...bySkill.entries()].map(([skill, v]) => ({ skill, score: Math.round(v.reduce((a, b) => a + b, 0) / v.length), target: TARGET[level] }));
  const sorted = [...skills].sort((a, b) => b.score - a.score);
  const strengths = sorted.filter((s) => s.score >= s.target - 5).slice(0, 3).map((s) => s.skill);
  const gaps = [...sorted].reverse().filter((s) => s.score < s.target).slice(0, 3).map((s) => s.skill);

  const words = graded.reduce((a, g) => a + g.words, 0) / n;
  const fillers = graded.reduce((a, g) => a + g.fillers, 0);
  const noComplexity = graded.filter((g) => g.q.kind !== "behavioral" && g.signals.some((s) => s.label === "No complexity stated")).length;
  const noResult = graded.filter((g) => g.signals.some((s) => s.label === "No clear result")).length;
  const hints = graded.filter((g) => g.answer.hinted).length;
  const avgSeconds = Math.round(graded.reduce((a, g) => a + g.answer.seconds, 0) / n);

  const patterns: Report["patterns"] = [
    { label: "Answer length", value: `${Math.round(words)} words`, note: words >= 40 ? "Enough detail to show your thinking." : "Short answers hide what you know. Aim for 40 to 80 words.", tone: words >= 40 ? "good" : "warn" },
    { label: "Filler words", value: `${fillers}`, note: fillers <= 2 ? "Clean and confident." : "Pause instead of saying um or like. Silence reads as thinking.", tone: fillers <= 2 ? "good" : "warn" },
    { label: "Complexity", value: noComplexity ? `Missing ${noComplexity}×` : "Always stated", note: noComplexity ? "Say time and space cost out loud, even when nobody asks." : "You gave the cost of your approach.", tone: noComplexity ? "warn" : "good" },
    { label: "Stories end with a result", value: noResult ? `Missing ${noResult}×` : "Yes", note: noResult ? "Close each story with what changed because of you." : "Your stories land.", tone: noResult ? "warn" : "good" },
    { label: "Hints used", value: `${hints}`, note: hints ? "Fine in practice. In a real round, start with what you do know." : "You went without help.", tone: hints ? "warn" : "good" },
  ];

  const weak = gaps[0];
  const plan: Report["plan"] = [
    { day: "Day 1", title: weak ? `Rebuild ${weak}` : "Keep the edge", text: weak ? `Re-read the basics of ${weak.toLowerCase()} with Sen, then explain it back in your own words.` : "Pick one topic and explain it out loud for two minutes.", href: "/learn/roadmaps", cta: "Open roadmaps" },
    { day: "Day 2", title: "Say the cost out loud", text: "Solve two problems and finish each with time and space complexity.", href: "/practice/problems", cta: "Open problems" },
    { day: "Day 3", title: "Quick quiz on your gaps", text: "A short quiz built from the ideas you missed.", href: "/practice/quizzes", cta: "Open quizzes" },
    { day: "Day 4", title: "Write two STAR stories", text: "One teamwork, one setback. Situation, task, action, result, in 5 lines each.", href: "/learn/notebook", cta: "Open notebook" },
    { day: "Day 6", title: "Interview again with Sen", text: "Same role, fresh questions. Beat today's score.", href: "/practice/ai-interview", cta: "Book it" },
  ];

  const notes = graded
    .filter((g) => g.missed.length)
    .slice(0, 4)
    .map((g) => ({ title: g.q.skill, text: g.missed[0] }));

  const summary = `${overall >= 75 ? "Strong round" : overall >= 55 ? "Solid base" : "Honest start"} for a ${role.toLowerCase()} ${level === "intern" ? "internship" : level === "newgrad" ? "new grad role" : "role"}. ${strengths.length ? `You were strongest on ${strengths.join(" and ").toLowerCase()}. ` : ""}${gaps.length ? `The biggest gain is in ${gaps.join(" and ").toLowerCase()}. ` : ""}${style === "tough" ? "You faced the tough setting, so real rounds may feel easier." : ""}`.trim();

  return { overall, verdict: verdictFor(overall), graded, skills, strengths, gaps, patterns, plan, notes, summary, avgSeconds };
}

export const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export { Q as QUESTION_BANK };

const GENERIC_TERMS = new Set(["team", "project", "index", "user", "users", "goal", "build", "built", "state", "make", "from"]);

/** The key terms Sen heard in an answer, for the scorecard. */
export function heardTerms(q: Question, text: string): string[] {
  const t = text.toLowerCase();
  const out: string[] = [];
  for (const p of q.points) {
    let n = 0;
    for (const w of p.any) {
      const k = w.trim();
      if (k.length < 4 || GENERIC_TERMS.has(k) || /^i |^e\.g|^for example|^when we/.test(k)) continue;
      if (t.includes(w) && n < 2 && !out.includes(k)) {
        out.push(k);
        n++;
      }
    }
  }
  return out;
}

/** The interviewer. Sen is the learner's coach and stays on their side; Dev runs the interview. */
export const INTERVIEWER = { name: "Dev" };
