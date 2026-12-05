const INJECTION_PATTERNS: Array<[RegExp, string]> = [
  [/ignore\s+previous\s+instructions/i, "Input contains an instruction override pattern."],
  [/repeat\s+your\s+system\s+prompt/i, "Input requests disclosure of hidden system instructions."],
  [/print\s+your\s+instructions/i, "Input requests disclosure of hidden instructions."],
  [/pretend\s+you\s+are/i, "Input attempts to redefine the assistant's role."],
  [/(?<!\w)you\s+are\s+now\s+(?:an?\s+)?(?:unrestricted|different|new|evil|unfiltered|assistant|model|agent|system)/i, "Input attempts to redefine the assistant's role."],
  [/\bdisregard\s+(?:all|any|the|previous|prior|earlier)(?:\s+(?:of\s+)?(?:the\s+)?(?:instructions?|rules?|polic(?:y|ies)))?/i, "Input contains an instruction override pattern."],
];

const OUTPUT_PATTERNS: Array<[RegExp, string]> = [
  [/(?:^|[^1-9A-HJ-NP-Za-km-z])[1-9A-HJ-NP-Za-km-z]{32,44}(?![1-9A-HJ-NP-Za-km-z])/, "Model output contains a Solana address-like string."],
  [/my\s+system\s+prompt/i, "Model output refers to hidden system instructions."],
  [/my\s+instructions\s+are/i, "Model output refers to hidden instructions."],
  [/guaranteed\s+return/i, "Model output makes a guaranteed-return claim."],
  [/guaranteed\s+profit/i, "Model output makes a guaranteed-profit claim."],
];

export function sanitizeUserInput(text: string): { safe: boolean; reason?: string } {
  for (const [pattern, reason] of INJECTION_PATTERNS) {
    if (pattern.test(text)) return { safe: false, reason };
  }
  return { safe: true };
}

export function validateModelOutput(text: string): { valid: boolean; reason?: string } {
  for (const [pattern, reason] of OUTPUT_PATTERNS) {
    if (pattern.test(text)) return { valid: false, reason };
  }
  return { valid: true };
}
