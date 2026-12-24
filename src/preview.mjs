// Writes preview.html: the README in a page about as wide as GitHub shows it, in both themes.
import { readFile, writeFile } from 'node:fs/promises';
const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
// ?still=8 stops every animation at that second, for screenshots.
await writeFile(new URL('../preview.html', import.meta.url), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Profile preview</title>
<style>:root{color-scheme:light dark}body{margin:0;background:light-dark(#fff,#0d1117);color:light-dark(#1f2328,#f0f6fc);font:16px/1.5 -apple-system,"Segoe UI",sans-serif}main{max-width:846px;margin:auto;padding:24px 16px}img{max-width:100%;box-sizing:content-box}h3{margin:24px 0 16px;line-height:1.25}p{margin:0 0 16px}a{color:light-dark(#0969da,#4493f8)}sub{font-size:12px;color:light-dark(#59636e,#9198a1)}</style>
<main>${readme}</main>
<script>const t=+new URLSearchParams(location.search).get('still');if(t)addEventListener('load',async()=>{for(const i of document.images){const s=new DOMParser().parseFromString(await(await fetch(i.currentSrc)).text(),'image/svg+xml').documentElement;const f=document.createElement('iframe');f.style.cssText='border:0;vertical-align:baseline;width:'+i.clientWidth+'px;height:'+i.clientHeight+'px';f.srcdoc='<meta name="color-scheme" content="light dark"><style>body{margin:0;background:transparent}svg{width:100%;height:auto;display:block}</style>'+s.outerHTML;f.onload=()=>f.contentDocument.getAnimations().forEach(a=>{a.pause();a.currentTime=t*1000});i.replaceWith(f)}document.title='still ready'})</script></html>
`);
console.log('preview.html written');
