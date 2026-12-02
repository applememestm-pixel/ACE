import { acePresets, createAce, exportAcePackage, paintAceColors, paintAceLayout, paintAceType, encodeRoleFonts } from '../src/index.js';

const root = document.documentElement;
const byId = id => document.getElementById(id);
const key = 'ace.demo.v1';
let active;
let imageUrl;
let face;
function decode(value) {
  return typeof value === 'string' ? new Blob([Uint8Array.from(atob(value), char => char.charCodeAt(0))]) : undefined;
}
async function encode(blob) {
  if (!blob) return undefined;
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  for (let i=0;i<bytes.length;i+=8192) binary += String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(binary);
}
const ace = await createAce({
  read() {
    try {
      const record = JSON.parse(localStorage.getItem(key) || '{}');
      return {current:decode(record.current),previous:decode(record.previous)};
    } catch { return {}; }
  },
  async write({current,previous}) {
    localStorage.setItem(key,JSON.stringify({current:await encode(current),previous:await encode(previous)}));
  },
  async apply(theme) {
    const nextFace = theme?.font ? await new FontFace('ACE Demo',theme.font).load() : null;
    if(face) document.fonts.delete(face);
    face=nextFace;
    if(face) document.fonts.add(face);
    root.style.fontFamily=face?'"ACE Demo", system-ui':'';
    active=theme;
    const id=theme?.tokens.palette;
    const mode=acePresets.find(item=>item.id===id)?.mode ?? 'dark';
    root.dataset.theme=mode;
    root.style.colorScheme=mode;
    root.dir=theme?.tokens.direction==='rtl'?'rtl':'ltr';
    paintAceColors(root,mode,theme?.colors??{},id);
    paintAceLayout(root,theme?.layout??{});
    paintAceType(root,theme?.typography??{},encodeRoleFonts(theme?.roleFonts),face?'"ACE Demo"':null);
    if(imageUrl) URL.revokeObjectURL(imageUrl);
    const background=theme?.wallpapers?.[mode]??theme?.background;
    imageUrl=background?URL.createObjectURL(new Blob([background],{type:'image/png'})):null;
    document.querySelector('.sample').style.backgroundImage=imageUrl?'url("'+imageUrl+'")':'';
    for(const card of byId('cards').children) card.setAttribute('aria-pressed',String(card.value===id));
    byId('theme').textContent=theme?.name??'Утро у моря';
  },
});
function attempt(handler) {
  return async event => {
    try { await handler(event); }
    catch (error) { byId('status').textContent=error.message; }
  };
}
for(const preset of acePresets) {
  const button=document.createElement('button');
  button.type='button';
  button.value=preset.id;
  button.setAttribute('aria-pressed',String(active?.tokens.palette===preset.id));
  const chip=document.createElement('span');
  chip.className='chip';
  chip.style.background=preset.shell;
  const accent=document.createElement('i');
  accent.style.background=preset.accent;
  chip.append(accent);
  button.append(chip,preset.name);
  button.onclick=attempt(async()=>{
    await ace.stage(exportAcePackage(preset.name,{palette:preset.id}));
    byId('status').textContent='Предпросмотр темы '+preset.name;
  });
  byId('cards').append(button);
}
byId('file').onchange=attempt(async event=>{
  const file=event.target.files[0];
  if(file) await ace.stage(file);
  event.target.value='';
  byId('status').textContent='Предпросмотр файла';
});
byId('save').onclick=attempt(async()=>{await ace.commit();byId('status').textContent='Тема сохранена';});
byId('cancel').onclick=attempt(async()=>{await ace.cancel();byId('status').textContent='Изменения отменены';});
byId('rollback').onclick=attempt(async()=>{await ace.rollback();byId('status').textContent='Предыдущая тема восстановлена';});
byId('export').onclick=attempt(()=>{
  if(!active)return;
  const {name,tokens,font,colors,background,icon,layout,...resources}=active;
  const url=URL.createObjectURL(exportAcePackage(name,tokens,background,font,icon,colors,layout,resources));
  const a=document.createElement('a');
  a.href=url;
  a.download='ACE.aqtheme';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
