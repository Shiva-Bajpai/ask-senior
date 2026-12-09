# AskSenior — Product & Competitive Research

> **Prepared:** 26 Oct 2026 · **Purpose:** Pre-discovery research before the client call, to inform the new AskSenior UI/product and the PRD.
> **Inputs:** live audit of asksenior.in (incl. its JS bundles, since most pages render client-side), takeuforward.org, tle-eliminators.com, the client's "Animated Business Tree" plan, and web research on the wider market.
> **Confidence note:** Competitor numbers are mostly self-reported marketing. Anything marked *(unverified)* needs confirming before we quote it.

---

## 0. TL;DR

1. **Today, AskSenior is an ICPC/competitive-programming (CP) site** with a CM Sheet, a 4-stage roadmap, an ICPC "Masterplan" guide, a multi-judge compiler with Codeforces/AtCoder analytics, team + individual contests (with Safe Exam Browser support and college-exclusive contests), and global and college rating leaderboards. Much of it is still "Coming soon" or showing empty states. The paid tier (Gold) is only a waitlist.
2. **The business plan is much bigger.** It describes an AI + skills-intelligence company with **three revenue engines**: **Campus** (B2B colleges: instructors plus a SaaS license), **Personal** (B2C: assess → learn → prove), and **Arena** (verified offline contests plus future employer revenue). All three sit on **one shared asset: a verified Student Passport / Skills Graph**.
3. **The competitors are strong at *content* but weak at *proof*.** TUF (≈1.9M learners) owns DSA/interview prep. TLE Eliminators owns structured CP. FACE Prep, Ethnus and iamneo own campus placement training, and Superset and PlacementPilot own placement admin. **Nobody owns "verified, trustworthy evidence of skill" that links a student, their college and employers.**
4. **The timing favours AskSenior.** LLMs have eroded trust in online ratings: Codeforces cheating debates are ongoing, and TLE itself faces public (unverified) cheating allegations. **Supervised offline contests, integrity-controlled assessments and project evidence rated against rubrics are becoming scarce and valuable.** That is exactly the Arena + Passport thesis.
5. **Recommended positioning:** *"AskSenior is where Indian engineering students **prove** what they can do, and where colleges and employers can **trust** it."* Content (sheets, videos) is table stakes. **Verification, readiness intelligence and institutional dashboards** are the moat.
6. **Biggest risk: scope.** The plan covers four businesses at once (training services, SaaS, B2C edtech, events/talent marketplace). The new UI should be designed as **one platform with role-based surfaces** (Student, College/TPO/Faculty, Employer, Admin) around the Passport, and the MVP should be phased hard (see §9).

---

## 1. What AskSenior is today (live audit of asksenior.in)

### 1.1 Positioning & brand
- Hero: **"Built for ICPC. Nothing else."** / "The Future of ICPC Starts Here."
- Page `<title>`: "AI-Powered ICPC, DSA & Competitive Programming Platform". Yet **no AI feature is visible to users**.
- Footer: "The ultimate platform to master **Data Structures, Algorithms, and System Design**". This contradicts the ICPC-only hero.
- Founder-led credibility: **Jaskaran Singh**, ICPC World Finalist, ICPC AIR 1 (Amritapuri regional), Codeforces Master, Entrepreneur First cohort member, "guided 10,000+ students".
- Logo marquee: "Trusted by students from top institutions" (IIT D/K/KGP/M/G, NIT Trichy/Surathkal, BITS, DTU, NSUT). No formal relationship is stated.

### 1.2 Current feature inventory

| Area | What exists (from site + bundles) | State |
|---|---|---|
| **ICPC Roadmap / Masterplan** | Journey map (college selection → India Online Prelims → Regionals at Kanpur/Amritapuri/Chennai → Asia West → World Finals 2026 Dubai), eligibility rules, team rules, registration flow (fees ₹1,100–1,500), clickable "Skill Tree", resources (CP Handbook, CP-4, CP-Algorithms, CSES, AtCoder), common traps | Live, good content |
| **Learning roadmap** | 4 stages: Foundation (Newbie→Pupil), Intermediate (Pupil→Expert), Hard (Expert→CM), Advanced (CM→Master) | Live (marketing) |
| **CM Sheet** | Phases (Beginner → "Beyond Candidate Master" / World Finalist), topics unlock sequentially, day streak, list/grid view, status (Not started / In progress / Completed), "Unlock all phases" upsell | **Many phases "Coming soon"** |
| **Compiler** | Multi-language IDE; **one-click submit to Codeforces, AtCoder, CodeChef**; imports from CF/CC/LeetCode/HackerRank; code templates; share via link; STL snippets; **CP analytics** (link CF/AtCoder handles → rating buckets, tag breakdown, monthly heatmap, "solved today"); daily free quota; step-by-step dry run & variable trace (**admin-only for now**) | Live — strongest asset |
| **Contests** | **AskSenior ICPC Contest (team)**, **AskSenior OA Contest (individual)**, **"College Exclusive"** contests, contest calendar + Google Calendar export, virtual practice, archive; **Safe Exam Browser** integration, secure session tokens, guest device IDs | Infra live; **"No archive yet"** |
| **Ratings** | Global public rating leaderboard + **college standings** ("Filter college", "View all colleges leaderboard"), admin view with full college access | Infra live; **empty ("No public rated players yet")** |
| **Bootcamps** | "13 bootcamps" across AI & ML, Systems & Architecture, CP, Product & Web Dev, Open Source & Career, Quant & Core CS; Free vs Pro badges; "AskSenior Pro" upsell | Catalogue live; depth unknown |
| **Pricing** | **Free:** CM Sheet + problems, written editorials, free bootcamp, free contests. **Gold:** video solutions, contest video editorials, premium recorded bootcamps, **company OA contests**, mentorship from Jaskaran & top coders, member community. **₹1,299 / 6 months** (strikethrough ₹2,499), **₹1,999 / year** (strikethrough ₹3,499) | **Gold = "Coming soon" waitlist** |
| **Business** | Nav item exists. Page renders blank / "Checking authentication…" for logged-out users. Contact page mentions "partner for college bootcamps or hiring" | **Effectively missing** |
| **Community** | "Join our community — Coming soon", "Connect with 10,000+ ICPC aspirants" | Not live |
| **Other** | In-app bug reporter (with uploads up to 200MB), notifications (rating updates, contest alerts), admin panel (content & contest management), "Old CM Sheet" external link | Live |

**Tech observations:** Next.js App Router front end, a REST backend at `asksenior.in/api/api`, Google Cloud Storage for media, client-side auth gating. Most pages are client-rendered, so **search engines and link previews see almost nothing**. This is an SEO problem the new UI should fix (SSR/SSG for public pages).

### 1.3 Gaps & UX problems visible today
- **Identity crisis:** "ICPC only" vs "DSA + System Design" vs "AI-powered" vs 13 bootcamps across AI/Web/Quant. The site does not say who it is for.
- **Cold-start problem shown publicly:** empty leaderboards, empty archives, "Coming soon" sheet phases and a waitlisted paid tier make the platform look unfinished. The new UI needs designed empty states, or should hide sections until they have data.
- **No B2B story at all**, yet Campus is the plan's #1 revenue lane.
- **No AI visible**, yet AI is the company's headline.
- **Plan naming is inconsistent:** "Gold" (pricing) vs "Pro" (bootcamps).
- **Trust signals are unsubstantiated:** logo walls with no stated relationship, "10,000+" with no proof, a FAQ with no answers.
- **Strong hidden assets are under-sold:** the proctoring-ready contest engine, college leaderboards, multi-judge submit and CP analytics are exactly the infrastructure Campus and Arena need.

---

## 2. What the client's business plan says (decoded)

```
                         AskSenior (AI · Analytics · Skills Intelligence)
        ┌───────────────────────┬──────────────────────────┬─────────────────────────┐
   CAMPUS (B2B)            PERSONAL (B2C)              ARENA (Events + Employers)
   Lane 1: Instructor      Online OA & skill tests     Supervised offline contests
     services (3/6-mo      Personalized learning       Ratings & verified achievements
     offline, cheaper        (JD/role goals, AI mentor)  (DSA, SQL, system design, quant)
     online) + basic       Projects & mentorship       College events + sponsorship
     platform bundled                                   Employer talent intelligence
   Lane 2: Campus                                        (opt-in, no raw data sale)
     Intelligence SaaS
     (annual license):
     – Semester + Faculty Intelligence (lecture capture, AI assistant, Academic Passport)
     – JD & Industry Readiness (SDE / DE / AI-DS gap analysis)
     – Industry-Ready Projects (industry rubrics)
     – Competition Prep (ICPC, hackathons, quant contests)
        └───────────────────────┴──────────────────────────┴─────────────────────────┘
          SHARED: Unified Skills Engine + Student Passport
          (contest platform/judge · assessments + verified evidence · skills graph ·
           academic records · industry-rated projects · AI/RAG · recommendations ·
           analytics · permissions & consent)
```

### 2.1 My reading of the strategy
- **The core asset is the Student Passport**, a verifiable, consent-controlled record of what a student can actually do. Every product line either **generates evidence** (contests, OAs, projects, semester courses) or **consumes evidence** (TPO dashboards, employer shortlists, personalised learning).
- **Campus is the cash engine.** Instructor contracts produce revenue now (services margin) and seed the platform inside colleges. The SaaS license is the high-margin upsell.
- **Personal is the volume engine.** It brings in students outside partner colleges and enriches the skills graph.
- **Arena is the trust engine.** Supervised offline contests produce the highest-integrity evidence, and that is what makes the Passport worth something to employers. Employer revenue is the long-term prize.
- **The flywheel:** colleges bring students → students generate evidence → evidence improves AI recommendations and college dashboards → verified profiles attract employers → employer demand makes colleges and students value the Passport more.

### 2.2 Tensions in the plan (to raise on the call)
1. **Four business models at once.** Services (instructors), SaaS, consumer subscriptions, and events/marketplace each need different sales motions, teams and UIs.
2. **ICPC brand vs. mass-market placement.** The current brand is elite CP. Campus/Personal target the median engineering student (SDE/DE/AI roles, OAs). These audiences want different tone, difficulty and promises.
3. **Lecture capture and an Academic Passport** move AskSenior into LMS/ERP territory: faculty workflows, approvals and university academic records. That is a heavy lift, and incumbents (college ERPs, FACE Prep's H.E.R.O.S., DigiLocker/APAAR) already sit there.
4. **Employer revenue depends on Passport credibility**, which depends on scale plus integrity. It is a late-stage lane; don't build employer UI first.
5. **Data and consent.** The plan rightly says "no sale of raw student data". The UI must make consent first-class (DPDP Act 2023 compliance for Indian personal data is required).

---

## 3. Market map — who else is out there

| Segment | Players | What they sell | Relevance to AskSenior |
|---|---|---|---|
| **B2C DSA / interview prep** | **takeUforward (TUF)**, GeeksforGeeks, LeetCode, InterviewBit (Scaler), Coding Ninjas, PrepInsta, placd | Sheets, videos, problem banks, company questions, AI helpers | Competes with **Personal** |
| **B2C competitive programming** | **TLE Eliminators**, AlgoZenith, Coding Blocks, CodeChef Learn, NPTEL "Getting Started with CP", Modern Age Coders; platforms: Codeforces, AtCoder, CodeChef, CSES | CP courses, curated sheets, contest trackers | Competes with today's AskSenior and **Competition Prep** |
| **Upskilling bootcamps / neo-universities** | Scaler, Newton School, AccioJob, NxtWave (CCBP), AlgoUniversity (YC S21) | 6–12-month programs (₹75k–₹4L), pay-after-placement, degree tie-ups | Adjacent. Campus instructor services compete with their college tie-ups |
| **Campus placement training (B2B services)** | **FACE Prep** (2,000+ colleges, self-reported), Ethnus/Codemithra, iamneo, Talentely, Skillencio, 6Phrase, Blackbucks | Aptitude + coding + DSA training, company-specific prep, credit-bearing papers, LMS + exam engine | **Direct competitors to Campus Lane 1 + 2** |
| **Placement admin SaaS** | Superset (175–600+ colleges, conflicting figures), PlacementPilot AI (₹25k–55k/month) | TPO dashboards, drives, readiness tracking, mock interviews, NIRF reports | Competes with **Campus Intelligence dashboards** |
| **Assessments & hiring** | HackerRank, HackerEarth, Unstop, Mercer-Mettl *(from general knowledge, not re-verified)* | Employer-paid assessments, hiring challenges, hackathons | Competes with **Arena employer lane** |
| **AI career tools** | Career Copilot (JD matcher), InterviewReady, JobRise, placd AI mocks | JD → gap analysis, AI mock interviews | Competes with **JD & Industry Readiness** |
| **Government rails** | **APAAR ID / Academic Bank of Credits / DigiLocker** (26+ crore APAAR IDs; UGC required HEIs to upload credit data by 30 Jun 2026), SWAYAM/NPTEL | Official academic identity and credits | **Integrate with, don't compete.** Passport should link to APAAR, not replace it |

---

## 4. Deep dives — the two named competitors

### 4.1 takeUforward (TUF) — "the DSA/interview default"
**Scale & brand:** "18,78,190+ learners" (homepage), "100k+ learners with TUF Plus", "1M+ learners" (founder note). Founder Raj Vikramaditya ("Striver"): tier-3 college → Amazon intern → Media.net → ~4 years at Google. A strong "anyone can make it" story.

**Products:**
- **Learn:** Prep Hub; Striver's **A2Z DSA Sheet**; SDE sheet; System Design (LLD; HLD platform planned); Core CS (DBMS+SQL, OS, CN, OOPs); Aptitude; Backend Principles (planned); Data Engineering pass; blogs.
- **Practice:** DSA problems, SQL problems, Aptitude & Reasoning, **Problem of the Day**, contests in the built-in editor.
- **Productivity:** **Planly** (goal-based daily tasks, weekly sprints, time tracking, missed-day recovery), **NoteSpace**, **Revision Lists**, Workspace/Codespace, online IDE.
- **AI:** **TUFY**, a credit-based AI assistant (3,500–25,000 credits depending on plan). **Roadmap: "AI Content + AI Assessment Platform" (Q1/Q2 2027)**, HLD practice platform (Q2/Q3 2027), Backend Principles (Q3 2027).
- **Company prep:** **Company Questions asked in the last 30/60/90/180 days**, pattern-wise and topic-wise analysis per company, company-tagged DSA & SQL.
- **Community:** Discord, YouTube, Hall of Fame, testimonials.

**Pricing (Oct 2026, "40% off"):**

| Plan | Price | Notes |
|---|---|---|
| Plus Basic | ₹4,398 (was ₹7,331) | Planly, DSA, DBMS/SQL, OS, CN, Aptitude, OOPs, LLD, company questions, TUFY 10k credits |
| Plus Core *(most popular)* | ₹6,298 (was ₹10,498) | + more credits (15k) |
| Plus Max | ₹11,999 (was ₹19,999) | + future AI assessment platform, HLD, Backend, TUFY 25k |
| DSA Pass | ₹2,999 / 12 mo | 600+ videos, 150+ hrs |
| Company Pass | ₹1,424 / 2 mo | Company questions + editorials |
| Durations | 12 / 24 / 48 months / Lifetime | "₹15/day" framing |

**Strengths:** massive free funnel (YouTube + free sheet), a trusted founder, breadth across DSA, CS and system design, polished planning tools, company-question recency.
**Weaknesses / openings:**
- **Purely B2C.** No college dashboards, no institutional product.
- **No verification.** Progress is self-reported ticking of a sheet. Nothing an employer can trust.
- **Little CP/ICPC depth**, and no team contests.
- **Little project or applied-skill evidence** for DE or AI roles.
- AI is a credit-metered chat helper. The *AI assessment platform is only a roadmap item*, so **TUF is heading toward AskSenior's Personal lane. The window to differentiate is roughly 6–12 months.**

### 4.2 TLE Eliminators — "structured CP, first principles"
**Brand:** Started from Priyansh Agarwal's YouTube channel (ICPC World Finalist). Mentors are Codeforces Experts, CMs and Masters.

**Products:**
- **TLE Prime:** two CP courses, **Foundation** and **Pro** (historically Levels 1–4; TLE 9.0 cohorts were 12–13 weeks at **₹1,500 / ₹2,800 / ₹3,500**; self-paced Level 1 ₹1,499 with 1-year access) *(historical, verify current)*.
- **CP-31 Sheet (free):** **372 Codeforces problems, 31 at each rating from 800 to 1900**, reviewed by CM+ coders, with submission heatmap, rating progress and a **public leaderboard**.
- **Contest Tracker:** upcoming Codeforces/CodeChef/LeetCode/AtCoder contests in one calendar, with **video solutions of past contests** for upsolving.
- **Profile sync:** pulls Codeforces/CodeChef/AtCoder/LeetCode ratings with rating-tier colours and contest graphs.
- **Personalised roadmap scheduler:** pick topics, schedule and break days, then reset and rebuild.
- **AI assistant "Eli":** credit-based. "Summarise this lecture", "Explain the last minute", "Explain it more simply" (video-aware AI).
- **Doubt system:** tagged by problem/lecture/other with status (Open → In progress → Review → Resolved), plus AI doubts.
- **CP Digest** (content/newsletter), rewards ("Claim reward"), events calendar mixing internal contests, global contests and live course sessions.

**Strengths:** a credible CP curriculum, a free sheet that drives virality, a beginner-friendly ladder, and video-aware AI that is ahead of TUF on in-lecture AI.
**Weaknesses / openings:**
- **Public integrity controversy:** anonymous Codeforces blogs allege that some mentors cheat *(unverified, but reputationally sticky)*. That signals **demand for verifiable, clean achievement**.
- Pure B2C, no college product, CP-only, no placement/OA, no projects.
- Rating evidence is borrowed from Codeforces, not owned.

### 4.3 How AskSenior stacks up against them today

| | AskSenior (today) | TUF | TLE |
|---|---|---|---|
| ICPC-specific depth (team contests, regional sims, rules guide) | **✅ unique** | ❌ | ◐ |
| Own contest engine + ratings | **✅** (empty) | ◐ (contests in editor) | ❌ (tracks others) |
| Proctoring / Safe Exam Browser | **✅** | ❌ | ❌ |
| College leaderboards | **✅** | ❌ | ❌ |
| Multi-judge submit from own IDE | **✅** | ❌ | ❌ |
| Curated sheet | ◐ (CM Sheet, partly "coming soon") | ✅ A2Z | ✅ CP-31 |
| Video course library | ◐ (bootcamps, Pro) | ✅ 600+ videos | ✅ |
| Planner / scheduler | ❌ | ✅ Planly | ✅ |
| AI assistant | ❌ (claimed only) | ✅ TUFY | ✅ Eli |
| Company questions / OA prep | ◐ (OA contests in Gold) | ✅ strong | ❌ |
| Doubt support | ◐ ("live doubt sessions" claimed) | ✅ | ✅ |
| B2B / college product | ❌ | ❌ | ❌ |
| Verified credentials | ❌ | ❌ | ❌ |

**The takeaway:** AskSenior already has the **infrastructure for verification** (contest engine, proctoring, college standings) that neither B2C leader has. It lacks the **content and engagement layer** (complete sheets, AI help, planner) that they have. **Don't try to out-content TUF. Out-*verify* everyone.**

---

## 5. Campus competitors (B2B) — what colleges already buy

### FACE Prep (most important B2B benchmark)
- 3 pillars: **Placement Training** (aptitude, C/C++/Java/Python, DSA, communication, mock interviews, company-specific prep for TCS NQT/Infosys/Wipro/Accenture + 40), **Academic Integration** (credit-bearing papers inside the university timetable, mapped to Board of Studies approvals, faculty co-delivery), **Upskilling** (AI/ML, DS, Cyber, Cloud…).
- Platform: **H.E.R.O.S.** (real-time cohort analytics, early gap detection, built with Kalvium), **DOJO** belt-based daily coding, proctored exams, TPO/dean/HoD/faculty dashboards, intervention queues, parent-communication hooks.
- Engagement model: pilot one pillar → combine → end-to-end contract. Pricing undisclosed.
- Claims: 2,000+ colleges, 7M+ students, 18 years *(self-reported)*.

**Implication:** AskSenior Campus's structure (instructors + platform + semester integration) is **almost exactly FACE Prep's model**. To win, AskSenior must differentiate on:
1. **Higher-tier outcomes.** Product-company SDE, DE and AI roles plus ICPC/quant, versus FACE Prep's mass-recruiter aptitude focus.
2. **Elite instructor brand.** World Finalist and Codeforces Master mentors.
3. **Verified outcome evidence.** Supervised contests, industry-rated projects and Passports the college can show to NAAC/NIRF and to recruiters.
4. **JD-driven readiness.** "Your CSE 2027 batch is 38% ready for Amazon SDE-1 JDs; here's the gap."

### Placement admin SaaS (Superset, PlacementPilot AI)
- PlacementPilot: Ready / Needs Work / At Risk batch segmentation, video mock interviews, competency scores (1–10), resume ATS, NIRF reports. **₹25k/month (500 candidates) to ₹55k/month (1,500 candidates)**, Enterprise custom. This is a **useful price anchor** for the Campus Intelligence license.
- Superset: a two-sided college ↔ recruiter marketplace.
- **Opening:** these tools *manage* placements but don't *build or measure* skill with real coding evidence. AskSenior can feed them, or replace their readiness layer.

---

## 6. Key market insights & white space

1. **Online ratings are losing trust in the LLM era.** Codeforces has had AI-use restrictions since 2024, and community debate continues about weak verification and multi-accounting. Employers and colleges increasingly can't trust online CP ratings or unproctored OAs. **→ Supervised/proctored evidence becomes the premium signal.** This is Arena's core thesis, and it is well timed.
2. **Nobody connects all three sides.** B2C players (TUF, TLE) have students but no colleges. B2B trainers (FACE Prep) have colleges but weak elite content and no portable credential. Hiring platforms (HackerRank, Unstop) have employers but no learning loop. **The Passport is the bridge.**
3. **Colleges have compliance-driven data needs.** NAAC/NIRF reporting, placement statistics, and the UGC mandate to upload credit data to ABC/APAAR all create demand for **institution-level analytics and exportable reports**. A college dashboard that also produces accreditation-ready reports sells itself.
4. **JD-to-skill mapping is fragmented.** Today it lives in small AI tools (Career Copilot, JobRise) that work on resumes, not on *measured* skill. **Doing JD gap analysis against verified evidence is a real differentiator.**
5. **ICPC is a niche but a brand halo.** It is a small market (teams of 3, roughly thousands of serious Indian teams) but carries elite credibility. **Use ICPC as the trust/brand spearhead, not as the revenue core.** College ICPC team selection and coaching is a sellable Campus wedge, because every college with a coding club wants it.
6. **The AI assistant is now table stakes.** TUF (TUFY) and TLE (Eli) both run credit-metered AI helpers. Video-aware AI ("explain the last minute") is the current bar. AskSenior's AI has to go further: **AI that knows your verified skills graph and your target JD**.
7. **Price anchors (B2C):** CP courses cost ₹1.5k–3.5k per level, TUF ₹3k–12k per year, AskSenior Gold ₹1,999 per year, and placd ₹1,499 per year. Students are very price-sensitive. **B2C should be a cheap funnel plus evidence generator. Money comes from B2B and events.**

---

## 7. Differentiation strategy

### Positioning
> **AskSenior: India's verified skills platform for engineering students.**
> Learn from World-Finalist seniors, prove your skills in integrity-controlled contests and industry-rated projects, and carry a Student Passport that colleges and employers trust.

### The three differentiators to design the whole UI around
1. **Proof over progress.** Every learning activity ends in evidence (contest result, proctored OA score, rubric-rated project, mentor review). The Passport shows **evidence level**: *Self-practice → Platform-verified → Proctored → Supervised offline*. Competitors show checkboxes. AskSenior shows proof.
2. **JD-aware intelligence.** The student picks target roles and companies, or pastes a JD. The engine maps the JD to the skills graph, compares it with verified evidence, and generates the path. Colleges see the same view across a batch.
3. **Seniors, not just videos.** Elite mentors (ICPC WF, CF Masters) for reviews, contest replays and "how a Master thinks" content. Use the brand name literally: *ask a senior*.

### Brand architecture recommendation
- **AskSenior** (master brand, one login, one Passport)
  - **AskSenior Personal** → student app
  - **AskSenior Campus** → college console (TPO / HoD / Faculty / Instructor)
  - **AskSenior Arena** → contests, ratings, events, verified achievements (public-facing, SEO-heavy)
  - **ICPC** stays a flagship *track* inside Arena/Personal, not the whole identity.

---

## 8. Feature recommendations (by pillar)

Priority key: **P0** = MVP / new UI launch · **P1** = next 1–2 quarters · **P2** = later / needs scale.

### 8.1 Shared core — Skills Engine + Student Passport
| Feature | Why | Priority |
|---|---|---|
| **Unified student profile / Passport** (public URL, shareable, privacy controls) | The core asset. A LinkedIn-style link students put on resumes | **P0** |
| **Skills graph** (SDE / DE / AI-DS / CP taxonomies → topics → sub-skills) with mastery levels | Powers recommendations, JD gaps and dashboards | **P0** (v1 taxonomy) |
| **Evidence levels & badges** (self → verified → proctored → offline-supervised) | The differentiator. Makes trust visible | **P0** |
| **External handle sync** (Codeforces, AtCoder, CodeChef, LeetCode, GitHub). *Partly exists already* | Cold-start the Passport on day 1 | **P0** |
| **Consent centre** (who can see what; employer opt-in; data export/delete) | DPDP Act compliance and the plan's "no raw data sale" promise | **P0** |
| **Verifiable credential links** (QR / signed URL to check authenticity) | Employers and colleges can verify without logging in | P1 |
| **APAAR / DigiLocker linkage** | Aligns with the national academic ID. Strong signal to colleges | P2 |

### 8.2 AskSenior Personal (B2C)
| Feature | Notes | Priority |
|---|---|---|
| **Onboarding diagnostic** (20–30 min adaptive test) → skill snapshot + suggested track | Hook: "know where you stand in 30 minutes". Feeds the Passport immediately | **P0** |
| **Goal setup: target role + companies + JD paste** | Personalisation entry point | **P0** |
| **JD gap analysis** ("You're 62% ready for this JD; missing: graphs-hard, SQL window functions, LLD") | Signature AI feature. Ahead of TUF/TLE | **P0** |
| **Adaptive learning path** (sheet + lessons ordered by gaps; auto-replans like Planly) | Parity with TUF Planly / TLE scheduler | P0 (basic) → P1 (adaptive) |
| **Company-pattern OA mocks** (timed, proctored-lite, with report) | Gold already promises "company OA contests". Monetisable | **P0** |
| **AI Senior (mentor)** — context-aware tutor that knows your graph, hints not answers, code review, "explain like a CM", lecture-aware like TLE's Eli | Must beat TUFY/Eli by being *skills-graph aware*. Hint ladder keeps learning honest | P1 |
| **Upsolve queue + spaced revision** (missed contest problems auto-added, revision reminders) | Proven retention mechanic; AskSenior already preaches upsolving | P1 |
| **Projects track** (SDE/DE/AI project briefs → milestones → rubric review by industry mentors → Passport evidence) | Fills the gap neither TUF nor TLE covers. Key for DE/AI roles | P1 |
| **Mentor reviews / 1:1 booking** (paid add-on) | "Ask a senior" literally. High-margin | P1 |
| **AI mock interviews** (DSA + LLD + behavioural, with transcript and scoring) | Becoming table stakes (placd, InterviewReady) | P2 |
| **Streaks, POTD, leagues** | Engagement parity | P0 (streak/POTD exist partly) |

### 8.3 AskSenior Arena
| Feature | Notes | Priority |
|---|---|---|
| **Rated online contests** (ICPC team + individual OA). *Engine exists* | Fill the calendar on a fixed weekly cadence to fix the empty-state problem | **P0** |
| **Public ratings & college leaderboards** (inter-college rivalry, city/state boards) | Already built. Gamifies college adoption | **P0** |
| **Contest replay / "watch a Master solve"** | Promised on the site. Unique content | P1 |
| **Supervised offline contests**: venue/centre management, invigilator app (check-in, ID verification, incident log), Safe Exam Browser, seat plans, live results | The trust engine. Needs ops tooling as much as UI | P1 |
| **Domain ratings** (DSA, SQL, System Design, Quant) rather than one CP rating | Matches plan; makes ratings relevant to non-CP students | P1 |
| **College events & sponsorship module** (branded challenges, prize pools, sponsor pages, registration, certificates) | Event revenue lane | P1 |
| **Regional / national championship** (city → regional → national finals) | Brand moment. "AskSenior National Championship" | P2 |
| **Employer talent intelligence** (opt-in search by verified skills, shortlists, employer-funded assessments) | Only after Passports reach critical mass and integrity is proven | P2 |
| **Anti-cheat layer** (plagiarism/MOSS-style similarity, AI-generated-code signals, device fingerprinting, webcam spot-checks for online-proctored) | The whole value depends on this | P0 (basic) → P1 |

### 8.4 AskSenior Campus (B2B)
| Feature | Notes | Priority |
|---|---|---|
| **College console** with roles: TPO, HoD, Faculty, Instructor, College Admin | Foundation for every B2B feature | **P0** |
| **Batch / cohort management** (bulk CSV import, departments, years, sections) | Table stakes (PlacementPilot has it) | **P0** |
| **Readiness dashboard**: Ready / Needs work / At risk per JD or role (e.g. "SDE-1 product", "Service-company NQT", "Data Engineer") | Headline B2B screen. Ties directly to JD engine | **P0** |
| **Instructor-led program delivery** (schedule, attendance, assignments, in-class contests, progress) | Lane 1 contracts need this to deliver | **P0** |
| **College-exclusive contests & internal ICPC team selection**. *Partly exists* | Easy wedge sale to coding clubs and HoDs | **P0** |
| **Accreditation-ready reports** (NAAC/NIRF-friendly exports, batch outcomes, PDF) | Strong buying trigger for management | P1 |
| **JD library** (company JDs → skill requirements, refreshed per placement season) | Shared with Personal. Powers college gap reports | P1 |
| **Faculty Intelligence**: course builder, approved lecture capture, AI assistant per course (RAG on the professor's own material), Academic Passport | Heavy. Validate demand before building | P2 |
| **Industry-ready project management** for colleges (assign tracks, rubric evaluation, external reviewer marketplace) | Differentiator vs FACE Prep | P1 |
| **Intervention workflows** (auto-flag at-risk students → assign mentor → track) | FACE Prep has this. Needed for parity | P1 |
| **Licensing & seat management** (basic platform bundled vs advanced Campus Intelligence) | Supports the hybrid commercial model | P1 |

### 8.5 Public website / marketing (the "new UI" front door)
- A **clear audience split** on the homepage: *For Students* · *For Colleges* · *Contests (Arena)*. Today there is one ICPC message.
- **Live proof on the homepage:** upcoming contest countdown, live leaderboards, "this week's top colleges" and real Passport examples. Show this only once data exists; design graceful empty states.
- **SSR/SSG for all public pages**, plus structured data for contests (events schema), sheets and profiles. Today's client rendering hurts discovery.
- **Free public tools as SEO and acquisition engines** (both competitors use them): ICPC Masterplan, contest calendar, CF/AtCoder analytics, JD analyser (free limited version), public CM Sheet.
- **A real "For Colleges" page:** problem → solution → dashboards → case study → "Book a pilot". Mirror FACE Prep's "pilot one pillar" low-friction offer.
- **Unified pricing page:** Free / Personal Pro / Campus (contact) / Events (contact). Fix the Gold vs Pro naming.

---

## 9. Suggested phasing (for discussion)

| Phase | Focus | Ships |
|---|---|---|
| **Phase 1 — "Prove it" MVP (0–3 mo)** | New UI, Passport v1, Arena online, Personal core, Campus pilot console | Redesigned public site (SSR), unified profile/Passport with handle sync + evidence levels, weekly rated contests + leaderboards, onboarding diagnostic, JD gap analysis v1, OA mocks, completed CM Sheet, College console v1 (batches, readiness dashboard, college contests, instructor delivery basics), Personal Pro payments |
| **Phase 2 — "Intelligence" (3–6 mo)** | AI Senior, projects, reports | AI tutor (graph-aware), adaptive paths, upsolve/revision, industry-rated projects + reviewer workflow, NAAC/NIRF reports, JD library, intervention workflows, domain ratings, contest replays |
| **Phase 3 — "Trust at scale" (6–12 mo)** | Offline Arena, events, employers | Offline contest ops (centres, invigilator app), sponsorship/event module, regional championships, verifiable credentials, employer talent intelligence (opt-in), Faculty Intelligence pilot, APAAR linkage |

---

## 10. Risks to flag

| Risk | Mitigation |
|---|---|
| Scope sprawl (4 business models) | One platform, role-based surfaces; phase hard; Campus pilot + Arena first |
| TUF ships "AI Assessment Platform" in 2027 | Move fast on JD gap analysis + verification; TUF has no B2B or proctoring DNA |
| Credential worthless without integrity | Invest early in anti-cheat; publish integrity rules; tiered evidence levels |
| ICPC brand alienates median students | ICPC as a flagship track; separate Placement/SDE/DE/AI tracks with their own tone |
| Empty-platform perception | Seed contests weekly; hide empty modules; launch with partner colleges' data |
| Data privacy / DPDP compliance | Consent centre, minimal data, no raw data sale, clear employer terms |
| Founder-dependence (mentorship from Jaskaran) | Build a "senior" mentor network with a rating/quality system |
| Lecture capture / academic records = heavy enterprise work | Validate with 2–3 colleges before building; integrate with existing LMS/ERP where possible |

---

## 11. Questions for the client call

**Vision & priorities**
1. Which lane must make money first: Campus instructor contracts, Campus SaaS, or Personal subscriptions? What does the next 6 months' revenue depend on?
2. Is the ICPC identity staying as the master brand, or becoming one track? Who is the *primary* user of the new UI on day one?
3. What exactly is "the new UI": a public site redesign, the student app, the college console, or all of them?

**Current state**
4. How many active users, rated contest participants and partner colleges exist today? Any signed or in-progress college contracts?
5. Which existing pieces are production-solid (judge, contest engine, Safe Exam Browser, ratings, bootcamps)? Is the backend staying, or are we rebuilding?
6. How complete is the content (CM Sheet phases, 13 bootcamps, video editorials)? Who produces it?
7. Why is Gold still a waitlist? Payment, content or ops blocker?

**Campus**
8. What do current or target colleges actually ask for? Who is the buyer (TPO, HoD, Principal, Management)? What price points have been discussed?
9. Instructor services: how many instructors, what curriculum, how is delivery tracked today?
10. Is lecture capture / the Academic Passport a real ask from a college, or a vision item?

**Arena & Passport**
11. Have any offline supervised contests been run? Venues, invigilators, partner colleges?
12. What makes a skill "verified" in the client's mind? Who signs off on industry-rated project rubrics?
13. Any employers already interested? What would they pay for?

**AI**
14. What AI exists in the product today, if any? Preferred model/provider and budget per user?
15. Is there a JD dataset already, and which roles matter first (SDE, DE, AI/DS, Quant)?

**Constraints**
16. Timeline, team size, budget, and launch milestone (e.g. a placement season or the ICPC prelims calendar)?
17. Brand assets and design system: keep or rebrand?

---

## 12. Sources
- AskSenior: https://www.asksenior.in/ (homepage, /contests, /ratings, /compiler, /cm-sheet, /price, /roadMap, /bootcamp. Copy extracted from public JS bundles, 26 Oct 2026)
- takeUforward: https://takeuforward.org/ and https://takeuforward.org/pricing
- TLE Eliminators: https://www.tle-eliminators.com/ (site metadata/bundle); historical pricing via Peerlist: https://peerlist.io/company/tle_eliminators/courses/tle-90-level-1 · https://tle-eliminators.com/courses/public/1 · https://tle-eliminators.com/faqs
- TLE integrity allegations (unverified, anonymous): https://codeforces.net/topic/139564/en1 · https://codeforces.com/blog/tle_eliminators_cheats · founder's CP-31 post: https://codeforces.com/blog/entry/139079
- Codeforces AI policy & debate: https://codeforces.com/blog/Martingale · https://codeforces.com/blog/Meri2024 · https://codeforces.com/blog/piaoyun
- FACE Prep institutions: https://faceprep.in/for-institutions/
- PlacementPilot AI: https://placementpilot.ai/ · https://placementpilot.ai/blog/best-placement-management-software-india
- Placement prep landscape (placd, self-authored): https://placd.in/blog/best-placement-preparation-websites-india-2026
- Skilling vendors comparison (vendor-authored): https://skillencio.com/skilling-comparison
- Campus hiring landscape: https://unstop.com/blog/top-hackathon-platforms · https://goodfit.so/guides/campus-hiring-software-india-2026 · https://salarybox.in/blog/top-5-campus-placement-portals-in-india-in-2026-that-actually-connect-colleges-with-recruiters/
- Bootcamps: https://fueler.io/blog/best-coding-bootcamps-in-india-courses-fees-and-placements · https://www.collegesimplified.in/post/scaler-vs-newton-vs-polaris-vs-nxtwave-review-2026
- AlgoZenith / GO For Gold: https://codeforces.com/blog/spoa_love · AlgoUniversity: https://www.producthunt.com/p/algouniversity/algouniversity
- CP course prices: https://online.codingblocks.com/courses/competitive-programming-course-online · https://learn.modernagecoders.com/courses/competitive-programming-masterclass-college · https://onlinecourses.nptel.ac.in/noc26_cs69/preview
- ICPC India 2026: https://amritaicpc.in/ · https://kanpur.indiaicpc.in/
- APAAR / ABC: https://pib.gov.in/FactsheetDetails.aspx?Id=150693 · https://telanganatoday.com/apaar-and-abc-simplify-academic-records-and-credit-transfers-for-students
- AI career tools: https://topai.tools/t/career-copilot · https://jobrise.io/en/blog/free-career-tools-india-2026/
- NxtWave / Newton funding: https://startup.outlookindia.com/sector/ed-tech/nxtwave-raises-33-million-in-funding-round-led-by-greater-pacific-capital-news-7555 · https://entrackr.com/?p=115573
