const { appendFileSync, readFileSync } = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');

const toolsDir = process.env.ELIAN_GLASS_TOOLS || 'D:/Apps/elian-liquid-glass';
const { buildSync } = createRequire(path.resolve(toolsDir, 'package.json'))('esbuild');
const outfile = path.join(__dirname, '../../js/vendor/liquid-glass.js');

buildSync({
  entryPoints: [path.join(__dirname, 'buttons.jsx')],
  outfile,
  nodePaths: [path.resolve(toolsDir, 'node_modules')],
  bundle: true,
  minify: true,
  legalComments: 'linked',
  jsx: 'automatic',
  target: ['chrome100', 'firefox110', 'safari16'],
  define: { 'process.env.NODE_ENV': '"production"' },
});

const licenses = [
  ['Liquid Glass UI', path.join(__dirname, 'upstream/LICENSE')],
  ['React, React DOM and Scheduler', path.resolve(toolsDir, 'node_modules/react/LICENSE')],
  ['UI SDK Core and React', path.resolve(toolsDir, 'node_modules/@ui-sdk/core/LICENSE')],
];
for (const [name, filename] of licenses) {
  appendFileSync(`${outfile}.LEGAL.txt`, `\n${name}\n\n${readFileSync(filename, 'utf8')}`);
}
