// Sample curriculum for the DSA bootcamp. Modules 1–2 are fully authored;
// later modules are released weekly by the institute ("drip") and shown as an outline.

export type Question = {
  q: string;
  code?: string;
  options: string[];
  answer: number;
  why: string;
};

export type Block =
  | { t: "h"; text: string }
  | { t: "p"; text: string }
  | { t: "callout"; tone: "sen" | "tip" | "warn"; title: string; text: string }
  | { t: "code"; lang: string; code: string; caption?: string }
  | { t: "viz"; kind: "bigo" | "array" | "twoptr" | "window" }
  | { t: "predict"; id: string; q: string; options: string[]; answer: number; why: string }
  | { t: "video"; id: string; title: string; by: string; mins: number; watch: string };

export type LessonKind = "read" | "watch" | "practice";

export type Lesson = {
  slug: string;
  title: string;
  mins: number;
  kind: LessonKind;
  summary: string;
  blocks: Block[];
  quiz: Question[];
  practice?: { title: string; difficulty: "Easy" | "Medium" | "Hard"; href: string };
};

export type Module = {
  n: number;
  title: string;
  blurb: string;
  week: number;
  opens: string; // human date
  open: boolean;
  lessons: Lesson[];
  upcoming?: { count: number; topics: string[] };
};

export const COURSE = {
  slug: "dsa",
  title: "Data Structures & Algorithms",
  short: "DSA Bootcamp",
  tagline: "From Big-O to interview-ready in eight weeks.",
  description:
    "The core of every coding round, taught the way a senior would explain it: one idea at a time, with something to try before you move on.",
  institute: "Elysium Institute of Technology",
  cohort: "B.Tech CSE · Batch 2027",
  weeks: 8,
  currentWeek: 2,
  learners: 128,
  mentor: { name: "Rohit Sharma", role: "Mentor · SDE-3, ex-Flipkart", initials: "RS" },
  live: { when: "Sat 14 Nov · 7:00 PM", topic: "Doubt clinic: arrays and two pointers" },
};

const bigO: Lesson = {
  slug: "growth-not-speed",
  title: "Speed is about growth",
  mins: 12,
  kind: "read",
  summary: "Why we count steps instead of seconds, and what Big-O actually tells you.",
  blocks: [
    {
      t: "p",
      text: "Two laptops run the same search. One is **three times faster**. Then the data grows a thousand times. Which laptop wins? Neither of them. The *algorithm* does.",
    },
    { t: "h", text: "Count steps, not seconds" },
    {
      t: "p",
      text: "Seconds depend on your laptop, your battery and what else is open. Steps depend only on the input. So we ask one question: **as the input size `n` grows, how fast does the number of steps grow?** That answer is Big-O.",
    },
    { t: "viz", kind: "bigo" },
    {
      t: "predict",
      id: "bigo-3n",
      q: "A function takes 3n + 20 steps for an input of size n. What is its Big-O?",
      options: ["O(1)", "O(n)", "O(n²)", "O(3n + 20)"],
      answer: 1,
      why: "For large n, the 20 stops mattering and the 3 is just a constant. The step count still grows in a straight line with n, so it is O(n).",
    },
    { t: "h", text: "Why we drop constants" },
    {
      t: "p",
      text: "Big-O describes the *shape* of growth, not the exact count. `3n` and `100n` are both straight lines: double the input and the work doubles. `n²` is a different shape altogether: double the input and the work **quadruples**.",
    },
    {
      t: "callout",
      tone: "sen",
      title: "How seniors read it",
      text: "In an interview, say the complexity out loud before you code. “This is O(n²), can I do better?” is exactly what interviewers hope to hear.",
    },
    {
      t: "video",
      id: "BgLTDT03QtU",
      title: "Big-O Notation – For Coding Interviews",
      by: "NeetCode",
      mins: 12,
      watch: "Watch the first half. When he reaches O(n!) you can stop, you won't need it until later.",
    },
  ],
  quiz: [
    {
      q: "Your code does the same work for any input size. What is its time complexity?",
      options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
      answer: 0,
      why: "Constant work regardless of n is O(1). Think of reading one element by index.",
    },
    {
      q: "You double the input. Which complexity makes the work grow by about 4×?",
      options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
      answer: 2,
      why: "(2n)² = 4n². Quadratic growth quadruples when the input doubles.",
    },
    {
      q: "Why does Big-O ignore the constant in 5n?",
      options: [
        "Constants are always tiny",
        "It describes how growth scales, and 5n and n are both straight lines",
        "Computers ignore constants",
        "5n is actually O(5)",
      ],
      answer: 1,
      why: "Big-O is about the shape of growth. Constants change the slope, not the shape.",
    },
  ],
};

const counting: Lesson = {
  slug: "reading-code-for-cost",
  title: "Reading code for its cost",
  mins: 14,
  kind: "read",
  summary: "Spot O(n), O(n²) and O(log n) just by looking at the loops.",
  blocks: [
    {
      t: "p",
      text: "You don't need a stopwatch to know how expensive code is. Look at the loops. **One loop over the input is usually O(n). A loop inside a loop is usually O(n²).**",
    },
    { t: "h", text: "A loop inside a loop" },
    {
      t: "code",
      lang: "python",
      code: `def has_duplicate(nums):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False`,
      caption: "Compares every pair. The inner loop runs up to n times for each of the n outer steps.",
    },
    {
      t: "predict",
      id: "dup-cost",
      q: "In the worst case (no duplicates), roughly how many comparisons does has_duplicate make for n = 1,000?",
      options: ["About 1,000", "About 10,000", "About 500,000", "About 1,000,000,000"],
      answer: 2,
      why: "It checks every pair: n(n−1)/2 ≈ 500,000. That is O(n²). Notice it is half of n², but we drop the ½.",
    },
    { t: "h", text: "Halving is logarithmic" },
    {
      t: "p",
      text: "If each step throws away **half** of what's left, you reach one item in about `log₂ n` steps. A million items need about 20 halvings. That is why binary search feels like magic.",
    },
    {
      t: "predict",
      id: "halving",
      q: "Binary search on 1,000,000 sorted items. About how many steps in the worst case?",
      options: ["About 20", "About 1,000", "About 500,000", "1,000,000"],
      answer: 0,
      why: "2²⁰ ≈ 1,000,000, so twenty halvings is enough.",
    },
    {
      t: "video",
      id: "XMUe3zFhM5c",
      title: "Learn Big O notation in 6 minutes",
      by: "Bro Code",
      mins: 6,
      watch: "A quick second take on the same idea. Pay attention to the O(n²) example.",
    },
  ],
  quiz: [
    {
      q: "What is the time complexity of this code?",
      code: `for x in items:
    print(x)
for y in items:
    print(y)`,
      options: ["O(1)", "O(n)", "O(n²)", "O(2ⁿ)"],
      answer: 1,
      why: "Two loops one after the other: n + n = 2n, which is O(n). Loops add when they are side by side and multiply when nested.",
    },
    {
      q: "Which pattern usually signals O(log n)?",
      options: [
        "A loop over every item",
        "Two nested loops",
        "Throwing away half the remaining input each step",
        "Calling a function once",
      ],
      answer: 2,
      why: "Repeated halving takes log₂ n steps to reach one item.",
    },
    {
      q: "A nested loop where the inner loop always runs exactly 5 times. Complexity?",
      options: ["O(n²)", "O(n)", "O(5n²)", "O(5)"],
      answer: 1,
      why: "n × 5 = 5n, which is O(n). The inner loop does not depend on n, so it is just a constant.",
    },
  ],
};

const space: Lesson = {
  slug: "space-and-trade-offs",
  title: "Space, and trading one for the other",
  mins: 10,
  kind: "practice",
  summary: "Memory is a cost too. Use a little extra space to buy a lot of speed.",
  blocks: [
    {
      t: "p",
      text: "Time is not the only bill. **Space complexity** counts the extra memory your code needs on top of the input. The classic move in interviews is to spend some space to save a lot of time.",
    },
    { t: "h", text: "The same problem, two prices" },
    {
      t: "code",
      lang: "python",
      code: `def has_duplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False`,
      caption: "One pass, but the set can grow to n items. Time O(n), space O(n).",
    },
    {
      t: "callout",
      tone: "tip",
      title: "Trade-off, in one line",
      text: "Nested loops: O(n²) time, O(1) space. Set: O(n) time, O(n) space. Neither is “right”. The constraints in the problem decide.",
    },
    {
      t: "predict",
      id: "tradeoff",
      q: "Memory is very tight and n is only 50. Which version would you ship?",
      options: [
        "The set version, always",
        "The nested loops, since n is tiny and it uses no extra memory",
        "Neither, it is impossible",
        "Whichever is shorter",
      ],
      answer: 1,
      why: "At n = 50 the quadratic version does about 1,225 comparisons. That is nothing. Saving memory wins here.",
    },
  ],
  quiz: [
    {
      q: "What does space complexity measure?",
      options: ["The size of the input", "Extra memory beyond the input", "Lines of code", "Disk size"],
      answer: 1,
      why: "We count the additional memory your algorithm needs, not the input itself.",
    },
    {
      q: "The set-based duplicate check has what space complexity?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
      answer: 2,
      why: "In the worst case the set stores every element.",
    },
    {
      q: "You are told memory is unlimited and speed matters most. You should usually…",
      options: ["Minimise extra space", "Spend space to reduce time", "Avoid sets", "Use nested loops"],
      answer: 1,
      why: "With memory to spare, an extra structure like a set or map often turns O(n²) into O(n).",
    },
  ],
  practice: { title: "Contains Duplicate", difficulty: "Easy", href: "/practice/problems" },
};

const arrays: Lesson = {
  slug: "arrays-in-memory",
  title: "Arrays: memory in a row",
  mins: 12,
  kind: "watch",
  summary: "Why index lookup is instant and inserting at the front is not.",
  blocks: [
    {
      t: "p",
      text: "An array is the simplest structure there is: **items stored side by side in memory**. That single fact explains everything fast and slow about it.",
    },
    { t: "h", text: "Why index lookup is instant" },
    {
      t: "p",
      text: "Because every item is the same size and they sit in a row, the computer finds item `i` with one sum: **start address + i × item size**. No searching. That is O(1) for any `i`.",
    },
    { t: "viz", kind: "array" },
    {
      t: "predict",
      id: "arr-addr",
      q: "An int array starts at address 2000 and each int takes 4 bytes. Where does index 5 live?",
      options: ["2005", "2020", "2024", "2040"],
      answer: 1,
      why: "2000 + 5 × 4 = 2020.",
    },
    { t: "h", text: "The catch" },
    {
      t: "p",
      text: "Since the items must stay side by side, inserting at the **front** forces every other item to shuffle one place right. Try the button above and watch the counter. That is O(n), and it is the reason linked lists exist.",
    },
    {
      t: "video",
      id: "pmN9ExDf3yQ",
      title: "An Overview of Arrays and Memory",
      by: "CS Dojo",
      mins: 10,
      watch: "Focus on the RAM diagram early on. It is the picture you just played with.",
    },
  ],
  quiz: [
    {
      q: "Why is reading arr[i] O(1)?",
      options: [
        "The computer searches quickly",
        "Address = start + i × size, so no search is needed",
        "Arrays are sorted",
        "It caches every index",
      ],
      answer: 1,
      why: "One multiplication and one addition gets you the address directly.",
    },
    {
      q: "Insert a value at index 0 of an array with n items. Cost?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
      answer: 2,
      why: "All n items have to move one slot to make space.",
    },
    {
      q: "Appending to the end of an array that has spare room is usually…",
      options: ["O(n)", "O(1)", "O(n²)", "Impossible"],
      answer: 1,
      why: "Nothing needs to move, you just write into the next free slot.",
    },
  ],
};

const twoPtr: Lesson = {
  slug: "two-pointers",
  title: "Two pointers",
  mins: 16,
  kind: "practice",
  summary: "Turn an O(n²) pair search into one O(n) sweep by moving two indices toward each other.",
  blocks: [
    {
      t: "p",
      text: "Find two numbers in a **sorted** array that add up to a target. The slow way checks every pair, O(n²). Sorted order lets you do something much smarter.",
    },
    { t: "h", text: "Start at both ends" },
    {
      t: "p",
      text: "Put one pointer on the smallest value and one on the largest. If the sum is **too big**, the right pointer is the problem, so move it left. If it is **too small**, move the left pointer right. Every step discards a value for good.",
    },
    { t: "viz", kind: "twoptr" },
    {
      t: "predict",
      id: "tp-move",
      q: "Array [1, 3, 4, 6, 9], target 8. L points at 1 and R at 9, so the sum is 10. Which pointer moves?",
      options: ["Move L right", "Move R left", "Move both", "Stop, no answer"],
      answer: 1,
      why: "1 + 9 = 10 is bigger than 8. The 9 can never pair with anything bigger than 1, so it is safe to drop. Move R left.",
    },
    { t: "h", text: "In code" },
    {
      t: "code",
      lang: "python",
      code: `def two_sum_sorted(nums, target):
    l, r = 0, len(nums) - 1
    while l < r:
        s = nums[l] + nums[r]
        if s == target:
            return [l, r]
        if s > target:
            r -= 1          # too big: shrink from the right
        else:
            l += 1          # too small: grow from the left
    return []`,
      caption: "Each loop moves a pointer, so at most n steps. Time O(n), space O(1).",
    },
    {
      t: "callout",
      tone: "warn",
      title: "It only works on sorted input",
      text: "The whole argument “this value can be safely dropped” relies on order. If the array isn't sorted, sort it first (O(n log n)) or use a hash set instead.",
    },
    {
      t: "video",
      id: "QzZ7nmouLTI",
      title: "Two Pointers in 7 minutes | LeetCode Pattern",
      by: "AlgoMaster",
      mins: 7,
      watch: "Skip to the second example, the one with the container. You will meet it in the daily question.",
    },
  ],
  quiz: [
    {
      q: "Two pointers on a sorted array: the sum is smaller than the target. What do you do?",
      options: ["Move R left", "Move L right", "Restart", "Return []"],
      answer: 1,
      why: "A larger left value is the only way to raise the sum while keeping the right one.",
    },
    {
      q: "What is the time complexity of the opposite-ends two-pointer sweep?",
      options: ["O(1)", "O(n)", "O(n log n)", "O(n²)"],
      answer: 1,
      why: "Each step moves one pointer inward and they only meet once, so at most n steps.",
    },
    {
      q: "When does this technique NOT work directly?",
      options: ["Array has duplicates", "Array is unsorted", "Array is large", "Target is negative"],
      answer: 1,
      why: "Sorted order is what makes discarding values safe.",
    },
  ],
  practice: { title: "Two Sum II – Input Array Is Sorted", difficulty: "Easy", href: "/practice/problems" },
};

const window_: Lesson = {
  slug: "sliding-window",
  title: "Sliding window",
  mins: 15,
  kind: "practice",
  summary: "Reuse the work from the previous window instead of recomputing it.",
  blocks: [
    {
      t: "p",
      text: "“Find the best sum of any **3 consecutive** numbers.” The slow way re-adds three numbers for every start position. The window way notices that neighbouring windows share almost everything.",
    },
    { t: "h", text: "Add one, drop one" },
    {
      t: "p",
      text: "Sliding the window one step right means **adding the new right value and removing the old left value**. That is two operations per step instead of k.",
    },
    { t: "viz", kind: "window" },
    {
      t: "predict",
      id: "sw-cost",
      q: "Array of n items, window size k. Brute force re-adds k numbers per window. What does the sliding window cost?",
      options: ["O(k)", "O(n)", "O(n·k)", "O(n²)"],
      answer: 1,
      why: "After the first window, each slide is O(1), and there are about n slides.",
    },
    {
      t: "code",
      lang: "python",
      code: `def best_window(nums, k):
    cur = sum(nums[:k])
    best = cur
    for i in range(k, len(nums)):
        cur += nums[i] - nums[i - k]   # add right, drop left
        best = max(best, cur)
    return best`,
      caption: "Build the first window once, then slide. O(n) time, O(1) space.",
    },
    {
      t: "callout",
      tone: "sen",
      title: "Spot it in the wild",
      text: "Words like “subarray”, “substring”, “consecutive” or “longest/shortest that…” usually hint at a window.",
    },
  ],
  quiz: [
    {
      q: "In a fixed-size window slide, what two things do you update?",
      options: [
        "Add the new right value, remove the old left value",
        "Sort the window",
        "Recompute the sum from scratch",
        "Double the window",
      ],
      answer: 0,
      why: "That is the whole trick: reuse the previous window's total.",
    },
    {
      q: "Which problem hints at a sliding window?",
      options: [
        "Find two numbers adding to a target in a sorted array",
        "Longest substring without repeating characters",
        "Count total elements",
        "Reverse an array",
      ],
      answer: 1,
      why: "“Substring” plus a condition on a contiguous range is the classic window signal.",
    },
    {
      q: "Time complexity of the fixed-window maximum-sum code above?",
      options: ["O(k)", "O(n·k)", "O(n)", "O(n²)"],
      answer: 2,
      why: "One pass over the array with O(1) work per step.",
    },
  ],
  practice: { title: "Maximum Average Subarray I", difficulty: "Easy", href: "/practice/problems" },
};

export const MODULES: Module[] = [
  {
    n: 1,
    title: "Thinking in complexity",
    blurb: "Learn to judge code before you run it.",
    week: 1,
    opens: "Opened 2 Nov",
    open: true,
    lessons: [bigO, counting, space],
  },
  {
    n: 2,
    title: "Arrays & two pointers",
    blurb: "The first two patterns that show up in nearly every coding round.",
    week: 2,
    opens: "Opened 9 Nov",
    open: true,
    lessons: [arrays, twoPtr, window_],
  },
  {
    n: 3,
    title: "Hashing & sets",
    blurb: "Trade a little memory for constant-time lookups.",
    week: 3,
    opens: "Opens Mon 16 Nov",
    open: false,
    lessons: [],
    upcoming: { count: 7, topics: ["Hash maps", "Frequency counting", "Two Sum, the hash way", "Grouping & anagrams"] },
  },
  {
    n: 4,
    title: "Stacks, queues & recursion",
    blurb: "Thinking in layers, and in calls that call themselves.",
    week: 4,
    opens: "Opens Mon 23 Nov",
    open: false,
    lessons: [],
    upcoming: { count: 8, topics: ["Stacks", "Monotonic stack", "Queues", "Recursion & the call stack"] },
  },
  {
    n: 5,
    title: "Trees & graphs",
    blurb: "Hierarchies, networks and how to walk them.",
    week: 5,
    opens: "Opens Mon 30 Nov",
    open: false,
    lessons: [],
    upcoming: { count: 9, topics: ["Binary trees", "BFS & DFS", "Binary search trees", "Graph basics"] },
  },
  {
    n: 6,
    title: "Dynamic programming & mock rounds",
    blurb: "Break big problems into remembered small ones, then put it all under timed pressure.",
    week: 6,
    opens: "Opens Mon 7 Dec",
    open: false,
    lessons: [],
    upcoming: { count: 8, topics: ["Memoisation", "1D DP", "Knapsack pattern", "Timed mock rounds"] },
  },
];

export const ALL_LESSONS = MODULES.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m })));
export const TOTAL_LESSONS = MODULES.reduce((s, m) => s + (m.lessons.length || m.upcoming?.count || 0), 0);
export const AUTHORED_LESSONS = ALL_LESSONS.length;

export function findLesson(slug: string) {
  const i = ALL_LESSONS.findIndex((l) => l.slug === slug);
  if (i < 0) return null;
  return { lesson: ALL_LESSONS[i], module: ALL_LESSONS[i].module, index: i, prev: ALL_LESSONS[i - 1] ?? null, next: ALL_LESSONS[i + 1] ?? null };
}

/** Every lesson opens as a Sen-led session. */
export const lessonHref = (slug: string) => `/learn/session/${slug}`;

export function nextLessonSlug(done: string[], startAt?: string) {
  const list = ALL_LESSONS.filter((l) => l.module.open);
  const startIdx = startAt ? Math.max(0, list.findIndex((l) => l.slug === startAt)) : 0;
  return (list.slice(startIdx).find((l) => !done.includes(l.slug)) ?? list.find((l) => !done.includes(l.slug)))?.slug ?? null;
}

export const FRIENDS = [
  { id: "aarav", name: "Aarav Mehta", initials: "AM", online: true, skill: 0.78 },
  { id: "meera", name: "Meera Nair", initials: "MN", online: true, skill: 0.88 },
  { id: "kabir", name: "Kabir Singh", initials: "KS", online: true, skill: 0.62 },
  { id: "isha", name: "Isha Rao", initials: "IR", online: false, skill: 0.7 },
];

export const COHORT = [
  { name: "Meera Nair", initials: "MN", xp: 1620 },
  { name: "Aarav Mehta", initials: "AM", xp: 1415 },
  { name: "Isha Rao", initials: "IR", xp: 1330 },
];
