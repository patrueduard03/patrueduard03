// The hero: a command desk in a cave, looking out over a rainy city.
import { C, SINE, OUT, n0, n1, n2, random, fbm, word, label, terminal, svg } from './style.mjs';

// Rain loops without a jump: the second copy is shifted along the fall line.
const SL=.14;
const rain=(R,x0,x1,h,count,len)=>{let d='';for(let i=0;i<count;i++){const x=R(x0,x1),y=R(0,h),L=R(len*.6,len);for(const k of [0,1])d+=`M${n0(x+k*h*SL)} ${n0(y-k*h)}l${n1(-L*SL)} ${n0(L)}`}return d};
const rainCss=h=>[1,2,3].map(i=>`@keyframes r${i}{to{transform:translate(${n1(-h*SL)}px,${h}px)}}`).join('');
const rains=(R,x0,x1,h,c,n,o=1)=>`<g stroke="${c}" stroke-linecap="round" fill="none"><path class="r1" d="${rain(R,x0,x1,h,n,13)}" stroke-opacity="${.2*o}" stroke-width=".8"/><path class="r2" d="${rain(R,x0,x1,h,n0(n*.55),26)}" stroke-opacity="${.3*o}" stroke-width="1"/><path class="r3" d="${rain(R,x0,x1,h,n0(n*.16),50)}" stroke-opacity="${.32*o}" stroke-width="1.4"/></g>`;
function rock(W,base,amp,seed,spikes,dir,edge){const n=fbm(seed);let pts=[];
 for(let x=-10;x<=W+10;x+=4){let y=base(x)+(n(x/60)-.5)*amp;let add=0;for(const k of spikes){const d=Math.abs(x-k[0]);if(d<k[1])add=Math.max(add,k[2]*Math.pow(1-d/k[1],2.3))}pts.push([x,n0(y+dir*add)])}
 return{d:`M-10 ${edge}L${pts.map(p=>p.join(' ')).join('L')}L${W+10} ${edge}Z`,line:`M${pts.map(p=>p.join(' ')).join('L')}`,at:x=>pts.reduce((a,p)=>Math.abs(p[0]-x)<Math.abs(a[0]-x)?p:a)}}

// The scene is always drawn on 1280 x 600. The phone version crops it and gives the ceiling a narrower range.
function scene(weeks, from, to) {
 const W=1280,H=600,R=random(11),rnd=()=>R();
 const ring=(seed,grow,jit)=>{const nm=fbm(seed);let m=[];const N=74;for(let i=0;i<N;i++){const a=i/N*Math.PI*2+R(-.02,.02);const w=Math.min(1,(N-i)/8);const k=(1+(nm(i/N*12)-.5)*.3*w)*grow+R(-jit,jit);const c=Math.cos(a),q=Math.sin(a);const rx=384,ry=q>0?150:228;m.push([n0(808+Math.sign(c)*Math.pow(Math.abs(c),.86)*rx*k),n0(262+Math.sign(q)*Math.pow(Math.abs(q),.86)*ry*k)])}return 'M'+m.map(p=>p.join(' ')).join('L')+'Z'};
 const mouth=ring(5,1,.03),wall1=ring(5,1.08,.04),wall2=ring(8,1.2,.05);
 let cracks='';for(let i=0;i<30;i++){let x=R(420,1230),y=R(60,500),d=`M${n0(x)} ${n0(y)}`;for(let j=0;j<4;j++){x+=R(6,26);y+=R(-12,16);d+=`L${n0(x)} ${n0(y)}`}cracks+=d}
 let lit=['',''],refl='';const blds=(y,min,max,c,wl)=>{let d=`M400 ${y}`,x=400;while(x<1230){const w=n0(R(11,32)),mid=Math.exp(-Math.pow((x-850)/175,2)),h=n0(R(min,max)*(.32+mid));d+=`V${y-h}h${w}`;if(rnd()<.22)d+=`h-${n0(w/2)}v-${n0(R(8,22))}h1.500V${y-h}H${x+w}`;
   for(let k=0;k<wl;k++)if(rnd()<.55&&h>14){const wx=n0(x+R(3,w-4));lit[rnd()<.2?1:0]+=`M${wx} ${n0(y-R(6,h-4))}h2`;if(rnd()<.35)refl+=`M${wx} ${y+4}v${n0(R(10,44))}`}x+=w}return `<path d="${d}V${y}Z" fill="${c}"/>`};
 const c1=blds(338,50,124,'#22313b',0),c2=blds(340,26,84,'#0d141a',3);
 // The signature: one spike per week, oldest on the left. Length grows with that week's contributions.
 const max=Math.max(...weeks,1),step=(to-from)/weeks.length;const wk=weeks.map((c,i)=>[from+step*(i+.5),step*(c?.62:.5),c?20+104*Math.sqrt(c/max):7]);
 const top=weeks.lastIndexOf(Math.max(...weeks));
 const big=(n,lo,hi,w0,w1,ok)=>[...Array(n)].map(()=>[R(0,W),R(w0,w1),R(lo,hi)]).filter(k=>!ok||ok(k[0]));
 const backTop=rock(W,x=>66+Math.pow((x-800)/640,2)*70,44,21,big(26,30,110,14,30),1,-20);
 const midTop=rock(W,x=>28+Math.pow((x-760)/640,2)*46,26,22,wk,1,-20);
 const backBot=rock(W,x=>432+Math.pow((x-800)/640,2)*-50,40,23,big(16,14,60,16,34,x=>x>620&&x<1130),-1,H+20);
 const floor=rock(W,x=>x<560?524+x*.05:560,24,24,big(9,20,54,20,44,x=>x>140&&x<1230),-1,H+20);
 const tip=[n0(wk[top][0]),midTop.at(wk[top][0])[1]];
 const left=`M-10 -10H150L118 60L96 40L74 150L48 96L36 250L16 300L22 420L-10 520Z`,right=`M1290 -10H1150L1172 70L1190 44L1206 170L1228 110L1240 260L1262 330L1250 470L1290 560Z`;
 let clipn=0,cd='';
 const mon=(x,y,w,h,k)=>{const id='m'+clipn++;cd+=`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.500"/></clipPath>`;let b='';
  if(k==0){let d='';const L=[];for(let i=0;i<12;i++)L.push([n0(R(0,2.4))*6,n0(R(w*.2,w*.62))]);for(let r=0;r<2;r++)L.forEach((q,i)=>d+=`M${x+7+q[0]} ${y+6+(i+r*12)*7}h${q[1]}`);b=`<path class="sc" d="${d}" stroke="${C.am}" stroke-width="1.8" stroke-opacity=".85"/>`}
  if(k==1){let d='',v=[];for(let i=0;i<14;i++)v.push(n0(y+h/2+(i%7==3?R(-11,-7):i%7==4?R(6,10):R(-2.5,2.5))));for(let i=0;i<=28;i++)d+=`${i?'L':'M'}${n1(x+i*w/14)} ${v[i%14]}`;b=`<path class="wv" style="--d:${-w}px" d="${d}" fill="none" stroke="${C.hi}" stroke-width="1.4" stroke-linejoin="round"/>`}
  if(k==2){const cx=x+w/2,cy=y+h/2;b=`<g fill="none" stroke="${C.am}" stroke-width="1.1"><circle cx="${cx}" cy="${cy}" r="${n1(h*.38)}" stroke-opacity=".8"/><circle cx="${cx}" cy="${cy}" r="${n1(h*.2)}" stroke-opacity=".5"/></g><g class="rd" style="transform-origin:${cx}px ${cy}px"><path d="M${cx} ${cy}V${n1(cy-h*.38)}A${n1(h*.38)} ${n1(h*.38)} 0 0 0 ${n1(cx-h*.33)} ${n1(cy-h*.19)}Z" fill="${C.am}" fill-opacity=".35"/><path d="M${cx} ${cy}V${n1(cy-h*.38)}" stroke="${C.hi}" stroke-width="1.3"/></g>`}
  return `<g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1b1206"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#scr)"/>${b}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.500" fill="none" stroke="${C.am}" stroke-opacity=".5"/>`};
 const dy=446;
 const deck=`<path d="M640 ${dy}H1290V${dy+10}H668Z" fill="${C.n1}"/><path d="M640 ${dy}H1290" stroke="url(#edge)" stroke-width="1.6"/>
 <path d="M700 ${dy+10}L820 ${dy+110}M820 ${dy+10}V600M1090 ${dy+10}V600M1210 ${dy+10}L1090 ${dy+110}M940 ${dy+10}L820 ${dy+110}M970 ${dy+10}L1090 ${dy+110}" stroke="#080c10" stroke-width="6"/>
 <path d="M650 ${dy}v-30H846M699 ${dy}v-30M748 ${dy}v-30M797 ${dy}v-30M846 ${dy}v-30M650 ${dy-15}H846" stroke="${C.ink}" stroke-width="2.4" fill="none"/><path d="M650 ${dy-31}H846" stroke="${C.fog}" stroke-opacity=".3" stroke-width="1"/>
 <path d="M640 ${dy}${'l-14 14h-15'.repeat(7)}" fill="none" stroke="#080c10" stroke-width="6"/>`;
 const cons=`<ellipse class="br" cx="1000" cy="375" rx="270" ry="150" fill="url(#amb)"/><g transform="translate(1000 ${dy}) scale(1.14) translate(-1000 -${dy})">
 ${mon(890,352,58,38,1)}${mon(952,326,98,64,0)}${mon(1054,352,58,38,2)}${mon(902,314,46,34,0)}${mon(1054,314,46,34,1)}
 <path d="M880 ${dy}L892 408H1110L1122 ${dy}Z" fill="${C.ink}"/><path d="M892 408H1110" stroke="${C.hi}" stroke-width="1.5" stroke-opacity=".8"/><path d="M922 391v17M1001 391v17M1083 391v17" stroke="${C.ink}" stroke-width="5"/>
 <path d="M982 ${dy}v-7h38v7M1001 439v-15M984 424h34l3-40l-6-5h-28l-6 5z" fill="#030405" stroke="#030405" stroke-width="4" stroke-linejoin="round"/><path d="M981 382l6-5h28l6 5" stroke="${C.hi}" stroke-opacity=".8" stroke-width="1.3" fill="none"/></g>`;
 let gl='';for(let i=0;i<30;i++){const k=rnd();const y=n0(500+k*92),x=n0(R(820,1180)-(1-k)*0),w=n0(10+k*62);gl+=`<path class="gl" style="animation-delay:-${n1(R(0,7))}s" d="M${x} ${y}h${w}" stroke-opacity="${n2(.2+.45*rnd())}"/>`}
 const pool=[tip[0],578];
 const beam=[...Array(14)].map((_,i)=>[12+i*8.5,n2(.13-.004*i)]).map(([w,o])=>`<path d="M846 235L1520 ${235-w}V${235+w}Z" fill="url(#bm)" opacity="${o}"/>`).join('');
 const defs=`${cd}<clipPath id="mo"><path d="${mouth}"/></clipPath>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1319"/><stop offset=".45" stop-color="#273843"/><stop offset=".74" stop-color="#4b6270"/><stop offset=".745" stop-color="#1b2831"/><stop offset="1" stop-color="#0a1015"/></linearGradient>
 <radialGradient id="hz"><stop offset="0" stop-color="${C.am}" stop-opacity=".5"/><stop offset=".45" stop-color="${C.am}" stop-opacity=".16"/><stop offset="1" stop-color="${C.am}" stop-opacity="0"/></radialGradient>
 <radialGradient id="amb"><stop offset="0" stop-color="${C.am}" stop-opacity=".5"/><stop offset=".45" stop-color="${C.am}" stop-opacity=".14"/><stop offset="1" stop-color="${C.am}" stop-opacity="0"/></radialGradient>
 <radialGradient id="mi"><stop offset="0" stop-color="${C.fog}" stop-opacity=".24"/><stop offset=".5" stop-color="${C.fog}" stop-opacity=".08"/><stop offset="1" stop-color="${C.fog}" stop-opacity="0"/></radialGradient>
 <radialGradient id="sp"><stop offset="0" stop-color="${C.hi}" stop-opacity=".2"/><stop offset="1" stop-color="${C.hi}" stop-opacity="0"/></radialGradient>
 <radialGradient id="cave" cx=".63" cy=".45" r=".62"><stop offset="0" stop-color="#26343e"/><stop offset=".55" stop-color="#0e151b"/><stop offset="1" stop-color="${C.ink}"/></radialGradient>
 <linearGradient id="bk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.n1}"/><stop offset=".62" stop-color="#17212a"/><stop offset="1" stop-color="${C.n1}"/></linearGradient>
 <linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#162027"/><stop offset=".7" stop-color="${C.n4}"/><stop offset="1" stop-color="#4d4029"/></linearGradient>
 <linearGradient id="rim" gradientUnits="userSpaceOnUse" x1="330" y1="0" x2="1240" y2="0"><stop offset="0" stop-color="${C.fog}" stop-opacity="0"/><stop offset=".5" stop-color="${C.fog}" stop-opacity=".6"/><stop offset="1" stop-color="${C.fog}" stop-opacity=".1"/></linearGradient>
 <linearGradient id="edge" gradientUnits="userSpaceOnUse" x1="640" y1="0" x2="1280" y2="0"><stop offset="0" stop-color="${C.fog}" stop-opacity=".3"/><stop offset=".55" stop-color="${C.hi}" stop-opacity=".9"/><stop offset="1" stop-color="${C.am}" stop-opacity=".25"/></linearGradient>
 <linearGradient id="scr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.am}" stop-opacity=".3"/><stop offset="1" stop-color="${C.am}" stop-opacity=".1"/></linearGradient>
 <linearGradient id="bm" gradientUnits="userSpaceOnUse" x1="846" y1="0" x2="1330" y2="0"><stop offset="0" stop-color="${C.hi}"/><stop offset=".5" stop-color="${C.hi}" stop-opacity=".45"/><stop offset="1" stop-color="${C.hi}" stop-opacity="0"/></linearGradient>
 <linearGradient id="dk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.ink}" stop-opacity=".95"/><stop offset=".3" stop-color="${C.ink}" stop-opacity=".74"/><stop offset=".5" stop-color="${C.ink}" stop-opacity="0"/></linearGradient>
 <mask id="bmk" maskUnits="userSpaceOnUse" x="400" y="0" width="860" height="460"><g class="bm"><path d="M846 235L1520 150V320Z" fill="#fff"/></g></mask>`;
 const css=`.r1{animation:r1 1.5s linear infinite}.r2{animation:r2 .95s linear infinite}.r3{animation:r3 .62s linear infinite}${rainCss(420)}.bm{transform-origin:846px 235px;animation:bm 18s ${SINE} infinite alternate}@keyframes bm{from{transform:rotate(-172deg)}to{transform:rotate(-8deg)}}
 .sp{animation:sp 18s ${SINE} infinite alternate}@keyframes sp{from{transform:translateX(-420px)}to{transform:translateX(330px)}}
 .m1{animation:m1 28s ${SINE} infinite alternate}.m2{animation:m1 37s ${SINE} infinite alternate-reverse}@keyframes m1{from{transform:translateX(-150px)}to{transform:translateX(150px)}}
 .br{animation:br 8s ${SINE} infinite alternate}@keyframes br{from{opacity:.78}}.gl{animation:gg 7s ${SINE} infinite}@keyframes gg{0%,100%{opacity:.15;transform:translateX(-7px)}50%{opacity:1;transform:translateX(7px)}}
 .rf{animation:rf 5s ${SINE} infinite alternate}@keyframes rf{from{opacity:.25}to{opacity:.6}}.tw{animation:tw 9s ${SINE} infinite alternate}@keyframes tw{0%,40%{opacity:1}60%,100%{opacity:.15}}
 .rd{animation:rd 6s linear infinite}@keyframes rd{to{transform:rotate(360deg)}}.wv{animation:wv 3.6s linear infinite}@keyframes wv{to{transform:translateX(var(--d))}}.sc{animation:sc 14s linear infinite}@keyframes sc{to{transform:translateY(-84px)}}
 .dp{opacity:0;animation:dp 8s 4s infinite}@keyframes dp{0%{opacity:0;transform:scaleY(.2);animation-timing-function:${OUT}}14%{opacity:.9;transform:none;animation-timing-function:cubic-bezier(.55,0,1,.45)}24%{opacity:.9;transform:translateY(${pool[1]-tip[1]}px)}24.100%,100%{opacity:0;transform:translateY(${pool[1]-tip[1]}px)}}
 .ri{opacity:0;transform-origin:${pool[0]}px ${pool[1]}px;animation:ri 8s 4s ${OUT} infinite}@keyframes ri{0%,24%{opacity:0;transform:scale(.05)}25%{opacity:.9}52%,100%{opacity:0;transform:scale(1)}}.ri.b{animation-delay:4.350s}
 .in{animation:in 2.6s ${OUT} both}@keyframes in{from{opacity:0}}`;
 const body=`<rect width="${W}" height="${H}" fill="${C.ink}"/><g class="in"><rect width="${W}" height="${H}" fill="url(#cave)"/><path d="${wall2}" fill="#121b22"/><path d="${wall1}" fill="url(#wl)"/><path d="${cracks}" fill="none" stroke="${C.fog}" stroke-opacity=".1" stroke-width="1.2"/>
 <g clip-path="url(#mo)"><rect x="400" y="20" width="840" height="430" fill="url(#sky)"/><ellipse cx="850" cy="336" rx="330" ry="104" fill="url(#hz)"/>${c1}<g class="bm">${beam}</g><ellipse class="m2" cx="850" cy="330" rx="420" ry="30" fill="url(#mi)"/>${c2}<path d="M845 340V237h2.500V340z" fill="${C.n1}"/><circle cx="846.200" cy="235" r="9" fill="${C.hi}" opacity=".25"/><circle cx="846.200" cy="235" r="3.200" fill="${C.white}"/>
 <g stroke="${C.am}" stroke-width="3"><path d="${lit[0]}"/><path class="tw" d="${lit[1]}"/></g><path class="rf" d="${refl}" stroke="${C.am}" stroke-width="1.6"/><ellipse class="m1" cx="800" cy="352" rx="460" ry="36" fill="url(#mi)"/>${rains(R,400,1320,420,'#c9dbe6',190)}<g mask="url(#bmk)">${rains(R,400,1320,420,C.hi,150,2.2)}</g></g>
 <path d="${mouth}" fill="none" stroke="${C.fog}" stroke-opacity=".5" stroke-width="1.3"/><path d="${backTop.d}" fill="url(#bk)"/><path d="${backBot.d}" fill="url(#bk)"/>
 <ellipse class="sp" cx="846" cy="455" rx="300" ry="90" fill="url(#sp)"/><ellipse class="m2" cx="700" cy="440" rx="560" ry="60" fill="url(#mi)"/>${cons}${deck}<path d="${floor.d}" fill="#040608"/><g stroke="${C.am}" stroke-width="1.5" stroke-linecap="round">${gl}</g>
 ${to>1160?`<rect width="${W}" height="${H}" fill="url(#dk)"/>`:''}<path d="${midTop.d}" fill="${C.ink}"/><path d="${midTop.line}" fill="none" stroke="url(#rim)" stroke-width="1.3"/>
 <ellipse class="dp" cx="${tip[0]}" cy="${tip[1]+3}" rx="1.700" ry="3.400" fill="${C.hi}" style="transform-origin:${tip[0]}px ${tip[1]}px"/><g fill="none" stroke="${C.hi}" stroke-width="1.6"><ellipse class="ri" cx="${pool[0]}" cy="${pool[1]}" rx="64" ry="9"/><ellipse class="ri b" cx="${pool[0]}" cy="${pool[1]}" rx="40" ry="6"/></g>
 `;
 return{defs,css,body,left,right}}


const TITLE = 'Eduard Pătru', TAGLINE = 'Data, systems and tools that keep watch.';
const DESC = `${TAGLINE} A command desk in a cave, looking out over a rainy city at night. Each spike on the ceiling is one week of the last year; longer means more activity.`;

export function hero(weeks, since) {
  const s = scene(weeks, 372, 1188);
  const boot = [[['> ', C.am], ['lights    ', C.mute], ['low', C.text]], [['> ', C.am], ['on watch  ', C.mute], [`since ${since}`, C.text]], [['> ', C.am], ['ready ', C.text]]];
  const body = `${s.body}<path d="${s.left}" fill="#030406"/><path d="${s.right}" fill="#030406"/></g>
<g class="t" transform="translate(76 160) scale(.6)" stroke="${C.white}" stroke-width="9">${word('EDUARD', 26, .5).d}<g transform="translate(0 176)">${word('PĂTRU', 26, .95).d}</g></g>
<g class="up" style="animation-delay:1.7s">${label(TAGLINE, 76, 377, 11, C.hi)}</g>${terminal(boot, 76, 430, 14, 31, 2.4)}`;
  return svg({ w: 1280, h: 600, title: TITLE, desc: DESC, defs: s.defs, css: s.css, body });
}

export function heroPhone(weeks, since) {
  const s = scene(weeks, 480, 1140);
  const boot = [[['> ', C.am], ['on watch  ', C.mute], [`since ${since}`, C.text]], [['> ', C.am], ['ready ', C.text]]];
  const name = word('EDUARD PĂTRU'.split(' ')[0], 26, .5), last = word('PĂTRU', 26, 1.1);
  const defs = `${s.defs}<linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ink}" stop-opacity="0"/><stop offset=".55" stop-color="${C.ink}"/></linearGradient>`;
  const body = `<rect width="720" height="880" fill="${C.ink}"/><g transform="translate(-444 0)">${s.body}</g></g><rect y="470" width="720" height="410" fill="url(#gd)"/>
<g class="t" transform="translate(34 640) scale(.655)" stroke="${C.white}" stroke-width="10">${name.d}<g transform="translate(${name.w + 62})">${last.d}</g></g>
<g class="up" style="animation-delay:1.7s">${label(TAGLINE, 32, 754, 17, C.hi)}</g>${terminal(boot, 32, 808, 18, 36, 2.4)}`;
  return svg({ w: 720, h: 880, title: TITLE, desc: DESC, defs, css: s.css, body, r: 26 });
}
