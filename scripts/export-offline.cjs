#!/usr/bin/env node
// Bundle this lesson's static modules into a self-contained classic script.
// Reject unsupported module syntax so future edits cannot silently break export.
const fs = require('node:fs/promises');
const path = require('node:path');
const vm = require('node:vm');
async function main() {
  const root = path.resolve(__dirname, '..');
  const destination = path.resolve(process.argv[2] || path.join(root, '..', 'gradient-3dgs-workshop-offline.html'));
  const files = ['vendor/three.module.js', 'messages.js', 'i18n.js', 'math.js', 'scene.js', 'app.js'];
  const built = new Set(), modules = [];
  for (const file of files) {
    let source = await fs.readFile(path.join(root, 'dist', file), 'utf8');
    const exports = [];
    source = source.replace(/^import ([^\n]+) from ['"]([^'"]+)['"];[ \t]*$/gm, (_, bindings, specifier) => {
      const dependency = path.posix.normalize(path.posix.join(path.posix.dirname(file), specifier));
      if (!built.has(dependency)) throw new Error('Unsupported module order: ' + dependency);
      if (/^\* as [A-Za-z_$][\w$]*$/.test(bindings)) return `const ${bindings.slice(5)} = __offline[${JSON.stringify(dependency)}];`;
      if (!/^\{[\w$\s,]+\}$/.test(bindings)) throw new Error('Unsupported imports in ' + file);
      return `const ${bindings} = __offline[${JSON.stringify(dependency)}];`;
    });
    source = source.replace(/^export \{([^}]+)\};[ \t]*$/gm, (_, names) => {
      for (const entry of names.split(',')) {
        const name = entry.trim();
        if (!/^[A-Za-z_$][\w$]*(?:\s+as\s+[A-Za-z_$][\w$]*)?$/.test(name)) throw new Error('Unsupported export: ' + name);
        const [local, alias] = name.split(/\s+as\s+/);
        exports.push(alias ? `${alias}: ${local}` : local);
      }
      return '';
    });
    source = source.replace(/^export (const|function|class) ([A-Za-z_$][\w$]*)/gm, (_, kind, name) => {
      exports.push(name);
      return `${kind} ${name}`;
    });
    if (/^(?:import|export)\s/m.test(source)) throw new Error('Unconverted module syntax in ' + file);
    modules.push(`__offline[${JSON.stringify(file)}] = (() => {\n${source}\nreturn {${exports.join(',')}};\n})();`);
    built.add(file);
  }
  const bundle = '(() => {\n"use strict";\nconst __offline = {};\n' + modules.join('\n') + '\n})();';
  new vm.Script(bundle, {filename:'offline-game.js'});
  const [source, css] = await Promise.all([
    fs.readFile(path.join(root, 'dist', 'index.html'), 'utf8'),
    fs.readFile(path.join(root, 'dist', 'style.css'), 'utf8')
  ]);
  if (!source.includes('<link rel="stylesheet" href="style.css">') || !source.includes('<script type="module" src="app.js"></script>')) {
    throw new Error('HTML entry points changed. Update the offline exporter.');
  }
  const result = source
    .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css.replace(/<\/style/gi, '<\\/style') + '</style>')
    .replace('<script type="module" src="app.js"></script>', () => '<script>\n' + bundle.replace(/<\/script/gi, '<\\/script') + '\n</script>')
    .replace('<html ', '<html data-offline="true" ');
  await fs.mkdir(path.dirname(destination), {recursive:true});
  await fs.writeFile(destination, result, 'utf8');
  console.log('Double-click offline game exported: ' + destination);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
