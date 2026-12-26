/* Modelos de arte do Vezpa: desenhos em SVG feitos com os elementos da casa. Os textos vêm do painel. */
(()=>{
const K={bo:"#6A1B24",cr:"#F1E8DA",ve:"#2F6B45",am:"#E3A845",rf:"#C2566B",rv:"#E7A9A0",ro:"#5E3C79",ti:"#B8704F",ch:"#241512",noite:"#1E2A25"};
const BASE=(document.currentScript?.src||"").replace(/[^/]*$/,"");
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const sorte=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const f1=n=>+n.toFixed(1);
const cv=document.createElement("canvas").getContext("2d");
const T="VezpaTitulo",A="VezpaApoio";
const larg=(s,z,f,ls=0)=>{cv.font=`${z}px ${f}`;return cv.measureText(s).width+ls*s.length};
/* quebra em linhas e reduz até caber */
function txt(s,{x=540,y,w,z,min=20,f=T,cor,anc="middle",ls=0,lh=1.06,max=3,cima=0}){
  s=String(s||"").trim();if(!s)return{svg:"",h:0,z:0};
  let L=[],q=z;
  for(;;q-=2){L=[];let a="";for(const p of s.split(/\s+/)){const t=a?a+" "+p:p;if(larg(t,q,f,ls)<=w||!a)a=t;else{L.push(a);a=p}}L.push(a);
    if((L.length<=max&&L.every(l=>larg(l,q,f,ls)<=w))||q<=min)break}
  const h=L.length*q*lh,y0=(cima?y-h:y)+q*.82;
  return{h,z:q,svg:`<g font-family="${f}, ${f===T?"Georgia, serif":"Oswald, sans-serif"}" font-size="${q}" fill="${cor}" text-anchor="${anc}"${ls?` letter-spacing="${ls}"`:""}>${L.map((l,i)=>`<text x="${x}" y="${f1(y0+i*q*lh)}">${esc(l)}</text>`).join("")}</g>`}}
const los=(x,y,a,b,c,e="")=>`<polygon points="${f1(x)},${f1(y-b)} ${f1(x+a)},${f1(y)} ${f1(x)},${f1(y+b)} ${f1(x-a)},${f1(y)}" fill="${c}" ${e}/>`;

/* parede de tijolo, fiada por fiada */
function tijolo({w=1080,h=1350,bw=150,bh=50,j=9,noite=0,sem=7,y0=0}={}){
  const r=sorte(sem),C=noite?["#5a2f22","#4b261c","#663628","#54301f","#40211a","#6f3d2c"]:["#b4623f","#a85535","#c0714b","#b96a49","#9c4c30","#c98260"];
  let o=`<rect width="${w}" height="${h}" fill="${noite?"#2b1b16":"#d9b79c"}"/>`,l=0;
  for(let y=y0-bh;y<h;y+=bh+j,l++)for(let x=(l%2?-bw/2:0)-r()*8;x<w;x+=bw+j){
    const a=r()*3-1.5,c=C[r()*C.length|0],d=r()*2;
    o+=`<path d="M${f1(x+d)} ${f1(y+a)}h${f1(bw-d*2)}l${f1(r()*2-1)} ${f1(bh-a)}h${f1(-bw+d)}z" fill="${c}"/>`;
    if(r()>.45)o+=`<path d="M${f1(x+6)} ${f1(y+4)}h${f1(bw*(.3+r()*.6))}" stroke="#fff" stroke-opacity="${noite?.05:.14}" stroke-width="3" stroke-linecap="round"/>`;
    if(r()>.7)o+=`<ellipse cx="${f1(x+20+r()*(bw-40))}" cy="${f1(y+bh*(.4+r()*.4))}" rx="${f1(4+r()*14)}" ry="${f1(2+r()*4)}" fill="#000" opacity=".09"/>`}
  return o}
/* azulejo de metrô */
function azulejo({w=1080,h=1350,bw=172,bh=82,j=6}={}){const r=sorte(3);
  let o=`<rect width="${w}" height="${h}" fill="#6b625a"/>`,l=0;
  for(let y=-20;y<h;y+=bh+j,l++)for(let x=l%2?-bw/2:0;x<w;x+=bw+j){const c=["#f6f0e4","#f2eadc","#f8f3e9","#efe6d6"][r()*4|0];
    o+=`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="4" fill="${c}"/><path d="M${x+8} ${y+bh-8}V${y+8}H${x+bw-8}" fill="none" stroke="#fff" stroke-width="4" opacity=".9"/><path d="M${x+8} ${y+bh-5}H${x+bw-5}V${y+8}" fill="none" stroke="#b9a98f" stroke-width="3" opacity=".45"/>`}
  return o}
/* lustre de contas */
function lustre({cx=540,y=0,s=1,fio=120}={}){
  let o="";const N=23,y0=fio,rT=62,rM=330,H=360,yM=y0+H;
  const conta=(x,yy,r,c)=>`<circle cx="${f1(x)}" cy="${f1(yy)}" r="${f1(r)}" fill="${c}"/><circle cx="${f1(x-r*.3)}" cy="${f1(yy-r*.35)}" r="${f1(r*.32)}" fill="#fffaf0" opacity=".85"/>`;
  const cor=(i,k)=>k%5===4?K.rv:(i+k)%7===0?"#fff4dc":K.am;
  o+=`<path d="M0 0V${y0-14}" stroke="#c98f34" stroke-width="7"/>`;
  for(let k=0;k<5;k++)o+=conta(0,y0-80+k*15,8-k*.6,K.am);
  for(let i=0;i<N;i++){const sn=Math.sin((i/(N-1)-.5)*Math.PI),d=Math.sqrt(1-sn*sn)*16;
    for(let k=0;k<21;k++){const u=k/20,R=rT+(rM-rT)*Math.pow(u,1.75);o+=conta(sn*R,y0+u*H+d*(.4+u),4.6+u*3.4,cor(i,k))}
    for(let k=1;k<13;k++){const u=k/13,R=rM*Math.pow(1-u*u,.62)*.94;o+=conta(sn*R,yM+26+u*215+d*(1-u),7.4-u*2.2,cor(i+2,k))}}
  o+=`<ellipse cx="0" cy="${y0}" rx="${rT+12}" ry="17" fill="#b87b28"/><ellipse cx="0" cy="${y0-5}" rx="${rT+12}" ry="16" fill="${K.am}"/>`;
  o+=`<path d="M${-rM-16} ${yM}a${rM+16} 44 0 0 0 ${2*rM+32} 0v24a${rM+16} 44 0 0 1 ${-2*rM-32} 0z" fill="#b87b28"/><path d="M${-rM-16} ${yM}a${rM+16} 44 0 0 0 ${2*rM+32} 0" fill="none" stroke="#ffe1a0" stroke-width="6"/>`;
  for(let i=0;i<9;i++){const a=(i/8-.5)*Math.PI*.96,x=Math.sin(a)*(rM+8),yy=yM+Math.cos(a)*40;o+=`<rect x="${f1(x-6)}" y="${f1(yy-50)}" width="12" height="46" rx="3" fill="#fff4dc"/><path d="M${f1(x)} ${f1(yy-92)}c15 20 13 38 0 40c-13 -2 -15 -20 0 -40z" fill="#ffd576"/><path d="M${f1(x)} ${f1(yy-76)}c7 10 6 20 0 22c-6 -2 -7 -12 0 -22z" fill="#fffbe8"/>`}
  o+=conta(0,yM+262,13,K.am)+`<path d="M0 ${yM+276}c22 34 15 58 0 60c-15 -2 -22 -26 0 -60z" fill="${K.rv}"/><path d="M-4 ${yM+300}c-5 12 -5 20 0 26" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>`;
  return`<g transform="translate(${cx} ${y}) scale(${s})">${o}</g>`}
/* vitral: losangos com chumbo */
function vitral(w,h,id,{a=135,b=135,cx=w/2,cy=h/2}={}){const r=sorte(21),C=[K.ve,K.am,K.rv,K.ro,"#F6E7CF",K.rf];let o="";
  const n=Math.ceil(w/a)+2,m=Math.ceil(h/b)+2;
  for(let i=-n;i<=n;i++)for(let j=-m;j<=m;j++){if((i+j)&1)continue;const x=cx+i*a,y=cy+j*b;if(x<-a||x>w+a||y<-b||y>h+b)continue;
    const c=C[(Math.abs(i)+Math.abs(j)*2)%5],k=r();
    o+=los(x,y,a,b,c,'stroke="#241512" stroke-width="9" stroke-linejoin="round"');
    o+=`<polygon points="${f1(x)},${f1(y-b+9)} ${f1(x+a-7)},${f1(y)} ${f1(x-a+7)},${f1(y)}" fill="#fff" opacity="${(.05+k*.13).toFixed(2)}"/><path d="M${f1(x-a*.6)} ${f1(y-b*.18)}L${f1(x-a*.16)} ${f1(y-b*.62)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".32"/>`;
    if((Math.abs(i)+Math.abs(j))%4===0)o+=los(x,y,a*.5,b*.5,C[(Math.abs(i)+3)%5],'stroke="#241512" stroke-width="7"')+los(x,y,a*.2,b*.2,K.cr,'stroke="#241512" stroke-width="5"')}
  return`<defs><radialGradient id="${id}l" cx=".5" cy=".36" r=".75"><stop offset="0" stop-color="#fff3cf" stop-opacity=".5"/><stop offset=".55" stop-color="#fff3cf" stop-opacity="0"/><stop offset="1" stop-color="#1c0d0c" stop-opacity=".42"/></radialGradient></defs>${o}<rect width="${w}" height="${h}" fill="url(#${id}l)"/>`}
/* losango da marca, com a taça ou vazio */
function losango(x,y,a,b,taca){const e='stroke="#241512" stroke-width="7" stroke-linejoin="round"';let o=los(x,y,a,b,K.ve,e)+los(x,y,a*.84,b*.84,K.am,e)+los(x,y,a*.62,b*.62,K.rv,e);
  for(const[i,j]of[[0,-1],[0,1],[1,0],[-1,0]])o+=los(x+i*a*.73,y+j*b*.73,a*.13,b*.13,K.ro,'stroke="#241512" stroke-width="5"');
  if(taca)o+=`<g transform="translate(${x} ${y})"><path d="M-62 -128h124c10 74 -12 122 -62 122s-72 -48 -62 -122z" fill="#fff" fill-opacity=".55" ${e}/><path d="M-63 -74h126c-4 44 -26 66 -63 66s-59 -22 -63 -66z" fill="${K.bo}"/><path d="M0 -6V104M-48 108h96" stroke="#241512" stroke-width="9" stroke-linecap="round"/><path d="M-42 -112c-2 30 2 58 12 74" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/></g>`;
  else o+=los(x,y,a*.3,b*.3,K.cr,e);
  return o}
function varal(y,w=1080,q=60){let o="",p="";for(let k=0;k<3;k++){const x=k*w/3,c=w/6;p+=`M${x} ${y}q${c} ${q*2} ${w/3} 0`;for(let i=1;i<7;i++){const u=i/7,X=x+u*w/3,Y=y+4*q*u*(1-u);o+=`<circle cx="${f1(X)}" cy="${f1(Y+20)}" r="30" fill="#ffcf70" opacity=".2"/><rect x="${f1(X-5)}" y="${f1(Y-1)}" width="10" height="11" fill="#2a1a16"/><circle cx="${f1(X)}" cy="${f1(Y+20)}" r="12" fill="#ffd98a"/><circle cx="${f1(X-3)}" cy="${f1(Y+16)}" r="4" fill="#fffbe8"/>`}}
  return`<path d="${p}" fill="none" stroke="#1a100e" stroke-width="5"/>${o}`}
const logo=(tom,x,y,w=302)=>`<image href="${IMG[tom]||BASE+"logo-"+tom+".png"}" x="${x}" y="${y}" width="${w}" height="${f1(w*207/754)}"/>`;
const IMG={};
const foto=(k,y,h=909)=>`<image href="${IMG[k]||BASE+k+".jpg"}" x="0" y="${y}" width="1080" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
const RUA="RUA MATIAS AIRES, 67 · CONSOLAÇÃO";
const rodape=(tom,cor,y=1238)=>txt(RUA,{x:64,y:y+22,w:600,z:29,f:A,cor,anc:"start",ls:2,max:1}).svg+logo(tom,714,y);
const faixa=()=>`<rect y="1216" width="1080" height="134" fill="${K.bo}"/><rect y="1210" width="1080" height="6" fill="${K.am}"/>`+rodape("creme",K.cr,1242);
const linhas=t=>String(t||"").split(/\n/).map(x=>x.trim()).filter(Boolean);

const M={
moldura:{n:"Moldura do casarão",u:"A linha da criação do Canva. Carrossel e avisos.",c:{t:["Título","Uma noite boa merece uma garrafa aberta."],s:["Apoio","E não precisa ser em casa."]},
 d(t){const p=y=>{const a=txt(t.t,{y,w:790,z:86,cor:K.bo}),b=txt(t.s,{y:y+a.h+24,w:760,z:42,f:A,cor:K.ve,ls:1,max:2});return{a,b,h:a.h+24+b.h}},{a,b}=p(736+Math.max(0,(352-p(0).h)/2));
  let c="";[[86,96,K.am],[994,96,K.rv],[86,1144,K.ro],[994,1144,K.am]].forEach(([x,y,k])=>c+=los(x,y,30,30,k,'stroke="#241512" stroke-width="5"'));
  return tijolo({})+`<rect x="96" y="106" width="908" height="1050" fill="#3a1a12" opacity=".28"/><rect x="86" y="96" width="908" height="1048" fill="${K.cr}" stroke="${K.ve}" stroke-width="16"/><rect x="112" y="122" width="856" height="996" fill="none" stroke="${K.am}" stroke-width="4"/>`+losango(540,424,205,274,1)+a.svg+b.svg+c+faixa()}},
vitral:{n:"Vitral aceso",u:"Térreo e programação de dia. A luz passa pelo vidro.",c:{d:["Data","SÁBADO · 00/00"],t:["Título","Nome da tarde"],s:["Apoio","Atração · horário"]},
 d(t,id){const A0=txt(t.t,{y:0,w:830,z:124,cor:K.bo,max:2}),B0=txt(t.s,{y:0,w:820,z:40,f:A,cor:K.ve,ls:2,max:2}),h=78+A0.h+18+B0.h+40,y=1172-h,a=txt(t.t,{y:y+78,w:830,z:124,cor:K.bo,max:2}),b=txt(t.s,{y:y+78+a.h+18,w:820,z:40,f:A,cor:K.ve,ls:2,max:2}),c=Math.min(405,y/2+6);
  return vitral(1080,1350,id,{cy:c,a:180,b:202})+losango(540,c,204,Math.min(254,y/2-44),0)+`<rect x="76" y="${f1(y)}" width="928" height="${f1(h)}" fill="${K.cr}" stroke="#241512" stroke-width="10"/><rect x="94" y="${f1(y+18)}" width="892" height="${f1(h-36)}" fill="none" stroke="${K.am}" stroke-width="4"/><rect x="250" y="${f1(y-44)}" width="580" height="92" fill="${K.bo}" stroke="#241512" stroke-width="8"/>`+txt(t.d,{y:y-24,w:530,z:50,f:A,cor:K.cr,ls:3,max:1}).svg+a.svg+b.svg+faixa()}},
lustre:{n:"Lustre da noite",u:"Casarão, andar de cima. Bandas, DJ e festas.",c:{d:["Data","SÁBADO · 00/00"],t:["Título","Nome da festa"],s:["Apoio","Atração · horário"]},
 d(t,id){const b=txt(t.s,{y:1196,w:900,z:42,f:A,cor:K.cr,ls:2,max:2,cima:1}),a=txt(t.t,{y:1196-b.h-14,w:940,z:150,cor:K.cr,max:2,cima:1}),y=1196-b.h-14-a.h-30;
  return tijolo({noite:1,sem:11})+`<defs><radialGradient id="${id}g" gradientUnits="userSpaceOnUse" cx="540" cy="440" r="700"><stop offset="0" stop-color="#ffc85e" stop-opacity=".62"/><stop offset=".45" stop-color="#e08a34" stop-opacity=".2"/><stop offset="1" stop-color="#120806" stop-opacity=".72"/></radialGradient><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#160b09" stop-opacity="0"/><stop offset=".72" stop-color="#160b09" stop-opacity=".86"/><stop offset="1" stop-color="#160b09"/></linearGradient></defs><rect width="1080" height="1350" fill="url(#${id}g)"/>`+lustre({y:-40,s:1.06})+`<rect width="1080" height="1350" fill="url(#${id}b)"/>`+txt(t.d,{y,w:900,z:52,f:A,cor:K.am,ls:5,max:1,cima:1}).svg+a.svg+b.svg+rodape("creme",K.cr,1240)}},
sacada:{n:"Sacada à noite",u:"Foto real da casa. Bandas, reabertura e festas.",c:{d:["Data","SÁBADO · 00/00"],t:["Título","Nome da noite"],s:["Apoio","Atração · horário"]},
 d(t,id){const b=txt(t.s,{y:1190,w:900,z:44,f:A,cor:K.cr,ls:2,max:2,cima:1}),a=txt(t.t,{y:1190-b.h-14,w:940,z:136,cor:K.cr,max:2,cima:1}),y=1190-b.h-14-a.h-28;
  return`<rect width="1080" height="1350" fill="#1c0b0b"/>`+foto("sacada",0)+`<defs><linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1350"><stop offset="0" stop-color="#1c0b0b" stop-opacity=".55"/><stop offset=".16" stop-color="#1c0b0b" stop-opacity="0"/><stop offset=".4" stop-color="#1c0b0b" stop-opacity="0"/><stop offset=".555" stop-color="#1c0b0b"/></linearGradient></defs><rect width="1080" height="1350" fill="url(#${id}b)"/>`+txt(t.d,{y,w:900,z:52,f:A,cor:K.am,ls:5,max:1,cima:1}).svg+a.svg+b.svg+rodape("creme",K.cr,1240)}},
duo:{n:"Sacada em bordô",u:"Foto real em duas cores. Samba de tarde, avisos e carrossel.",c:{d:["Data","SÁBADO · 00/00"],t:["Título","Nome da tarde"],s:["Apoio","Atração · horário"]},
 d(t,id){const a=txt(t.t,{y:150,w:940,z:170,cor:K.cr,max:2,lh:1}),y=Math.max(300,150+a.h-70),b=txt(t.s,{y:1126,w:900,z:48,f:A,cor:K.cr,ls:2,max:2});
  return`<rect width="1080" height="1350" fill="${K.bo}"/>`+foto("sacada-duo",y)+`<defs><linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="0" y1="${y}" x2="0" y2="${y+909}"><stop offset="0" stop-color="${K.bo}"/><stop offset=".3" stop-color="${K.bo}" stop-opacity="0"/><stop offset=".6" stop-color="${K.bo}" stop-opacity="0"/><stop offset=".745" stop-color="${K.bo}"/><stop offset="1" stop-color="${K.bo}"/></linearGradient></defs><rect y="${y-1}" width="1080" height="912" fill="url(#${id}b)"/>`+los(98,98,20,20,K.am)+los(982,98,20,20,K.am)+txt(t.d,{y:74,w:780,z:52,f:A,cor:K.am,ls:5,max:1}).svg+a.svg+b.svg+`<rect x="64" y="1212" width="952" height="4" fill="${K.am}"/>`+rodape("creme",K.cr,1242)}},
desnoite:{n:"Sacada desenhada, noite",u:"A sacada da casa em desenho. Festas e reabertura.",c:{d:["Data","SÁBADO · 00/00"],t:["Título","Nome da noite"],s:["Apoio","Atração · horário"]},
 d(t,id){const a=txt(t.t,{y:122,w:900,z:148,cor:K.cr,max:2,lh:1}),b=txt(t.s,{y:122+a.h+14,w:900,z:44,f:A,cor:K.cr,ls:2,max:1});
  return`<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#210d14"/><stop offset=".6" stop-color="#5a1a26"/><stop offset="1" stop-color="#b5603a"/></linearGradient></defs><rect width="1080" height="620" fill="url(#${id}s)"/><circle cx="70" cy="80" r="3" fill="#ffe9bd" opacity=".8"/><circle cx="150" cy="190" r="2" fill="#ffe9bd" opacity=".8"/><circle cx="236" cy="62" r="2.5" fill="#ffe9bd" opacity=".8"/><circle cx="820" cy="60" r="2.5" fill="#ffe9bd" opacity=".8"/><circle cx="1010" cy="250" r="3" fill="#ffe9bd" opacity=".8"/><circle cx="60" cy="330" r="2" fill="#ffe9bd" opacity=".8"/><circle cx="1000" cy="400" r="2" fill="#ffe9bd" opacity=".8"/>`+casa(516,id,1)+txt(t.d,{y:52,w:800,z:50,f:A,cor:K.am,ls:5,max:1}).svg+a.svg+b.svg+faixa()}},
desdia:{n:"Sacada desenhada, dia",u:"A mesma sacada no fim de tarde. Samba e programação de dia.",c:{d:["Data","SÁBADO · 00/00"],t:["Título","Nome da tarde"],s:["Apoio","Atração · horário"]},
 d(t,id){const a=txt(t.t,{y:122,w:900,z:148,cor:K.bo,max:2,lh:1}),b=txt(t.s,{y:122+a.h+14,w:900,z:44,f:A,cor:K.ve,ls:2,max:1});
  return`<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3A98F"/><stop offset="1" stop-color="#F8D9A4"/></linearGradient></defs><rect width="1080" height="620" fill="url(#${id}s)"/>`+casa(516,id,0)+txt(t.d,{y:52,w:800,z:50,f:A,cor:K.bo,ls:5,max:1}).svg+a.svg+b.svg+faixa()}},
stnoite:{n:"Story da sacada, noite",u:"Formato story. Festas e lembrete do dia.",h:1920,c:{d:["Data","SÁBADO · 00/00"],t:["Título","Nome da noite"],s:["Apoio","Atração · horário"]},
 d(t,id){const m=y=>{const d=txt(t.d,{y,w:860,z:56,f:A,cor:K.am,ls:5,max:1}),a=txt(t.t,{y:y+d.h+16,w:920,z:158,cor:K.cr,max:2,lh:1}),b=txt(t.s,{y:y+d.h+a.h+36,w:900,z:52,f:A,cor:K.cr,ls:2,max:1});return{v:d.svg+a.svg+b.svg,h:d.h+a.h+(t.s?36+b.h:16)}},g=m(0);
  return`<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#210d14"/><stop offset=".6" stop-color="#5a1a26"/><stop offset="1" stop-color="#b5603a"/></linearGradient></defs><rect width="1080" height="860" fill="url(#${id}s)"/><circle cx="70" cy="80" r="3" fill="#ffe9bd" opacity=".8"/><circle cx="190" cy="170" r="2.5" fill="#ffe9bd" opacity=".8"/><circle cx="330" cy="60" r="2" fill="#ffe9bd" opacity=".8"/><circle cx="540" cy="130" r="3" fill="#ffe9bd" opacity=".8"/><circle cx="760" cy="70" r="2.5" fill="#ffe9bd" opacity=".8"/><circle cx="930" cy="190" r="3" fill="#ffe9bd" opacity=".8"/><circle cx="1010" cy="90" r="2" fill="#ffe9bd" opacity=".8"/><circle cx="50" cy="430" r="2.5" fill="#ffe9bd" opacity=".8"/><circle cx="1030" cy="520" r="2.5" fill="#ffe9bd" opacity=".8"/><circle cx="90" cy="640" r="2" fill="#ffe9bd" opacity=".8"/><circle cx="990" cy="330" r="2" fill="#ffe9bd" opacity=".8"/>`+casa(746,id,1,1920)+m(262+Math.max(0,(728-262-g.h)/2)).v}},
stdia:{n:"Story da sacada, dia",u:"Formato story. Samba e programação de dia.",h:1920,c:{d:["Data","SÁBADO · 00/00"],t:["Título","Nome da tarde"],s:["Apoio","Atração · horário"]},
 d(t,id){const m=y=>{const d=txt(t.d,{y,w:860,z:56,f:A,cor:K.bo,ls:5,max:1}),a=txt(t.t,{y:y+d.h+16,w:920,z:158,cor:K.bo,max:2,lh:1}),b=txt(t.s,{y:y+d.h+a.h+36,w:900,z:52,f:A,cor:K.ve,ls:2,max:1});return{v:d.svg+a.svg+b.svg,h:d.h+a.h+(t.s?36+b.h:16)}},g=m(0);
  return`<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3A98F"/><stop offset="1" stop-color="#F8D9A4"/></linearGradient></defs><rect width="1080" height="860" fill="url(#${id}s)"/>`+casa(746,id,0,1920)+m(262+Math.max(0,(728-262-g.h)/2)).v}},
capa:{n:"Capa de reel",u:"Título curto. Continua inteiro no recorte do perfil.",h:1920,c:{d:["Linha de cima","ASSUNTO DO REEL"],t:["Título curto","Título do reel"]},
 d(t,id){const m=y=>{const d=txt(t.d,{y,w:860,z:56,f:A,cor:K.am,ls:5,max:1}),a=txt(t.t,{y:y+d.h+16,w:920,z:176,cor:K.cr,max:2,lh:1}),b=txt(t.s,{y:y+d.h+a.h+36,w:900,z:52,f:A,cor:K.cr,ls:2,max:1});return{v:d.svg+a.svg+b.svg,h:d.h+a.h+(t.s?36+b.h:16)}},g=m(0);
  return`<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#210d14"/><stop offset=".6" stop-color="#5a1a26"/><stop offset="1" stop-color="#b5603a"/></linearGradient></defs><rect width="1080" height="860" fill="url(#${id}s)"/><circle cx="70" cy="80" r="3" fill="#ffe9bd" opacity=".8"/><circle cx="190" cy="170" r="2.5" fill="#ffe9bd" opacity=".8"/><circle cx="330" cy="60" r="2" fill="#ffe9bd" opacity=".8"/><circle cx="540" cy="130" r="3" fill="#ffe9bd" opacity=".8"/><circle cx="760" cy="70" r="2.5" fill="#ffe9bd" opacity=".8"/><circle cx="930" cy="190" r="3" fill="#ffe9bd" opacity=".8"/><circle cx="1010" cy="90" r="2" fill="#ffe9bd" opacity=".8"/><circle cx="50" cy="430" r="2.5" fill="#ffe9bd" opacity=".8"/><circle cx="1030" cy="520" r="2.5" fill="#ffe9bd" opacity=".8"/><circle cx="90" cy="640" r="2" fill="#ffe9bd" opacity=".8"/><circle cx="990" cy="330" r="2" fill="#ffe9bd" opacity=".8"/>`+casa(746,id,1,1920)+m(270+Math.max(0,(712-270-g.h)/2)).v}},
janela:{n:"Janela acesa",u:"Agenda da semana. Cada vidro aceso é uma noite.",c:{t:["Título","Agenda da semana"],l:["Uma noite por linha: dia | atração | hora (até 6)","QUA 00 | Atração | 19h\nQUI 00 | Atração | 19h\nSEX 00 | Atração | 20h\nSÁB 00 | Atração | 20h\nDOM 00 | Atração | 17h"]},
 d(t,id){const L=linhas(t.l).slice(0,6),n=L.length>4?3:2,W=396,G=16,X=136,Y=296,H=(1150-Y-G*(n-1))/n;let o="";
  for(let i=0;i<n*2;i++){const x=X+(i%2)*(W+G),y=Y+(i>>1)*(H+G),l=L[i];
   if(!l){o+=`<rect x="${x}" y="${f1(y)}" width="${W}" height="${f1(H)}" fill="#2c3a34"/><path d="M${x+30} ${f1(y+H-30)}L${x+W-60} ${f1(y+24)}M${x+90} ${f1(y+H-20)}L${x+W-20} ${f1(y+60)}" stroke="#fff" stroke-width="10" opacity=".07"/>`+losango(x+W/2,f1(y+H/2),78,96,0);continue}
   const[d,a,h]=l.split("|").map(z=>z.trim());o+=`<rect x="${x}" y="${f1(y)}" width="${W}" height="${f1(H)}" fill="url(#${id}v)"/><path d="M${x} ${f1(y+H)}V${f1(y)}H${x+W}" fill="none" stroke="#fff6da" stroke-width="6" opacity=".8"/>`;
   const D=txt(d,{x:x+W/2,y:y+24,w:W-40,z:62,f:A,cor:K.bo,ls:3,max:1}),B=txt(a,{x:x+W/2,y:y+24+D.h+8,w:W-44,z:n>2?48:60,cor:K.ch,max:2});o+=D.svg+B.svg+txt(h,{x:x+W/2,y:y+H-20,w:W-40,z:34,f:A,cor:K.bo,ls:2,max:1,cima:1}).svg}
  let v="";for(const x of[-4,1002])for(let y=286;y<1160;y+=30)v+=`<rect x="${x}" y="${y}" width="82" height="20" rx="3" fill="#255438"/><rect x="${x}" y="${y}" width="82" height="5" fill="#4a8f63"/>`;
  return tijolo({sem:5})+`<rect width="1080" height="1350" fill="#2a0f0a" opacity=".22"/><defs><radialGradient id="${id}v" cx=".5" cy=".42" r=".85"><stop offset="0" stop-color="#ffeebb"/><stop offset="1" stop-color="#eaae4c"/></radialGradient></defs><rect x="58" y="56" width="964" height="176" fill="${K.bo}"/><rect x="72" y="70" width="936" height="148" fill="none" stroke="${K.am}" stroke-width="4"/>`+txt(t.t,{y:88,w:880,z:104,cor:K.cr,max:1}).svg+`<rect x="-20" y="264" width="112" height="908" fill="${K.ve}"/><rect x="988" y="264" width="112" height="908" fill="${K.ve}"/>${v}<rect x="100" y="260" width="880" height="926" fill="#1d3a29"/><rect x="112" y="272" width="856" height="902" fill="none" stroke="#4a8f63" stroke-width="4"/>${o}<rect x="70" y="1182" width="940" height="26" fill="#e8d6bb"/><rect x="70" y="1204" width="940" height="8" fill="#8a4a30"/><rect y="1226" width="1080" height="124" fill="#2a130e" opacity=".82"/>`+rodape("creme",K.cr,1244)}},
tijolos:{n:"Tijolo por tijolo",u:"Agenda do mês. Cada tijolo pintado é uma noite.",c:{t:["Título","Mês"],l:["Uma noite por linha: dia | atração (até 18)","09 SÁB | Atração\n13 QUA | Atração\n14 QUI | Atração\n16 SÁB | Atração\n20 QUA | Atração\n23 SÁB | Atração\n27 QUA | Atração"]},
 d(t){const L=linhas(t.l).slice(0,18),dois=L.length>9,n=Math.ceil(L.length/(dois?2:1))||1,y0=322,by=Math.round(Math.min(104,(1196-y0)/n-9)),C=[[K.cr,K.bo],[K.am,K.ch],[K.ve,K.cr],[K.rv,K.bo],[K.bo,K.cr]];let o="";
  L.forEach((l,i)=>{const[d,a]=l.split("|").map(z=>z.trim()),li=dois?i>>1:i,W=dois?486:808,x=dois?(li%2?54:36)+(i%2)*(W+9):(i%2?212:60),y=y0+li*(by+9),[c,k]=C[(dois?i+li:i)%5],e=dois?20:34,w1=dois?116:190;
   o+=`<rect x="${x-9}" y="${y-9}" width="${W+18}" height="${by+18}" fill="#d9b79c"/><rect x="${x}" y="${y}" width="${W}" height="${by}" rx="3" fill="${c}"/><path d="M${x+10} ${y+6}H${x+W-10}" stroke="#fff" stroke-width="4" opacity=".28"/><path d="M${x+6} ${y+by-4}H${x+W-6}" stroke="#000" stroke-width="5" opacity=".14"/>`;
   const D=txt(d,{x:x+e,y:0,w:w1,z:Math.min(dois?36:50,by*.5),f:A,cor:k,anc:"start",ls:dois?1:2,max:1}),B=txt(a,{x:x+e+w1+18,y:0,w:W-e*2-w1-18,z:Math.min(dois?42:54,by*.54),min:18,cor:k,anc:"start",max:1});
   o+=`<g transform="translate(0 ${f1(y+by/2-D.z*.53)})">${D.svg}</g><g transform="translate(0 ${f1(y+by/2-B.z*.49)})">${B.svg}</g>`});
  return tijolo({bw:236,bh:by,y0:y0-(by+9)*4,sem:9})+o+`<rect x="60" y="64" width="960" height="222" fill="${K.bo}"/><rect x="74" y="78" width="932" height="194" fill="none" stroke="${K.am}" stroke-width="4"/>`+los(150,175,34,34,K.am)+los(930,175,34,34,K.am)+txt(t.t,{y:92,w:680,z:160,cor:K.cr,max:1}).svg+`<rect y="1218" width="1080" height="132" fill="#2a130e" opacity=".82"/>`+rodape("creme",K.cr,1244)}},
azulejo:{n:"Azulejo do térreo",u:"Quarta, quinta e happy hour. Claro e limpo.",c:{d:["Data","TODA QUARTA · 19H"],t:["Título","Nome da noite"],p:["Destaque (preço ou oferta)","R$ 00"],s:["Apoio","O que está incluído"]},
 d(t){const a=txt(t.t,{y:560,w:760,z:120,cor:K.bo,max:2}),y=560+a.h+26,b=txt(t.p,{y:y+20,w:560,z:104,cor:K.ch,max:1}),c=txt(t.s,{y:y+b.h+62,w:760,z:40,f:A,cor:K.ve,ls:1,max:2}),h=y+b.h+62+c.h+40-250;
  return azulejo()+`<rect x="126" y="262" width="848" height="${f1(h)}" fill="#3a2a22" opacity=".22"/><rect x="112" y="248" width="856" height="${f1(h)}" fill="#fdf9f0" stroke="${K.bo}" stroke-width="12"/><rect x="134" y="270" width="812" height="${f1(h-44)}" fill="none" stroke="${K.am}" stroke-width="4"/>`+losango(540,250,150,186,1).replace('translate(540 250)','translate(540 250) scale(.66)')+txt(t.d,{y:470,w:760,z:46,f:A,cor:K.ve,ls:4,max:1}).svg+a.svg+(t.p?`<rect x="240" y="${f1(y)}" width="600" height="${f1(b.h+34)}" fill="${K.am}"/>`:"")+b.svg+c.svg+`<rect y="1212" width="1080" height="138" fill="#f6f0e4"/><rect y="1206" width="1080" height="6" fill="${K.bo}"/>`+rodape("bordo",K.bo,1240)}},
foto:{n:"Foto na janela do vitral",u:"Fotos da galera. O PNG sai vazado: a foto entra por trás.",c:{t:["Título","Título da foto"],s:["Apoio","Data ou nome da noite"]},
 d(t,id,ver){const arco="M110 470Q540 210 970 470V958H110z";const a=txt(t.t,{y:1000,w:900,z:92,cor:K.bo,max:1}),b=txt(t.s,{y:1000+a.h+8,w:860,z:40,f:A,cor:K.ve,ls:2,max:1});
  const furo=`M0 0H1080V1350H0zM110 958V470Q540 210 970 470V958z`;let c="";for(let i=0;i<9;i++)c+=los(172+i*92,958,19,19,i%2?K.ve:K.bo);
  return(ver?`<rect x="100" y="200" width="880" height="770" fill="#cdbfae"/><g fill="none" stroke="#8d7c6a" stroke-width="7"><rect x="455" y="560" width="170" height="118" rx="14"/><circle cx="540" cy="620" r="33"/><path d="M500 560l14 -22h52l14 22"/></g>`+txt("FOTO REAL DO BAR",{y:712,w:600,z:38,f:A,cor:"#6d5e4f",ls:3,max:1}).svg:"")+`<path d="${furo}" fill="${K.cr}" fill-rule="evenodd"/><clipPath id="${id}c"><path d="M42 440Q540 116 1038 440V506L970 470Q540 210 110 470L42 506z"/></clipPath><g clip-path="url(#${id}c)">${vitral(1080,560,id,{a:54,b:62,cy:300})}</g><path d="M42 440Q540 116 1038 440V506L970 470Q540 210 110 470L42 506z" fill="none" stroke="#241512" stroke-width="9" stroke-linejoin="round"/><path d="${arco}" fill="none" stroke="${K.ve}" stroke-width="22" stroke-linejoin="round"/><path d="${arco}" fill="none" stroke="${K.am}" stroke-width="5" stroke-linejoin="round"/>${c}`+losango(540,268,92,112,0)+varal(24,1080,34)+a.svg+b.svg+faixa()}}
};
/* sacada do casarão, a partir da foto da casa */
function grade(x0,x1,y,h,c,c2){let o="";const P=108,n=Math.round((x1-x0)/P),p=(x1-x0)/n,b=(x,w=6)=>`<rect x="${f1(x-w/2)}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const voluta=(cx,cy,q)=>`<path d="M${f1(cx)} ${f1(cy-21*q)}c-17 0 -21 14 -14 21c5 5 13 1 11 -5M${f1(cx)} ${f1(cy-21*q)}c17 0 21 14 14 21c-5 5 -13 1 -11 -5M${f1(cx)} ${f1(cy+21*q)}c-17 0 -21 -14 -14 -21M${f1(cx)} ${f1(cy+21*q)}c17 0 21 -14 14 -21"/>`;
  for(let i=0;i<n;i++){const a=x0+i*p,m=a+p*.66;o+=b(a,9)+b(a+p*.15)+b(a+p*.3)+b(m-29)+b(m+29);
    o+=`<g fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round"><circle cx="${f1(m)}" cy="${y+34}" r="19"/>${voluta(m,y+82,1)}${voluta(m,y+128,1)}${h>190?voluta(m,y+174,1):""}</g>`;
    for(let k=0;k<8;k++){const t=k*Math.PI/4;o+=`<ellipse cx="${f1(m+Math.cos(t)*10)}" cy="${f1(y+34+Math.sin(t)*10)}" rx="6" ry="3.4" transform="rotate(${k*45} ${f1(m+Math.cos(t)*10)} ${f1(y+34+Math.sin(t)*10)})" fill="${c2}"/>`}
    o+=`<circle cx="${f1(m)}" cy="${y+34}" r="4.5" fill="${c}"/>`;for(const q of[105,151])o+=`<circle cx="${f1(m)}" cy="${y+q}" r="4.5" fill="${c2}"/>`}
  o+=b(x1,9);
  return o+`<rect x="${x0-10}" y="${y+h-12}" width="${x1-x0+20}" height="10" fill="${c}"/><rect x="${x0-18}" y="${y-16}" width="${x1-x0+36}" height="20" rx="6" fill="${c}"/><rect x="${x0-14}" y="${y-13}" width="${x1-x0+28}" height="5" rx="2" fill="#fff" opacity=".5"/>`}
function veneziana(x,y,w,h,luz){let o=`<rect x="${x-12}" y="${y-12}" width="${w+24}" height="${h+12}" fill="#17301f"/>`;
  for(const q of[0,1]){const a=x+q*(w/2+2),l=w/2-2;o+=`<rect x="${a}" y="${y}" width="${l}" height="${h}" fill="${K.ve}"/>`;
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){const on=luz&&(i+j+q)%3!==1;o+=`<rect x="${f1(a+9+j*(l-10)/2)}" y="${y+10+i*46}" width="${f1((l-26)/2)}" height="38" fill="${on?"#ffd07a":"#1d3a29"}"/>`}
    for(let yy=y+110;yy<y+h-8;yy+=15)o+=`<rect x="${a+9}" y="${yy}" width="${l-18}" height="9" fill="#214e33"/><rect x="${a+9}" y="${yy}" width="${l-18}" height="3" fill="#5a9c73"/>`}
  return o+`<rect x="${x-22}" y="${y-30}" width="${w+44}" height="20" fill="#e8d6bb"/><rect x="${x-22}" y="${y-12}" width="${w+44}" height="5" fill="#8a4a30"/>`}
function globo(x,y,noite){return(noite?`<circle cx="${x}" cy="${y}" r="78" fill="#ffc85e" opacity=".16"/><circle cx="${x}" cy="${y}" r="50" fill="#ffc85e" opacity=".24"/>`:"")+`<path d="M${x-30} ${y+26}V${y-34}q0 -26 30 -26v22" fill="none" stroke="#241512" stroke-width="7"/><path d="M${x-13} ${y-26}h26l-5 -13h-16z" fill="#241512"/><circle cx="${x}" cy="${y}" r="27" fill="${noite?"#ffdc7c":"#fbf1d4"}"/><circle cx="${x-8}" cy="${y-9}" r="7" fill="#fff" opacity=".85"/>`}
/* casa: beiral, tijolo, vão aceso com lustres, grade e térreo; y = topo do beiral */
function casa(y,id,noite,F=1212){const B=y+66,G=y+330,L=G+206;let o="",t="";
  for(let i=0;i<31;i++)t+=`<path d="M${i*36-8} ${y+44}v-38q18 -14 36 0v38q-18 16 -36 0z" fill="${noite?(i%2?"#5b2d20":"#693526"):(i%2?"#a9573a":"#b96546")}" stroke="${noite?"#331611":"#7e3c27"}" stroke-width="3"/>`;
  o+=`<clipPath id="${id}w"><rect y="${B-20}" width="1080" height="${F-B+20}"/></clipPath><g clip-path="url(#${id}w)"><g transform="translate(0 ${B-20})">${tijolo({h:F-B+20,bw:104,bh:33,j:6,noite,sem:13})}</g>`;
  o+=`<defs><linearGradient id="${id}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${noite?"#7a3417":"#8a5530"}"/><stop offset="1" stop-color="${noite?"#f0a548":"#d99a55"}"/></linearGradient><radialGradient id="${id}h"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient></defs>`;
  o+=`<rect x="304" y="${B+28}" width="472" height="${G-B+190}" fill="#17301f"/><rect x="320" y="${B+44}" width="440" height="${G-B+170}" fill="url(#${id}i)"/>`;
  o+=`<path d="M320 ${B+44}h66v${G-B+170}h-66zM694 ${B+44}h66v${G-B+170}h-66z" fill="${K.ve}"/><path d="M332 ${B+60}h42v96h-42zM706 ${B+60}h42v96h-42z" fill="${noite?"#ffd07a":"#dfeadb"}" opacity=".9"/><path d="M332 ${B+108}h42M353 ${B+60}v96M706 ${B+108}h42M727 ${B+60}v96" stroke="#17301f" stroke-width="5"/>`;
  o+=`<circle cx="470" cy="${B+170}" r="150" fill="url(#${id}h)"/><circle cx="612" cy="${B+170}" r="150" fill="url(#${id}h)"/>`+lustre({cx:470,y:B+40,s:.165,fio:190})+lustre({cx:612,y:B+40,s:.205,fio:120});
  o+=veneziana(74,B+58,158,262,noite)+veneziana(848,B+58,158,262,noite);
  o+=`<rect y="${B-20}" width="1080" height="34" fill="#000" opacity=".28"/></g>`;
  o+=`<path d="M-10 ${y+40}h1100v26h-1100z" fill="${noite?"#2a1512":"#6b3a28"}"/>`+t;
  
  const T=L+44;o+=`<rect y="${T}" width="1080" height="30" fill="#000" opacity=".3"/>`;
  if(F>1300){const Y=T+70,V=Y+176,f=F-96;let p="";
   o+=`<rect y="${f}" width="1080" height="96" fill="${noite?"#3a2a24":"#b9a48c"}"/><rect y="${f}" width="1080" height="9" fill="${noite?"#6a5144":"#e2d2bb"}"/><path d="M180 ${f+9}l-60 87M420 ${f+9}l-20 87M660 ${f+9}l20 87M900 ${f+9}l60 87" stroke="#000" stroke-opacity=".18" stroke-width="4"/>`;
   o+=`<path d="M362 ${f}V${Y+34}q178 -78 356 0V${f}z" fill="#17301f"/><clipPath id="${id}a"><path d="M382 ${V}V${Y+48}q158 -66 316 0V${V}z"/></clipPath><g clip-path="url(#${id}a)"><g transform="translate(382 ${Y})">${vitral(316,190,id+"t",{a:53,b:58,cy:106})}</g></g><path d="M382 ${V}V${Y+48}q158 -66 316 0V${V}z" fill="none" stroke="${K.am}" stroke-width="5"/>`;
   for(const q of[0,1]){const x=q?544:382;p+=`<rect x="${x}" y="${V+14}" width="154" height="${f-V-14}" fill="${K.ve}"/><rect x="${x+20}" y="${V+34}" width="114" height="150" fill="${noite?"#ffd07a":"#dfeadb"}"/><path d="M${x+77} ${V+34}v150M${x+20} ${V+109}h114" stroke="#17301f" stroke-width="7"/><rect x="${x+20}" y="${V+206}" width="114" height="${Math.max(40,f-V-228)}" fill="#255438" stroke="#17301f" stroke-width="5"/><rect x="${x+32}" y="${V+218}" width="90" height="${Math.max(20,f-V-252)}" fill="none" stroke="#4a8f63" stroke-width="4"/>`}
   o+=p+`<circle cx="526" cy="${V+196}" r="8" fill="${K.am}"/><circle cx="554" cy="${V+196}" r="8" fill="${K.am}"/><rect x="340" y="${f-10}" width="400" height="18" fill="#e8d6bb"/>`;
   const pl=(x,l)=>`<rect x="${x+6}" y="${T+46}" width="${l}" height="122" rx="6" fill="#000" opacity=".3"/><rect x="${x}" y="${T+38}" width="${l}" height="122" rx="6" fill="${K.bo}"/><rect x="${x+8}" y="${T+46}" width="${l-16}" height="106" rx="3" fill="none" stroke="${K.am}" stroke-width="3"/>`;
   o+=globo(300,V+40,noite)+globo(780,V+40,noite)+pl(738,322)+logo("creme",757,T+64,284)+pl(20,322)+txt("RUA MATIAS AIRES, 67",{x:181,y:T+58,w:290,z:34,f:A,cor:K.cr,ls:1,max:1}).svg+txt("CONSOLAÇÃO",{x:181,y:T+104,w:290,z:30,f:A,cor:K.am,ls:3,max:1}).svg;
  }else{
  o+=`<path d="M400 ${F}V${T+62}q140 -52 280 0V${F}z" fill="#17301f"/><clipPath id="${id}a"><path d="M416 ${F}V${T+72}q124 -44 248 0V${F}z"/></clipPath><g clip-path="url(#${id}a)"><g transform="translate(416 ${T+30})">${vitral(248,140,id+"t",{a:42,b:46,cy:82})}</g></g>`;
  o+=globo(300,T+72,noite)+globo(780,T+72,noite);
  }
  
  o+=`<rect y="${L}" width="1080" height="16" fill="#f3e4c9"/><rect y="${L+16}" width="1080" height="28" fill="${noite?"#b79a78":"#dcc4a0"}"/><rect y="${L+40}" width="1080" height="5" fill="#5d3324"/>`;
  o+=`<g opacity=".35" transform="translate(7 9)">${grade(-54,1134,G,200,"#1a0c0a","#1a0c0a")}</g>`+grade(-54,1134,G,200,noite?"#e9ad47":"#d9932f",noite?"#ffe0a0":"#f6cf83");
  return o+varal(B-6,1080,46)}
const E={sacada:["Grade da sacada",'0 0 1080 240',()=>grade(20,1060,26,200,"#d9932f","#f6cf83")],lustre:["Lustre",'-20 -10 760 860',()=>lustre({cx:360,fio:120})],vitral:["Vitral",'0 0 900 900',id=>vitral(900,900,id,{a:150,b:150})],losango:["Losango",'0 0 460 600',()=>losango(230,300,214,286,0)],taca:["Losango com taça",'0 0 460 600',()=>losango(230,300,214,286,1)],tijolo:["Parede de tijolo",'0 0 1080 1350',()=>tijolo()],noite:["Tijolo à noite",'0 0 1080 1350',()=>tijolo({noite:1,sem:11})],azulejo:["Azulejo",'0 0 1080 1350',()=>azulejo()],varal:["Varal de luz",'0 0 1080 200',()=>varal(20)]};
let n=0;
const padrao=k=>Object.fromEntries(Object.entries(M[k].c).map(([a,b])=>[a,b[1]]));
const alt=k=>M[k].h||1350;
const svg=(k,t,ver=1,est="")=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 ${alt(k)}" role="img" aria-label="${esc(M[k].n)}"><defs><clipPath id="q${++n}"><path d="M0 0H1080V${alt(k)}H0z"/></clipPath></defs>${est}<g clip-path="url(#q${n})">${M[k].d({...padrao(k),...t},"v"+n,ver)}</g></svg>`;
const elem=k=>{const[,vb,f]=E[k],[,,w,h]=vb.split(" ");return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${f("e"+ ++n)}</svg>`};
const dado=async u=>{const b=await(await fetch(u)).blob();return new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result);f.readAsDataURL(b)})};
let est;
const fontes=(async()=>{const a=[[T,"titulo.woff2"],[A,"apoio.woff2"]].map(([f,u])=>new FontFace(f,`url(${BASE}${u})`));await Promise.all(a.map(f=>f.load().then(x=>document.fonts.add(x))))})();
/* arquivo fechado: letras e logo vão dentro */
async function pronto(k,t){await fontes;est??=(async()=>{IMG.creme=await dado(BASE+"logo-creme.png");IMG.bordo=await dado(BASE+"logo-bordo.png");for(const f of["sacada","sacada-duo"])IMG[f]=await dado(BASE+f+".jpg");
  return`<style>@font-face{font-family:${T};src:url(${(await dado(BASE+"titulo.woff2"))})}@font-face{font-family:${A};src:url(${(await dado(BASE+"apoio.woff2"))})}</style>`})();
  return svg(k,t,0,await est).replace("<svg ",`<svg width="1080" height="${alt(k)}" `)}
const salva=(b,nome)=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)};
async function png(k,t){const s=await pronto(k,t),i=new Image;i.src=URL.createObjectURL(new Blob([s],{type:"image/svg+xml"}));await i.decode();await new Promise(r=>setTimeout(r,250));const c=document.createElement("canvas");c.width=1080;c.height=alt(k);c.getContext("2d").drawImage(i,0,0,1080,alt(k));return new Promise(r=>c.toBlob(r,"image/png"))}
window.VezpaArte={M,E,svg,elem,padrao,fontes,png,pronto,
 baixaPng:async(k,t)=>salva(await png(k,t),`vezpa-${k}.png`),
 baixaElem:k=>salva(new Blob([elem(k)],{type:"image/svg+xml"}),`vezpa-${k}.svg`)};
})();
