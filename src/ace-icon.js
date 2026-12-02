export const iconLimit = 8192;
export const navigationIconPath = 'icons/navigation.svg';
export const actionIconPath = 'icons/actions.svg';
const decoder = new TextDecoder('utf-8', { fatal: true });
const header = /^\s*<svg\s+(?:xmlns="http:\/\/www\.w3\.org\/2000\/svg"\s+)?viewBox="0 0 ([1-9][0-9]{0,2}) ([1-9][0-9]{0,2})">\s*([\s\S]+?)\s*<\/svg>\s*$/;
const path = /\s*<path\s+d="([Mm][0-9MmLlHhVvCcSsQqTtAaZzEe+.,\s-]+)"\s*\/\s*>\s*/gy;

export function parseAceIcon(bytes) {
  const invalid = () => new Error('Иконка должна быть SVG с viewBox и простыми элементами path.');
  if (!(bytes instanceof Uint8Array) || bytes.length < 1 || bytes.length > iconLimit) throw invalid();
  let source;
  try { source = decoder.decode(bytes); } catch { throw invalid(); }
  const match = header.exec(source);
  if (!match) throw invalid();
  const [, width, height, markup] = match;
  const paths = [];
  let end = 0;
  path.lastIndex = 0;
  for (let part; (part = path.exec(markup));) {
    const coordinates = part[1].match(/[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/g) ?? [];
    if (!coordinates.length || coordinates.length > 256 ||
        coordinates.some(value => Math.abs(Number(value)) > 4096)) throw invalid();
    paths.push(part[1]);
    end = path.lastIndex;
    if (paths.length > 8) throw invalid();
  }
  if (!paths.length || end !== markup.length) throw invalid();
  return { viewBox: '0 0 ' + width + ' ' + height, paths };
}

export function readAceIcon(encoded) {
  if (typeof encoded !== 'string' || encoded.length > Math.ceil(iconLimit / 3) * 4) return null;
  try {
    const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
    parseAceIcon(bytes);
    return bytes;
  } catch { return null; }
}

export function encodeAceIcon(bytes) {
  if (!bytes) return null;
  parseAceIcon(bytes);
  let data = '';
  for (const byte of bytes) data += String.fromCharCode(byte);
  return btoa(data);
}

export function renderAceIcon(bytes) {
  if (!bytes) return '';
  const { viewBox, paths } = parseAceIcon(bytes);
  return '<svg class="ace-nav-icon" aria-hidden="true" focusable="false" width="20" height="20" viewBox="' + viewBox +
    '">' + paths.map(d => '<path d="' + d + '"/>').join('') + '</svg>';
}


