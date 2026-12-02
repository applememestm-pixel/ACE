export { acePresets } from './ace-presets.js';
export { aceOptions, resolveAce } from './tokens.js';
export { importAcePackage, exportAcePackage, acePackageLimit } from './ace-package.js';
export { defaultColors, paintAceColors } from './ace-palette.js';
export { paintAceLayout } from './ace-layout.js';
export { paintAceType, encodeRoleFonts } from './ace-type.js';
import { importAcePackage } from './ace-package.js';

/** The adapter loads/stores one record containing the current and previous Blob. */
export async function createAce({ read, write, apply }) {
  let saved = await read() ?? {};
  let draft;
  let queue = Promise.resolve();
  function run(action) {
    const next = queue.then(action);
    queue = next.catch(() => {});
    return next;
  }
  async function paint(blob) {
    const theme = blob ? await importAcePackage(blob) : null;
    await apply(theme);
    return theme;
  }
  await paint(saved.current);
  return {
    stage: blob => run(async () => {
      const theme = await paint(blob);
      draft = blob;
      return theme;
    }),
    cancel: () => run(async () => {
      const theme = await paint(saved.current);
      draft = undefined;
      return theme;
    }),
    commit: () => run(async () => {
      if (!draft) return;
      const next = { current: draft, previous: saved.current };
      await write(next);
      saved = next;
      draft = undefined;
    }),
    rollback: () => run(async () => {
      const next = { current: saved.previous, previous: saved.current };
      const before = draft ?? saved.current;
      await paint(next.current);
      try { await write(next); }
      catch (error) { await paint(before); throw error; }
      saved = next;
      draft = undefined;
    }),
  };
}
