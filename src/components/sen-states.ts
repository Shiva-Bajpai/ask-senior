export type SenState = "idle" | "thinking" | "searching" | "working" | "listening" | "speaking" | "sleeping" | "celebrating" | "confused";
export const SEN_STATES: { id: SenState; label: string; hint: string }[] = [
  { id: "idle", label: "Idle", hint: "Waiting, looks around, blinks" },
  { id: "listening", label: "Listening", hint: "You are typing or talking" },
  { id: "thinking", label: "Thinking", hint: "Working out an answer" },
  { id: "searching", label: "Searching", hint: "Looking through your notes and the course" },
  { id: "working", label: "Working", hint: "Building your plan or checking code" },
  { id: "speaking", label: "Speaking", hint: "Explaining, streaming a reply" },
  { id: "celebrating", label: "Celebrating", hint: "You nailed it, streak, milestone" },
  { id: "confused", label: "Confused", hint: "Did not get that, asks again" },
  { id: "sleeping", label: "Sleeping", hint: "Quiet hours, nothing to do" },
];
