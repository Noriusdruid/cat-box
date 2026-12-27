// Packs the page into one file: web/index.html
import { build } from 'esbuild'; import { readFileSync as R, writeFileSync as W } from 'fs';
const b = await build({ entryPoints: ['src/page.js'], bundle: true, minify: true, format: 'iife', write: false, logLevel: 'error', target: 'es2022' });
const f = (n, w, p) => `@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${R('node_modules/@fontsource/' + p).toString('base64')}) format("woff2")}`;
const html = R('web/index.src.html', 'utf8').replace('/*FONTS*/', () => f('Lilita One', 400, 'lilita-one/files/lilita-one-latin-400-normal.woff2') + f('Nunito', 700, 'nunito/files/nunito-latin-700-normal.woff2')).replace('<!--CAT-->', () => R('assets/cat.glb').toString('base64')).replace('<!--JS-->', () => b.outputFiles[0].text.replace(/<\/script/g, '<\\/script'));
W('web/index.html', html); console.log('web/index.html', Math.round(html.length / 1024), 'KB');
