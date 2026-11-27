#!/usr/bin/env node
// Export only the application, tests and public documentation; keep hosting
// account metadata and the source checkout's Git history out of the public repo.
const fs = require('node:fs/promises');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
async function main() {
  const root = path.resolve(__dirname, '..');
  const destination = path.resolve(process.argv[2] || path.join(root, '..', 'gradient-3dgs-workshop-github'));
  if (destination === root || destination.startsWith(root + path.sep)) throw new Error('Choose a separate export directory.');
  await fs.mkdir(destination, {recursive:true});
  if ((await fs.readdir(destination)).length) throw new Error('Export into an empty directory to preserve existing work.');
  for (const name of ['dist','scripts','tests','test-math.mjs','package.json','.gitignore','GITHUB_README.md','GITHUB_PUBLISH.zh-CN.md']) {
    await fs.cp(path.join(root,name),path.join(destination,name),{recursive:true});
  }
  await fs.copyFile(path.join(root,'README.md'),path.join(destination,'DEVELOPMENT.zh-CN.md'));
  await fs.copyFile(path.join(root,'GITHUB_README.md'),path.join(destination,'README.md'));
  await fs.copyFile(path.join(root,'GITHUB_PUBLISH.zh-CN.md'),path.join(destination,'发布到GitHub说明.md'));
  await fs.writeFile(path.join(destination,'.nojekyll'),'');
  await fs.writeFile(path.join(destination,'THIRD_PARTY_NOTICES.md'),'# Third-party notices\n\nThree.js is distributed under the MIT license. See [the complete license](dist/vendor/THREE-LICENSE.txt).\n');
  execFileSync(process.execPath,[path.join(root,'scripts/export-offline.cjs'),path.join(destination,'index.html')],{stdio:'inherit'});
  console.log('GitHub Pages repository exported: ' + destination);
}
main().catch(error => { console.error(error.message); process.exitCode=1; });
