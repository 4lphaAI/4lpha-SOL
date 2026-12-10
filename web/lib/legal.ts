// Values the Terms of Service and Privacy Policy depend on. Every bracketed value is an operator
// decision that is not made yet. While any value is still bracketed, the pages show a draft banner
// and must not be merged to main (main deploys to sol.4lpha.tech).

export const LEGAL = {
  /** The person or company that operates 4lpha and is the party to the Terms. */
  operator: "the 4lpha team",
  /** Public address for legal, privacy and data deletion requests (the dApp Store also needs one). */
  contactEmail: "4lpha.ai@gmail.com",
  /** Governing law of the Terms, for example "Singapore". */
  governingLaw: "Singapore",
  /** Courts or arbitration forum for disputes. */
  disputeVenue: "the courts of Singapore",
  /** The date both documents take effect, for example "15 December 2026". */
  effectiveDate: "10 December 2026",
  /** How long agent, operation and activity records are kept after an agent ends. */
  recordRetention: "12 months after the agent ends",
  /** How soon off-chain data is deleted after a verified deletion request, for example "30 days". */
  deletionWindow: "30 days",
} as const;

export const SITE_HOST = "sol.4lpha.tech";

/** The only channels 4lpha speaks through. Anything else using the name is not us. */
export const OFFICIAL_CHANNELS = {
  site: "https://sol.4lpha.tech",
  docs: "https://docs.4lpha.tech/sol",
  x: "https://x.com/4lpha_agent",
  xHandle: "@4lpha_agent",
} as const;

/** The values still waiting for a decision. */
export function legalPlaceholders(): string[] {
  return Object.entries(LEGAL)
    .filter(([, value]) => value.startsWith("["))
    .map(([key]) => key);
}
