// For the operator: takes an entry off the Community list, puts it back, or replaces a nickname by "Trader 4821"
// (docs/specs/strategy-builder.md section 9.2). Without --yes it only says what it would do.
//   npm run lab:moderate -- hide e_... [--yes]
//   npm run lab:moderate -- show e_... [--yes]
//   npm run lab:moderate -- rename u_... [--yes]
// Needs LAB_DATABASE_URL. An entry's id is in the address of its page, a person's id in that of their profile.
import { createPostgresLabStore } from '../src/lab/store-postgres.ts';

const [what, id, ...flags] = process.argv.slice(2), sure = flags.includes('--yes'), url = process.env.LAB_DATABASE_URL?.trim();
if (!url || !id || !/^[eu]_[0-9a-f-]{36}$/.test(id) || !['hide', 'show', 'rename'].includes(what ?? '') || (what === 'rename') !== id.startsWith('u_')) { console.error('usage: npm run lab:moderate -- hide|show e_... | rename u_... [--yes], with LAB_DATABASE_URL set'); process.exit(1); }
const store = await createPostgresLabStore(url);
try {
  if (what === 'rename') {
    const person = await store.profileOf(id);
    if (!person) throw new Error('no such profile');
    console.log(sure ? `"${person.nickname}" is now "${await store.resetNickname(id)}".` : `Would replace the nickname "${person.nickname}". Add --yes to do it.`);
  } else {
    const entry = await store.entry(id);
    if (!entry) throw new Error('no such entry');
    if (sure) await store.hide(id, what === 'hide');
    console.log(`${sure ? 'Done' : 'Would'}: ${what} "${entry.name}" by ${entry.person?.nickname ?? 'a deleted profile'} (${entry.hidden ? 'hidden' : 'visible'} until now).${sure ? '' : ' Add --yes to do it.'}`);
  }
} finally { await store.close(); }
