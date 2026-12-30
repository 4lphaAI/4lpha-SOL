// Words that a user types into public view (docs/specs/strategy-builder.md section 9.2): the name of a published strategy
// and a nickname. Latin letters, digits and spaces, so there is no link in them and no letter that only looks like another.

/** Letters that do not come apart into a plain one and an accent. */
const PLAIN: Readonly<Record<string, string>> = { đ: 'd', ð: 'd', ı: 'i', ł: 'l', ø: 'o', æ: 'ae', œ: 'oe', ß: 'ss', þ: 'th' };
const bare = (text: string): string => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[đðıłøæœßþ]/g, (x) => PLAIN[x]!);
/** Without accents, spaces and look-alikes: two names that read the same are the same. */
export const foldName = (text: string): string => bare(text).replace(/[^a-z0-9]/g, '').replace(/[1i]/g, 'l').replace(/0/g, 'o');
const RESERVED = ['4lpha', 'sigma', 'official', 'admin'].map(foldName);

export type NameProblem = 'characters' | 'reserved';
/** The name as it is shown, or why it cannot be. */
export function publicName(input: unknown): { readonly ok: true; readonly name: string } | { readonly ok: false; readonly why: NameProblem } {
  if (typeof input !== 'string' || input.length > 200) return { ok: false, why: 'characters' };
  const name = input.normalize('NFC').trim().replace(/ {2,}/g, ' ');
  // An accent belongs to its letter: composed letters are one character, and no loose mark is left over. Other letters that
  // only look Latin (small capitals, phonetic signs) are refused, not guessed at.
  if (!/^[\p{Script=Latin}0-9 ]{3,40}$/u.test(name) || !/\p{Script=Latin}/u.test(name) || /[^a-z0-9 ]/.test(bare(name))) return { ok: false, why: 'characters' };
  const folded = foldName(name);
  return folded.length < 3 ? { ok: false, why: 'characters' } : RESERVED.some((word) => folded.includes(word)) ? { ok: false, why: 'reserved' } : { ok: true, name };
}
export const NAME_PROBLEMS: Readonly<Record<NameProblem, string>> = {
  characters: 'Use 3 to 40 letters, digits and spaces.', reserved: 'Names with 4lpha, Sigma, official or admin are reserved.',
};
/** What a strategy could be called in public: its own name without the signs that are not allowed there. */
export const suggestName = (name: string): string => { const x = publicName(name.replace(/[^\p{Script=Latin}0-9 ]+/gu, ' ').slice(0, 40)); return x.ok ? x.name : ''; };
