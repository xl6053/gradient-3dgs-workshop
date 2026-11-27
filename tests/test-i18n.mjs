import assert from 'node:assert/strict';
import {messages} from '../dist/messages.js';
import {translate, getLanguage, setLanguage} from '../dist/i18n.js';
assert.equal(getLanguage(), 'en');
assert.equal(new Set(messages.map(row=>row[0])).size,messages.length,'Duplicate source messages');
for (const [source,en,pt] of messages) {
 assert.ok(en && pt, 'Missing locale: '+source);
 assert.ok(!/\p{Script=Han}/u.test(en+pt),'Untranslated entry: '+source);
 const slots=s=>[...s.matchAll(/\{\d+\}/g)].map(m=>m[0]).sort();
 assert.deepEqual(slots(source),slots(en),'English interpolation mismatch: '+source);
 assert.deepEqual(slots(source),slots(pt),'Portuguese interpolation mismatch: '+source);
}
assert.equal(translate('已查看 3 / 5 · 已调整 2 / 5','en'),'Viewed 3 / 5 · Adjusted 2 / 5');
assert.equal(translate('将珊瑚红前移一层','pt-BR'),'Aproximar Vermelho-coral uma camada');
assert.equal(translate('μc = (0.80, 0.45, 7.0) · Σc 固定','en'),'μc = (0.80, 0.45, 7.0) · Fixed Σc');
assert.equal(translate('JΣcJᵀ = [1, 0; 0, 1] px²','pt-BR'),'JΣcJᵀ = [1, 0; 0, 1] px²');
assert.equal(setLanguage('xx'),false);
assert.equal(getLanguage(),'en');
assert.equal(setLanguage('pt-BR'),true);
assert.equal(translate('梯度'),'Gradiente');
assert.equal(setLanguage('zh-CN'),true);
assert.equal(translate('梯度'),'梯度');
console.log(`PASS: ${messages.length} complete locale entries, interpolation, nested labels, math preservation, locale validation.`);
