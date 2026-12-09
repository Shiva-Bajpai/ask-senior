import type { Block, Lesson, Question } from "@/lib/learn/dsa";

// A lesson becomes a conversation: the authored blocks are re-sequenced into "beats" Sen delivers one at a time.

export type Beat =
  | { k: "text"; text: string; /** A video that belongs to this passage: it plays right under it instead of as a step of its own. */ video?: Extract<Block, { t: "video" }> }
  | { k: "viz"; kind: "bigo" | "array" | "twoptr" | "window"; lead: string }
  | { k: "predict"; block: Extract<Block, { t: "predict" }>; lead: string }
  | { k: "code"; lang: string; code: string; caption?: string; lead: string }
  | { k: "video"; block: Extract<Block, { t: "video" }>; lead: string }
  | { k: "slot"; lead: string }
  | { k: "quiz"; questions: Question[] };

const VIZ_LEAD: Record<string, string> = {
  bigo: "Don't take my word for it. Drag this and watch the two curves pull apart.",
  array: "Here's the idea you can poke at. Try a few operations and watch what each one costs.",
  twoptr: "Step through it yourself. Watch which pointer moves, and why.",
  window: "Slide it. Notice how little changes from one window to the next.",
};

export function beatsFor(lesson: Lesson): Beat[] {
  const out: Beat[] = [];
  let buf: string[] = [];
  // A heading with nothing under it ("In code", right before a code block) is not a step. It rides along as the title of the next one.
  let carry = "";
  const headingOnly = (items: string[]) => items.length > 0 && items.every((t) => /^\*\*[^*\n]+\*\*$/.test(t));
  const flush = () => {
    if (buf.length) {
      if (headingOnly(buf)) carry = buf.join("\n\n");
      else out.push({ k: "text", text: buf.join("\n\n") });
    }
    buf = [];
  };
  const lead = (text: string) => {
    const t = carry ? `${carry}\n\n${text}` : text;
    carry = "";
    return t;
  };
  for (const b of lesson.blocks) {
    if (b.t === "h") buf.push(`**${b.text}**`);
    else if (b.t === "p") buf.push(b.text);
    else if (b.t === "callout") buf.push(`${b.tone === "warn" ? "Watch out" : b.tone === "tip" ? "Tip" : "Between us"}: **${b.title}.** ${b.text}`);
    else {
      flush();
      if (b.t === "viz") out.push({ k: "viz", kind: b.kind, lead: lead(VIZ_LEAD[b.kind]) });
      if (b.t === "predict") out.push({ k: "predict", block: b, lead: lead("Before I tell you, make a call. Guessing wrong here is useful.") });
      if (b.t === "code") out.push({ k: "code", lang: b.lang, code: b.code, caption: b.caption, lead: lead("Here it is as code. Tap any line and I'll walk you through it.") });
      if (b.t === "video") {
        const prev = out[out.length - 1];
        // A video right after a passage belongs to it ("Watch out…" then the video that explains it): show them together.
        if (prev && prev.k === "text" && !prev.video && !carry) prev.video = b;
        else out.push({ k: "video", block: b, lead: lead("Optional: a short video if you want a second voice on this.") });
      }
    }
  }
  flush();
  // A lesson that shipped without a video still gets the place for one.
  if (!lesson.blocks.some((x) => x.t === "video")) out.push({ k: "slot", lead: "No video came with this one yet, but there's room for it. Paste a YouTube link and it plays right here in the lesson." });
  out.push({ k: "quiz", questions: lesson.quiz });
  return out;
}

export const CALIBRATION: Record<string, { q: string; options: { id: "new" | "some" | "know"; label: string }[] }> = {
  default: {
    q: "Before we start, one quick calibration so I pitch this right. How would you describe where you are with it?",
    options: [
      { id: "new", label: "Never really met it" },
      { id: "some", label: "I've seen it, it's fuzzy" },
      { id: "know", label: "I could explain it to someone" },
    ],
  },
};

export function explainLine(line: string, n: number): string {
  const t = line.trim();
  if (!t) return "That's a blank line, just breathing room for the reader.";
  const code = t.split("#")[0].trim();
  let msg: string;
  if (/^def /.test(code)) msg = "This is the function's signature: its name and what it takes in. Everything below it only runs when something calls it.";
  else if (/^while /.test(code)) msg = "The loop condition. Ask yourself two things: what makes it stop, and does every pass move closer to that?";
  else if (/^for /.test(code)) msg = "A loop that visits things one by one. Count how many times it runs, that's where the cost comes from.";
  else if (/^if |^elif /.test(code)) msg = "A decision. Each branch should throw something away or move us forward, otherwise we'd loop forever.";
  else if (/^else/.test(code)) msg = "The 'otherwise' branch. If the first condition didn't fire, this is the move that does.";
  else if (/^return/.test(code)) msg = "The exit. Notice what we hand back, and what the caller does when there's no answer.";
  else if (/[-+]=/.test(code)) msg = "An update: one value shifts by one step. This single line is what changes between iterations.";
  else if (/=/.test(code)) msg = "This sets up a value we'll keep reading. Find where it's used next.";
  else msg = "Part of the setup. Track what each name holds as you read down.";
  const comment = t.includes("#") ? ` The comment says it plainly: “${t.split("#").slice(1).join("#").trim()}”.` : "";
  return `Line ${n}, \`${code}\`.\n\n${msg}${comment}`;
}

export const CONFIRM = ["Exactly.", "Right.", "Yes, and notice why.", "Clean."];
export const HINTS = [
  "Close. Trace it by hand on the example, one step at a time, and say out loud what each pointer or value is.",
  "Not that one. Re-read the setup: what is the one fact the rest of the answer depends on?",
];
