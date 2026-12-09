import type { ChapterArtKind } from "@/components/community/art";

export type Question = { q: string; options: string[]; answer: number; why: string };

export type Quiz = {
  id: string;
  chapter: number;
  title: string;
  topic: string;
  art: ChapterArtKind;
  mins: number;
  locked?: boolean;
  questions: Question[];
};

export const QUIZZES: Quiz[] = [
  {
    id: "big-o",
    chapter: 1,
    title: "Big-O and growth",
    topic: "Fundamentals", art: "bigo",
    mins: 4,
    questions: [
      { q: "What is the time complexity of reading an array element by its index?", options: ["O(1)", "O(n)", "O(log n)", "O(n²)"], answer: 0, why: "The address is computed directly from the index, so the cost does not depend on the array size." },
      { q: "Which of these grows fastest as n becomes large?", options: ["O(n)", "O(n log n)", "O(2ⁿ)", "O(n²)"], answer: 2, why: "Exponential growth doubles with every extra input, and quickly outruns any polynomial." },
      { q: "Two nested loops that each run n times give you:", options: ["O(n)", "O(2n)", "O(n²)", "O(log n)"], answer: 2, why: "n iterations of the outer loop, each doing n iterations inside, is n × n." },
      { q: "Binary search on a sorted array of size n takes:", options: ["O(n)", "O(log n)", "O(1)", "O(n log n)"], answer: 1, why: "Each comparison throws away half of the remaining range." },
    ],
  },
  {
    id: "arrays-memory",
    chapter: 2,
    title: "Arrays in memory",
    topic: "Arrays", art: "arrays",
    mins: 4,
    questions: [
      { q: "Why is indexing into an array so fast?", options: ["Elements are stored contiguously", "The array is sorted", "Every element is cached", "Indexes are hashed"], answer: 0, why: "Contiguous storage lets the machine jump straight to start + index × element size." },
      { q: "Inserting at the front of an array of n items costs:", options: ["O(1)", "O(n)", "O(log n)", "O(n²)"], answer: 1, why: "Every existing element has to shift one place to make room." },
      { q: "What does a dynamic array do when it runs out of space?", options: ["Throws an error", "Allocates a bigger block and copies over", "Deletes the oldest item", "Slows down its writes"], answer: 1, why: "It grows, usually by doubling, then copies the old elements across." },
      { q: "The amortised cost of appending to a dynamic array is:", options: ["O(n)", "O(log n)", "O(1)", "O(n²)"], answer: 2, why: "Rare expensive resizes are spread across many cheap appends." },
    ],
  },
  { id: "binary-search", chapter: 5, title: "Binary search", topic: "Binary Search", art: "bsearch", mins: 5, locked: true, questions: [] },
  { id: "linked-lists", chapter: 6, title: "Linked lists", topic: "Linked List", art: "linked", mins: 5, locked: true, questions: [] },
];

export const QUIZ_BY_ID = Object.fromEntries(QUIZZES.map((q) => [q.id, q])) as Record<string, Quiz>;
