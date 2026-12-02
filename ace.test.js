import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acePresets, createAce, exportAcePackage, importAcePackage } from './src/index.js';

test('all built-in themes can be exported and imported', async () => {
  for (const {id,name} of acePresets) {
    assert.equal((await importAcePackage(exportAcePackage(name,{palette:id}))).tokens.palette,id);
  }
});
test('staging is isolated from persistence and rollback restores the previous theme', async () => {
  let stored, shown;
  const ace = await createAce({read:()=>stored,write:next=>{stored=next;},apply:theme=>{shown=theme;}});
  await ace.stage(exportAcePackage('Nord',{palette:'nord'}));
  assert.equal(stored,undefined);
  await ace.commit();
  await ace.stage(exportAcePackage('Dracula',{palette:'dracula'}));
  await ace.cancel();
  assert.equal(shown.name,'Nord');
  await ace.stage(exportAcePackage('Dracula',{palette:'dracula'}));
  await ace.commit();
  await ace.rollback();
  assert.equal(shown.name,'Nord');
  await assert.rejects(ace.stage(new Blob(['bad'])));
  assert.equal(shown.name,'Nord');
});
