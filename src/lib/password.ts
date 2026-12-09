export const PASSWORD_RULES = [
  { id: "len", label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { id: "case", label: "Upper and lower case letters", test: (p: string) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { id: "num", label: "A number", test: (p: string) => /\d/.test(p) },
] as const;

export function passwordScore(p: string) {
  return PASSWORD_RULES.filter((r) => r.test(p)).length;
}

export function passwordError(p: string): string | undefined {
  if (!p) return "Create a password.";
  if (passwordScore(p) < PASSWORD_RULES.length) return "Your password doesn't meet all the requirements yet.";
}
