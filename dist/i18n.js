import {messages} from './messages.js';

export const supportedLanguages = ['en', 'pt-BR', 'zh-CN'];
const languageKey = 'gradient-workshop-language';
const normalize = value => ({pt:'pt-BR',zh:'zh-CN'}[value] || value);
let language = 'en';
try {
  const saved = normalize(globalThis.localStorage?.getItem(languageKey));
  if (supportedLanguages.includes(saved)) language = saved;
} catch { /* Storage is optional. */ }
export const getLanguage = () => language;
export const missingTranslations = new Set();
const listeners = new Set();
export const onLanguageChange = listener => { listeners.add(listener); return () => listeners.delete(listener); };
const canonical = text => text.trim().replace(/\s+/g, ' ');
const catalog = new Map(messages.map(row => [canonical(row[0]), row]));
const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const patterns = messages.filter(row => /\{\d+\}/.test(row[0])).map(row => {
  const indices = [];
  const pattern = canonical(row[0]).split(/(\{\d+\})/).map(part => {
    if (/^\{\d+\}$/.test(part)) { indices.push(+part.slice(1,-1)); return '(.+?)'; }
    return escapeRegex(part);
  }).join('');
  return {row, indices, regex: new RegExp('^' + pattern + '$', 'u')};
});
const select = (row, locale) => locale === 'en' ? row[1] : locale === 'pt-BR' ? row[2] : (row[3] ?? row[0]);

/** Translate source messages with dynamic placeholders; preserve all mathematical values. */
export function translate(source, locale = language, depth = 0) {
  if (typeof source !== 'string' || !source.trim()) return source;
  locale = normalize(locale);
  const key = canonical(source), row = catalog.get(key);
  let result;
  if (row) result = select(row, locale);
  else if (depth < 8) {
    for (const entry of patterns) {
      const match = key.match(entry.regex);
      if (!match) continue;
      const values = new Map(entry.indices.map((index,i) => [index, translate(match[i+1], locale, depth+1)]));
      result = select(entry.row, locale).replace(/\{(\d+)\}/g, (_,index) => values.get(+index));
      break;
    }
  }
  if (result === undefined) {
    if (locale !== 'zh-CN' && /\p{Script=Han}/u.test(key)) missingTranslations.add(key);
    return source;
  }
  return (source.match(/^\s*/)?.[0] || '') + result + (source.match(/\s*$/)?.[0] || '');
}

// Remember the source of each rendered text/attribute. Language changes update
// text only, preserving controls, event handlers, hints, values and task state.
const textSources = new WeakMap();
const attributeSources = new WeakMap();
const attributes = ['aria-label', 'title', 'placeholder', 'alt', 'content'];
const excluded = element => element?.closest?.('script, style, [data-no-i18n]');
function translateText(node) {
  if (excluded(node.parentElement)) return;
  const current = node.nodeValue, previous = textSources.get(node);
  const source = previous && current === previous.last ? previous.source : current;
  const last = translate(source);
  textSources.set(node, {source, last});
  if (current !== last) node.nodeValue = last;
}
function translateAttributes(element) {
  if (excluded(element)) return;
  const remembered = attributeSources.get(element) || new Map();
  for (const name of attributes) {
    if (!element.hasAttribute(name)) continue;
    const current = element.getAttribute(name), previous = remembered.get(name);
    const source = previous && current === previous.last ? previous.source : current;
    const last = translate(source);
    remembered.set(name, {source, last});
    if (current !== last) element.setAttribute(name, last);
  }
  attributeSources.set(element, remembered);
}
export function translateTree(root) {
  if (!root) return;
  if (root.nodeType === 3) { translateText(root); return; }
  if (root.nodeType === 1) translateAttributes(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === 3) translateText(node); else translateAttributes(node);
  }
}
export function setLanguage(value) {
  const next = normalize(value);
  if (!supportedLanguages.includes(next)) return false;
  language = next;
  try { globalThis.localStorage?.setItem(languageKey, language); } catch {}
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language;
    const selector = document.querySelector('#language');
    if (selector) selector.value = language;
    translateTree(document.documentElement);
  }
  listeners.forEach(listener => listener(language));
  return true;
}
export function initLocalization() {
  const selector = document.querySelector('#language');
  selector.value = language;
  selector.addEventListener('change', event => setLanguage(event.target.value));
  setLanguage(language);
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'childList') record.addedNodes.forEach(translateTree);
      else if (record.type === 'characterData') translateText(record.target);
      else translateAttributes(record.target);
    }
  });
  observer.observe(document.documentElement, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:attributes});
}
