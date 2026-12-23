/* 공연 활동지: 한 장이 SVG 하나(단위 mm, A4)라서 화면에서도 종이에서도 같은 모양이다.
   주소 조건: t=행사 이름, v=장소, g=전시(없으면 공연), p=posters/파일.jpg, e=행사 id(닫을 때 돌아갈 곳) */
(function(){
const q=new URLSearchParams(location.search);
const cut=(s,n)=>(s||'').replace(/\s+/g,' ').trim().slice(0,n);
const full=cut(q.get('t'),90),
 /* 이름이 아주 길면 〈 〉 안의 제목만 종이에 쓴다 */
 title=full.length>34?((full.match(/[〈《]([^〈《〉》]+)[〉》]/)||[])[1]||full):full,venue=cut(q.get('v'),60).replace(/\s*\(.*$/,''),art=q.get('g')==='전시';
const poster=/^(posters|photos)\/[\w.@-]+\.(jpe?g|png|webp)$/i.test(q.get('p')||'')?'../'+q.get('p'):'';
const W=art?'전시':'공연',NM=title?`〈${title}〉`:'';
const K='#171717',Y='#F6C445',O='#EF7D3C',C='#FFF3D3',G='#8b8780';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- 그리기 도구 ---------- */
const cx=document.createElement('canvas').getContext('2d');
const FB='Pretendard,-apple-system,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
const wid=(s,z,j)=>{cx.font=(j?'100px Jua,':'700 100px ')+FB;return cx.measureText(s).width*z/100};
const T=(x,y,s,z,o={})=>`<text x="${x}" y="${y}" font-size="${z}" class="${o.b?'b':'j'}" text-anchor="${o.a||'start'}" fill="${o.f||K}"${o.r?` transform="rotate(${o.r} ${x} ${y})"`:''}>${esc(s)}</text>`;
/* 긴 이름은 줄을 나누고, 그래도 넘치면 글자를 줄인다 */
function wrap(s,w,z,n,j=1,min=2.6){for(;;z-=.2){const L=[];let l='';for(const t of s.split(' ')){const c=l?l+' '+t:t;if(!l||wid(c,z,j)<=w)l=c;else{L.push(l);l=t}}if(l)L.push(l);
 if(L.length<=n&&L.every(x=>wid(x,z,j)<=w))return{L,z};if(z<=min){const M=L.slice(0,n).map(x=>{while(x.length>1&&wid(x,z,j)>w)x=x.slice(0,-1);return x});if(L.length>n)M[n-1]=M[n-1].slice(0,-1)+'…';return{L:M,z}}}}
/* 세로 가운데가 y인 글 상자 */
function TB(x,y,s,w,z,n,o={}){const r=wrap(s,w,z,n,!o.b),h=r.z*1.25;return r.L.map((l,i)=>T(x,+(y+(i-(r.L.length-1)/2)*h+r.z*.35).toFixed(2),l,+r.z.toFixed(2),{a:'middle',...o})).join('')}
const P=(d,f='#fff',w=.7,x='')=>`<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${w}" ${x}/>`;
const R=(x,y,w,h,r=0,f='#fff',s=.7,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${K}" stroke-width="${s}" ${e}/>`;
const Ci=(x,y,r,f='#fff',s=.7)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="${s}"/>`;
const El=(x,y,a,b,f='#fff',s=.7,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${K}" stroke-width="${s}" ${e}/>`;
const Dot=(x,y,r=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/>`;
const L=(a,b,c,d,w=.5,e='')=>`<path d="M${a} ${b}L${c} ${d}" fill="none" stroke="${K}" stroke-width="${w}" ${e}/>`;
const Li=(x,y,w)=>L(x,y,x+w,y,.3,`stroke-dasharray="1.2 1.2"`);
const At=(x,y,s,k=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
const DA='stroke-dasharray="2.4 1.8"';
function star(x,y,r,f='#fff',w=.6){let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r*.48:r;d+=(i?'L':'M')+(x+k*Math.cos(a)).toFixed(2)+' '+(y+k*Math.sin(a)).toFixed(2)}return P(d+'Z',f,w)}
const scis=(x,y,r=0)=>At(x,y,Ci(-3,-1.7,1.5,'#fff',.6)+Ci(-3,1.7,1.5,'#fff',.6)+L(-1.8,-.9,4,1.8,.7)+L(-1.8,.9,4,-1.8,.7),1,r);
/* 얼굴이 있는 작은 별: 활동지 길잡이 */
const buddy=(x,y,k=1,r=0)=>At(x,y,star(0,0,9,Y,.8)+Dot(-2.2,-.6,.7)+Dot(2.2,-.6,.7)+`<path d="M-1.6 1.3Q0 3.2 1.6 1.3" fill="none" stroke="${K}" stroke-width=".6"/>`,k,r);
const head=(t,s)=>buddy(20,19,1)+T(33,18.5,t,9)+T(33,25.6,s,3.7,{b:1,f:'#5c5a55'})+T(150,18.5,'이름',4.4)+L(160,19,200,19,.5);
const foot=`<text x="105" y="291.5" font-size="2.7" class="b" text-anchor="middle" fill="${G}">작은 우주 smalluniverse.co.kr · 자유롭게 인쇄해 쓰셔도 됩니다</text>`;

/* ---------- 동물과 사람 ---------- */
const ears={
 bear:f=>Ci(-8,-9,4,f)+Ci(8,-9,4,f),
 rabbit:f=>El(-4.5,-17,3,9,f,.7,'transform="rotate(-8 -4.5 -17)"')+El(4.5,-17,3,9,f,.7,'transform="rotate(8 4.5 -17)"'),
 cat:f=>P('M-10.5 -4L-10 -15L-2 -10Z',f)+P('M10.5 -4L10 -15L2 -10Z',f),
 kid:()=>'',bun:f=>Ci(0,-13,4.4,f),pig:f=>Ci(-11,2,3.6,f)+Ci(11,2,3.6,f)};
const back=(x,y,k,f='#fff',s=1)=>At(x,y,P('M-17 30C-17 14 -9 10 0 10S17 14 17 30Z',f)+ears[k](f)+Ci(0,0,11,f)+(k==='kid'||k==='bun'||k==='pig'?P('M-10.6 3C-7 6 7 6 10.6 3C10 -14 -10 -14 -10.6 3Z',K):''),s);

/* ---------- 1. 무대(액자) 그리기 ---------- */
function s1(){let s=head(art?'내 그림을 걸어요':'무대를 완성해요',art?'기억에 남는 작품을 그려 걸고, 액자와 관람객도 색칠해 보세요':'가장 기억에 남는 장면을 무대에 그리고, 커튼과 관객도 색칠해 보세요');
 if(art){
  s+=R(10,34,190,250,3,'#fff',.9);for(let x=26;x<200;x+=16)s+=L(x,34,x,215,.15);
  s+=L(105,34,60,52,.4)+L(105,34,150,52,.4)+Dot(105,35,1.2);
  s+=R(28,50,154,122,3,Y,.9);
  for(let i=0;i<15;i++)s+=Ci(35+i*10,56,3.2,'#fff',.5)+Ci(35+i*10,166,3.2,'#fff',.5);
  for(let i=1;i<11;i++)s+=Ci(34,56+i*10,3.2,'#fff',.5)+Ci(176,56+i*10,3.2,'#fff',.5);
  s+=R(42,64,126,94,1,'#fff',.8);
  s+=R(58,178,94,25,2,'#fff',.6)+T(63,186,'작품 제목',3.8)+Li(82,186.5,65)+T(63,196,'만든 사람',3.8)+Li(82,196.5,65);
  s+=P('M10 215H200',"none",.9)+L(10,218,200,218,.4);
 }else{
  s+=R(10,36,190,188,3,'#fff',.9);
  s+=R(38,64,134,140,0,'#fff',.6);
  /* 마루 */
  s+=P('M38 196H172L186 224H24Z','#fff');for(let i=1;i<9;i++)s+=L(38+i*14.9,196,24+i*18,224,.35);
  /* 커튼 */
  for(const m of [1,-1]){let c=P('M10 60H52C54 100 44 128 25 142C33 165 34 198 32 224H10Z',C);
   for(const d of ['M19 60C20 100 19 124 15 142','M28 60C30 98 27 124 19 142','M38 60C40 98 33 126 22 142','M46 60C47 100 37 130 24 142','M17 148C18 175 18 200 17 224','M24 148C26 175 26 200 25 224'])c+=P(d,'none',.45);
   c+=R(9,139,19,7,3.5,Y)+Ci(18,152,3,Y)+P('M15 155L13.6 164H22.4L21 155Z',Y,.6)+L(17,157,16.6,164,.3)+L(19,157,19.4,164,.3);
   s+=m>0?c:`<g transform="translate(210 0) scale(-1 1)">${c}</g>`}
  /* 윗막 */
  let v='M10 38';for(let i=0;i<10;i++)v+=`V72`.replace('V72',i?'':'V72')+`Q${10+i*19+9.5} 88 ${10+(i+1)*19} 72`;
  s+=P(v+'V38Z',C);for(let i=0;i<10;i++)s+=L(19.5+i*19,60,19.5+i*19,77,.4)+(i?L(10+i*19,58,10+i*19,72,.4):'')+Ci(19.5+i*19,81.6,1.5,Y,.5);
  /* 간판 */
  s+=P('M30 36C30 32 34 31 38 31H172C176 31 180 32 180 36V60C180 64 176 65 172 65H38C34 65 30 64 30 60Z',Y,.9)+R(36,37,138,22,3,'#fff',.6);
  for(let i=0;i<20;i++)s+=Ci(36+i*7.26,34,1.25,'#fff',.4)+Ci(36+i*7.26,62,1.25,'#fff',.4);
  s+=NM?TB(105,48,title,130,9,2):TB(105,48,'오늘의 '+W,130,10,1);
 }
 const row=art?[['cat',38,'#fff'],['kid',72,C],['rabbit',106,'#fff'],['bear',140,C],['bun',173,'#fff']]:[['bear',30,'#fff'],['kid',60,C],['rabbit',90,'#fff'],['bun',120,C],['cat',150,'#fff'],['pig',180,C]];
 s+=`<g>`+row.map(([k,x,f])=>back(x,art?249:246,k,f,art?1.15:1)).join('')+`</g>`;
 if(!art){s+=P('M10 270H200V284H10Z',C,.9);for(let i=0;i<6;i++)s+=P(`M${14+i*30.6} 284V268C${14+i*30.6} 262 ${43+i*30.6} 262 ${43+i*30.6} 268V284Z`,Y)+TB(28.5+i*30.6,275,['가','나','다','라','마','바'][i]+'열 '+(i+1),20,4.6,1)}
 else s+=`<rect x="0" y="284.4" width="210" height="13" fill="#fff"/>`;
 return s+foot}

/* ---------- 2. 종이 인형 ---------- */
function s2(){let s=head('종이 인형극',`얼굴을 그리고 색칠한 다음 점선을 따라 오려서 ${W} 이야기를 다시 해 보세요`);
 const legs=P('M-7 -3V6M7 -3V6','none',.8);
 const arm=(f='#fff')=>P('M-11 -27C-18 -24 -20 -17 -19 -12',"none",4.4)+P('M-11 -27C-18 -24 -20 -17 -19 -12',"none",3.1,`style="stroke:${f}"`)+P('M11 -27C18 -24 20 -17 19 -12',"none",4.4)+P('M11 -27C18 -24 20 -17 19 -12',"none",3.1,`style="stroke:${f}"`)+Ci(-19,-11,2.7)+Ci(19,-11,2.7);
 const body=(f='#fff')=>P('M-9 -34H9C13 -24 15 -8 16 4H-16C-15 -8 -13 -24 -9 -34Z',f);
 const face=Ci(0,-47,15);
 const D={
  '주인공':P('M-10 -34C-20 -20 -22 -8 -23 4H23C22 -8 20 -20 10 -34Z',O)+arm()+body()+star(0,-18,6,Y)+face+P('M-15 -48C-17 -66 17 -66 15 -48C10 -55 4 -57 0 -57C-5 -57 -11 -55 -15 -48Z',K)+P('M-9 -35Q0 -29 9 -35L7 -31H-7Z',O),
  '임금님':arm(C)+body(C)+P('M-3.5 -34H3.5V4H-3.5Z','#fff')+[-26,-17,-8].map(y=>Ci(0,y,1.4,Y,.5)).join('')+face+P('M-12 -58L-14 -72L-6 -65L0 -75L6 -65L14 -72L12 -58Q0 -62 -12 -58Z',Y)+Ci(0,-65,1.6,'#fff',.5)+P('M-13 -36Q0 -26 13 -36Q10 -28 0 -28T-13 -36Z'),
  '마법사':arm()+body()+star(-6,-8,3,Y,.5)+star(6,-15,2.6,Y,.5)+star(3,-2,2,Y,.5)+star(-4,-22,2,Y,.5)+face+P('M-19 -55Q0 -63 19 -55Q0 -50 -19 -55Z',C)+P('M-11 -58Q-3 -72 6 -80Q7 -68 11 -58Q0 -62 -11 -58Z',C)+star(2,-65,2.6,Y,.5)+L(20,-4,22.5,-34,1)+star(23,-37,4.5,Y),
  '동물 친구':P('M14 -2C25 -2 21 -24 25 -28','none',4.6)+P('M14 -2C25 -2 21 -24 25 -28','none',3.2,'style="stroke:#fff"')+arm()+body()+El(0,-12,8,11,C,.5)+P('M-14 -52L-14 -68L-3 -61Z')+P('M14 -52L14 -68L3 -61Z')+P('M-11.6 -57L-11.8 -63.5L-6.5 -60.5Z',C,.4)+P('M11.6 -57L11.8 -63.5L6.5 -60.5Z',C,.4)+face+[-1,1].map(m=>L(m*11,-43,m*20,-45,.4)+L(m*11,-41,m*20,-40,.4)).join(''),
  '괴물':P('M-10 -58L-16 -71L-4 -62Z',Y)+P('M10 -58L16 -71L4 -62Z',Y)+P('M-24 4C-22 -10 -27 -16 -22 -26C-24 -40 -18 -62 0 -62S24 -40 22 -26C27 -16 22 -10 24 4L16 -1L8 4L0 -1L-8 4L-16 -1Z',C)+El(0,-43,14,13)+Ci(-14,-18,2.4,O,.5)+Ci(13,-14,3,O,.5)+Ci(4,-20,1.8,O,.5)+Ci(-5,-11,2,O,.5),
  '내가 만드는 인물':arm()+body()+face};
 const names=Object.keys(D);
 names.forEach((n,i)=>{const x=41+(i%3)*64,y=i<3?125:237;
  s+=P(`M${x-30} ${y+4}V${y+20}H${x+30}V${y+4}H${x+27.5}V${y-60}C${x+28} ${y-92} ${x-28} ${y-92} ${x-27.5} ${y-60}V${y+4}Z`,'#fff',.45,DA);
  s+=At(x,y+.4,D[n],.9);s+=L(x-30,y+6,x+30,y+6,.4)+R(x-29.6,y+6.4,9,13.2,0,'#eee',0)+T(x-25.2,y+14.4,'풀칠',2.8,{a:'middle'})+T(x+4,y+15,n,4.8,{a:'middle'})});
 s+=scis(14,37);
 s+=R(10,263,190,22,4,C,.6)+T(16,271.5,'세우는 법',4.8)+T(16,279.5,'이름 띠를 둥글게 말아 풀칠한 곳에 붙이면 혼자 서 있어요.',4,{b:1});
 s+=At(172,280,P('M-9 -2V3Q0 8 9 3V-2Q0 3 -9 -2Z')+El(0,-2,9,2.6)+P('M-5 -1V-8H5V-1Z','#fff',.6)+Ci(0,-11,3.6,'#fff',.6),.9);
 return s+foot}

/* ---------- 3. 이야기 주사위 ---------- */
const ic={
 laugh:Ci(0,0,9,Y)+P('M-5 -2Q-3.5 -5 -2 -2M2 -2Q3.5 -5 5 -2','none',.8)+P('M-5 1.5H5Q4 7 0 7T-5 1.5Z'),
 sound:P('M-9 -3H-5L1 -8V8L-5 3H-9Z',C)+P('M4 -4Q7 0 4 4M7.5 -7Q12.5 0 7.5 7','none',.9),
 mime:Ci(0,-7,3.6,Y)+P('M0 -3V5M0 0L-8 -6M0 0L8 -5M0 5L-5 11M0 5L6 10','none',1.3),
 ghost:P('M-8 9V-1C-8 -11 8 -11 8 -1V9L4 6L0 9L-4 6Z')+Dot(-3,-2,1.2)+Dot(3,-2,1.2)+El(0,3,1.5,2,K),
 book:P('M0 -5C-4 -8 -9 -7 -11 -6V7C-8 6 -3 6 0 8C3 6 8 6 11 7V-6C9 -7 4 -8 0 -5Z',C)+L(0,-5,0,8,.6)+P('M-8 -2H-3M-8 1.5H-3M3 -2H8M3 1.5H8','none',.4),
 heart:P('M0 8C-14 -2 -8 -11 0 -4C8 -11 14 -2 0 8Z',O),
 seat:P('M-6 2V-7Q-6 -9 -4 -9H4Q6 -9 6 -7V2Z',C)+R(-8,1,16,5,2,Y)+L(-6,6,-6,10,.8)+L(6,6,6,10,.8),
 exit:R(-10,-6,20,12,1.5,C)+Ci(-4,-2.8,1.3,K,.1)+P('M-4 -1L-5.2 2L-7.5 4M-5.2 2L-2.5 4M-4 0L-1.5 .8M1 0H7M4.8 -2.2L7 0L4.8 2.2','none',.9),
 curtain:P('M-9 -8H9V-5H-9Z',Y)+P('M-8 -5H0Q-1 3 -6 5V9H-8Z',C)+P('M8 -5H0Q1 3 6 5V9H8Z',C),
 light:P('M-5 -9H5L6.5 -2H-6.5Z',Y)+P('M-5.5 0L-10 9M0 1V10M5.5 0L10 9','none',.7,'stroke-dasharray="1.8 1.4"'),
 speaker:R(-6,-9,12,18,2,C)+Ci(0,-4.5,2.2)+Ci(0,3.5,3.8)+Dot(0,3.5,1.2),
 shirt:P('M-4 -8L-10 -4L-7.5 1L-5.5 0V9H5.5V0L7.5 1L10 -4L4 -8Q0 -4.5 -4 -8Z',O),
 note:P('M-3 6V-8L7 -10V4','none',1.1)+El(-5.4,6,2.8,2.1,K)+El(4.6,4,2.8,2.1,K),
 post:R(-7,-9.5,14,19,1,'#fff')+R(-5,-7.5,10,9,0,C,.5)+star(0,-3,3,Y,.4)+L(-5,4.5,5,4.5,.6)+L(-5,7,2,7,.6),
 circ:Ci(-3,-2,6,C)+Ci(5,4,4,Y),
 cat:At(0,2,ears.cat('#fff')+Ci(0,0,11)+Dot(-4,-1,1)+Dot(4,-1,1)+P('M-3 4Q-1.5 6 0 4Q1.5 6 3 4','none',.7),.75),
 drop:P('M0 -10C6 -2 8 1 8 4A8 7 0 0 1 -8 4C-8 1 -6 -2 0 -10Z',C)+P('M-4.5 4Q-4 7.5 -1 8','none',.7),
 face:R(-8,-9.5,16,19,1,C)+El(0,0,4.8,6)+Dot(-1.8,-1,.6)+Dot(1.8,-1,.6)+P('M-1.6 2.6Q0 4 1.6 2.6','none',.5),
 big:R(-11,-9,22,17,1,Y)+R(-8.5,-6.5,17,12,0)+P('M-8.5 5.5L-3 -1L1 3L4 0L8.5 5.5Z',C,.5),
 small:R(-4,-4,8,7,.6,Y)+R(-2.5,-2.5,5,4,0,'#fff',.5)+P('M-10 -8L-6 -5M10 -8L6 -5M-10 8L-6 5M10 8L6 5','none',.6),
 win:R(-8,-9,16,18,1)+L(0,-9,0,9,.7)+L(-8,0,8,0,.7)+Ci(3.8,-4.6,2,Y,.5),
 tag:R(-10,-6,20,12,1)+L(-7,-2.5,3,-2.5,.8)+L(-7,.5,7,.5,.5)+L(-7,3,5,3,.5),
 huh:Ci(0,0,9,C)+P('M-3 -2.5C-3 -7 3.5 -7 3.5 -2.5C3.5 0 0 0 0 3','none',1.4)+Dot(0,5.6,1)};
function s3(){let s=head('이야기 주사위','색칠해서 접은 다음 온 가족이 번갈아 굴리고, 나온 면에 답해 보세요');
 const F=art?[['laugh','가장 재미있던','작품은?'],['mime','작품 속 모습을','몸으로 따라 하기'],['huh','제일 이상했던','작품은?'],['book','그림 속으로 가면','무엇을 할까요?'],['heart','우리 집에','걸고 싶은 작품은?'],['drop','가장 많이 본','색깔은?']]
  :[['laugh','가장 웃겼던','장면은?'],['mime','인물 한 명을','몸으로 흉내 내기'],['ghost','제일 조마조마한','순간은?'],['book','끝난 다음 날,','무슨 일이 생길까요?'],['heart','친구가 되고 싶은','인물은?'],['sound','기억나는 소리나','노래 들려주기']];
 const a=52,x0=27,y0=36,pos=[[1,0],[0,1],[1,1],[2,1],[1,2],[1,3]];
 const tab=(x,y,d)=>({t:`M${x} ${y}L${x+6} ${y-10}H${x+a-6}L${x+a} ${y}Z`,l:`M${x} ${y}L${x-10} ${y+6}V${y+a-6}L${x} ${y+a}Z`,r:`M${x+a} ${y}L${x+a+10} ${y+6}V${y+a-6}L${x+a} ${y+a}Z`,b:`M${x} ${y+a}L${x+6} ${y+a+10}H${x+a-6}L${x+a} ${y+a}Z`}[d]);
 /* 풀칠 날개: 십자 전개도의 열네 변 가운데 일곱 곳 */
 [[1,0,'l'],[1,0,'r'],[1,2,'l'],[1,2,'r'],[1,3,'l'],[1,3,'r'],[1,3,'b']].forEach(([i,j,d])=>{const X=x0+i*a,Yy=y0+j*a;s+=P(tab(X,Yy,d),'#eee',.6);const c={l:[X-4.6,Yy+a/2,-90],r:[X+a+4.6,Yy+a/2,90],b:[X+a/2,Yy+a+6]}[d];s+=T(c[0],c[1],'풀칠',3.2,{a:'middle',r:c[2]})});
 pos.forEach(([i,j],n)=>{const X=x0+i*a,Yy=y0+j*a,c=X+a/2;s+=R(X,Yy,a,a,0,'#fff',.9)+R(X+2.5,Yy+2.5,a-5,a-5,5,'none',.35,'stroke-dasharray="1 1.4"')+At(c,Yy+18.5,ic[F[n][0]],1.2)+T(c,Yy+37.5,F[n][1],5.2,{a:'middle'})+T(c,Yy+44.3,F[n][2],5.2,{a:'middle'})});
 s+=T(14,150,'접는 법',5.4);['① 바깥 선을 따라 오려요','② 그림이 밖에 오게 접어요','③ 회색 날개에 풀칠해요','④ 상자처럼 붙이면 완성!'].forEach((t,i)=>s+=T(14,158+i*6.6,t,3.9,{b:1}));
 s+=T(147,150,'놀이 방법',5.4);['가장 어린 사람부터 굴려요.','대답하면 별 하나를 칠해요.','별 다섯 개를 먼저 모으면','다음 나들이를 골라요!'].forEach((t,i)=>s+=T(147,158+i*6.6,t,3.9,{b:1}));
 for(let r=0;r<4;r++){const y=199+r*14;s+=Li(147,y+3,16);for(let i=0;i<5;i++)s+=star(168+i*7.2,y,3.3,'#fff',.5)}
 s+=buddy(36,205,1.5,-12)+(NM?TB(41,240,NM,56,5.2,3):'');
 return s+foot}

/* ---------- 4. 꼬마 기자 신문 ---------- */
function s4(){let s=R(9,9,192,274,0,'#fff',1)+R(11,11,188,270,0,'none',.35);
 s+=T(105,30,'꼬마 기자 신문',17,{a:'middle'})+star(27,24,7,Y)+star(183,24,7,Y);
 s+=L(15,36,195,36,.9)+L(15,44,195,44,.4)+T(17,41.6,'20',3.9)+T(34,41.6,'년',3.9)+T(50,41.6,'월',3.9)+T(66,41.6,'일',3.9)+T(105,41.6,W+' 특별호',3.9,{a:'middle'})+T(150,41.6,'기자 이름',3.9)+Li(167,42,27);
 s+=TB(105,51,(NM||'오늘의 '+W)+' 다녀왔습니다',176,6.4,1);
 s+=T(17,64,'큰 제목',4.6)+T(32,64,'신문을 읽고 싶어지게 한 줄로 써 보세요',3.4,{b:1,f:'#5c5a55'})+R(15,67,180,17,2,C,.6);
 s+=R(15,88,112,78,1,'#fff',.8)+P('M15 95V88H22M120 88H127V95M127 159V166H120M22 166H15V159','none',1.8)+T(19,95,'현장 그림',4.6)+T(37,95,'기자가 본 장면을 그려요',3.4,{b:1,f:'#5c5a55'})+T(17,172,'그림 설명',3.8)+Li(33,172.5,94);
 s+=T(132,93,'무슨 일이 있었나요?',4.6);['누가','어디서','무엇을','왜','그래서'].forEach((t,i)=>{const y=102+i*15;s+=R(132,y-4.6,13.5,6.4,3.2,Y,.45)+T(138.7,y,t,3.6,{a:'middle'})+Li(148,y+1,47)+Li(132,y+8,63)});
 s+=L(15,178,195,178,.7);
 s+=T(17,186,'단독 인터뷰',5)+T(42,186,'같이 간 사람에게 물어보세요',3.4,{b:1,f:'#5c5a55'});
 [['어느 장면이 제일 좋았나요?','어느 작품이 제일 좋았나요?'],['저랑 또 보러 갈 건가요?','저랑 또 보러 갈 건가요?']].forEach((t,i)=>{const y=195+i*21;s+=Ci(20,y-1.2,3,Y,.5)+T(20,y,'문',3.4,{a:'middle'})+T(26,y,t[+art],4)+Ci(20,y+7,3,'#fff',.5)+T(20,y+8.2,'답',3.4,{a:'middle'})+Li(26,y+8.8,78)+Li(26,y+15,78)});
 s+=L(108,182,108,232,.4)+T(112,186,'오늘의 마음 날씨',5)+T(148,186,'동그라미 하세요',3.4,{b:1,f:'#5c5a55'});
 const cl='M-7 4C-12 4 -12 -3 -7 -3C-6 -9 4 -9 5 -3C11 -4 11 4 6 4Z';
 const rays=[...Array(8)].map((_,i)=>L(0,-7.4,0,-10,.9,`transform="rotate(${i*45})"`)).join('');
 [[Ci(0,0,5.6,Y)+rays,'신나요'],[P(cl),'편안해요'],[P(cl)+P('M-5 7L-6 10M0 7L-1 10M5 7L4 10','none',.9),'뭉클해요'],[P(cl,'#ddd')+P('M1 3L-3 8H1L-1 13L5 6.5H1.5L4 3Z',Y,.5),'깜짝이야']].forEach(([g,t],i)=>s+=At(121+i*21.5,200,g,.85)+T(121+i*21.5,217,t,3.8,{a:'middle'}));
 s+=T(112,228,'기자의 별점',4.4);for(let i=0;i<5;i++)s+=star(142+i*11,226.4,4.8);
 s+=L(15,236,195,236,.7)+T(17,243.5,'네 칸 만화',5)+T(40,243.5,'이야기를 네 장면으로 줄여 보세요',3.4,{b:1,f:'#5c5a55'});
 for(let i=0;i<4;i++)s+=R(15+i*45.5,247,43.5,31,1,'#fff',.8)+Ci(19+i*45.5,251,2.5,Y,.45)+T(19+i*45.5,252.3,i+1,3.6,{a:'middle'});
 return s+`<text x="105" y="289" font-size="2.7" class="b" text-anchor="middle" fill="${G}">작은 우주 smalluniverse.co.kr · 자유롭게 인쇄해 쓰셔도 됩니다</text>`}

/* ---------- 5. 접어 만드는 여덟 쪽 책 (가로 297×210) ---------- */
function s5(){const w=74.25,h=105,c=w/2,box=(y,b)=>R(8,y,w-16,b,2,'#fff',.5);
 const pg=(n,t,b)=>T(c,16,t,5.2,{a:'middle'})+b+(n>1&&n<8?T(c,h-6,n,3.2,{a:'middle',f:G}):'');
 const p={
 1:R(6,6,w-12,h-12,3,C,.8)+R(8.5,8.5,w-17,h-17,2,'none',.35)+TB(c,24,title||'내가 본 '+W,w-24,8,3)+buddy(c,53,1.5)+T(c,75,'이야기책',6.4,{a:'middle'})+T(14,88,'글·그림',3.8)+Li(28,88.5,32),
 2:pg(2,art?'이런 곳에 갔어요':'여기는 어디일까요?',box(21,58)+T(9,87,'이곳은',3.8)+Li(21,87.5,44)+Li(9,94,56)),
 3:pg(3,art?'이 작품을 만났어요':'주인공을 소개합니다',Ci(c,47,24)+T(9,81,'이름은',3.8)+Li(21,81.5,44)+T(9,90,'좋아하는 것은',3.8)+Li(33,90.5,32)),
 4:pg(4,art?'가까이 가서 보니':'그런데 어느 날!',P('M8 24L14 21L20 25L28 21L36 25L44 21L52 25L60 21L66 25V73L60 77L52 73L44 77L36 73L28 77L20 73L14 77L8 73Z','#fff',.6)+Li(9,86,56)+Li(9,94,56)),
 5:pg(5,'두근두근',box(21,46)+T(9,74.5,'두근거린 만큼 칠해요',3.6)+[0,1,2,3,4].map(i=>At(14+i*11.5,82,P('M0 8C-14 -2 -8 -11 0 -4C8 -11 14 -2 0 8Z'),.45)).join('')+Li(9,94,56)),
 6:pg(6,art?'작품이 말을 한다면':'그래서 어떻게 됐을까요?',P('M12 21H62Q66 21 66 25V48Q66 52 62 52H34L24 60L26 52H12Q8 52 8 48V25Q8 21 12 21Z','#fff',.6)+box(62,32)),
 7:pg(7,art?'나라면 이렇게 만들래요':'내가 바꾼 마지막 장면',box(21,64)+Li(9,94,56)),
 8:R(6,6,w-12,h-12,3,'#fff',.8)+T(c,17,'가족의 추천사',4.6,{a:'middle'})+Li(12,26,w-24)+Li(12,33,w-24)+T(12,43,'책값',4.4)+T(23,43,'뽀뽀',4.4)+Li(33,43.5,10)+T(45,43,'번',4.4)
   +[0,1.2,3,3.9,5.4,7.4,8.2,9.8,11].map((x,i)=>L(52+x,37,52+x,44,i%3?.4:.9)).join('')
   +L(12,50,w-12,50,.3)+T(12,56.5,'접는 법',4)+['① 점선을 모두 접었다 펴요','② 짧은 쪽끼리 반으로 접어','    굵은 선만 오린 뒤 펴요','③ 가로로 길게 접고 양 끝을','    밀어 모아 책처럼 덮어요'].map((t,i)=>T(12,62.6+i*5.2,t.trim(),3.3,{b:1}).replace(`x="12"`,`x="${/^ /.test(t)?15.6:12}"`)).join('')+`<text x="${c}" y="95" font-size="2.5" class="b" text-anchor="middle" fill="${G}">작은 우주 smalluniverse.co.kr</text>`};
 let s='';[6,7,8,1].forEach((n,i)=>s+=`<g transform="translate(${i*w} ${h})">${p[n]}</g>`);
 [5,4,3,2].forEach((n,i)=>s+=`<g transform="translate(${(i+1)*w} ${h}) rotate(180)">${p[n]}</g>`);
 for(let i=1;i<4;i++)s+=L(i*w,0,i*w,210,.35,DA);
 s+=L(0,h,w,h,.35,DA)+L(3*w,h,297,h,.35,DA)+L(w,h,3*w,h,1.1)+scis(w+3,h);
 return s}

/* ---------- 6. 빙고와 기념 티켓 ---------- */
function s6(){let s=head(art?'미술관 탐험 빙고':'공연장 탐험 빙고',art?'조용히 찾아보고 동그라미! 한 줄을 다 채우면 빙고예요':'시작하기 전과 끝난 다음에 찾아보세요. 한 줄을 다 채우면 빙고예요');
 const B=art?[['circ','동그란 모양'],['cat','동물'],['drop','파란색'],['face','사람 얼굴'],['big','제일 큰 작품'],['small','제일 작은 작품'],['tag','작품 이름표'],['win','창문'],['huh','아주 이상한 것']]
  :[['exit','비상구 표시'],['seat','내 자리 번호'],['curtain','무대 커튼'],['light','반짝이는 조명'],['laugh','크게 웃는 사람'],['speaker','스피커'],['shirt','빨간 옷 입은 사람'],['note','신나는 노래'],['post','공연 포스터']];
 B.forEach(([k,t],i)=>{const x=24+(i%3)*54.6,y=34+Math.floor(i/3)*45;s+=R(x,y,52.8,43,5,i%2?'#fff':C,.8)+At(x+26.4,y+18,ic[k],1.25)+T(x+26.4,y+38,t,5,{a:'middle'})});
 s+=T(14,181,'오려서 간직하는 기념 티켓',6)+T(84,181,'뒷면에 오늘 이야기를 한 줄 써 두세요',3.5,{b:1,f:'#5c5a55'});
 const y=186,H=94;
 s+=P(`M10 ${y}H200V${y+H/2-6}A6 6 0 0 0 200 ${y+H/2+6}V${y+H}H10V${y+H/2+6}A6 6 0 0 0 10 ${y+H/2-6}Z`,'#fff',.6,DA);
 s+=scis(192,y,180)+R(18,y+5,126,H-10,3,Y,.8)+R(21,y+8,120,H-16,2,'#fff',.5);
 s+=poster?R(25,y+12,48,H-24,1,C,.6)+`<image href="${esc(poster)}" x="25" y="${y+12}" width="48" height="${H-24}" preserveAspectRatio="xMidYMid meet"/>`+R(25,y+12,48,H-24,1,'none',.6)
  :R(25,y+12,48,H-24,1,'#fff',.6)+T(49,y+19,'포스터를 그려요',3.8,{a:'middle'});
 s+=TB(107,y+25,title||'오늘의 '+W,62,7.4,3)+L(78,y+39,136,y+39,.4);
 s+=(venue?TB(107,y+46,venue,60,4,2,{b:1}):T(78,y+47,'장소',4)+Li(88,y+47.5,48));
 s+=T(78,y+59,'날짜',4)+Li(88,y+59.5,48)+T(78,y+68,'함께',4)+Li(88,y+68.5,48);
 for(let i=0;i<5;i++)s+=star(87+i*10,y+78,4.3);
 s+=L(150,y+3,150,y+H-3,.7,'stroke-dasharray=".1 2.6" stroke-linecap="round"');
 s+=T(174,y+16,'입장권',7,{a:'middle'})+buddy(174,y+34,1.25,8)+T(157,y+56,art?'관람객':'좌석',4)+Li(171,y+56.5,21)+T(174,y+70,'오늘의',4.4,{a:'middle'})+T(174,y+76.5,'꼬마 '+(art?'관람객':'관객'),5,{a:'middle'})+T(174,y+85,'작은 우주',3.4,{a:'middle',f:G});
 return s+foot}

/* ---------- 화면 ---------- */
const S=[
 {f:s1,n:art?'내 그림을 걸어요':'무대를 완성해요',d:art?'빈 액자에 그림을 그리고 색칠합니다.':'빈 무대에 장면을 그리고 커튼과 관객을 색칠합니다.',m:'색연필',a:'ko el',g:'3세부터'},
 {f:s2,n:'종이 인형극',d:'인형 여섯 개의 얼굴을 그리고 오려 세웁니다.',m:'가위, 풀, 색연필',a:'ko el',g:'4세부터'},
 {f:s6,n:art?'미술관 탐험 빙고와 기념 티켓':'공연장 탐험 빙고와 기념 티켓',d:'가져가서 찾아보고, 다녀와서 티켓을 만듭니다.',m:'연필, 가위',a:'ko el',g:'4세부터'},
 {f:s3,n:'이야기 주사위',d:'접어서 굴리며 온 가족이 이야기를 나눕니다.',m:'가위, 풀',a:'ko el',g:'5세부터'},
 {f:s5,n:'접어 만드는 여덟 쪽 책',d:'한 장을 접으면 내가 쓴 작은 책이 됩니다.',m:'가위, 색연필',a:'el',g:'7세부터',l:1},
 {f:s4,n:'꼬마 기자 신문',d:'기자가 되어 기사와 인터뷰, 네 칸 만화를 채웁니다.',m:'연필, 색연필',a:'el',g:'초등'}];
const $=s=>document.querySelector(s),box=$('#sheets');
if(full){$('#t').textContent=`〈${full}〉 활동지`;document.title=`〈${full}〉`+' 활동지 | 작은 우주'}else if(art)$('#t').textContent='전시 활동지';
function draw(){box.innerHTML=S.map((x,i)=>`<article data-a="${x.a}" class="${x.l?'land':''}"><div class="paper"><svg viewBox="0 0 ${x.l?'297 210':'210 297'}" role="img" aria-label="${esc(x.n)} 미리보기" stroke-linejoin="round" stroke-linecap="round">${x.f()}</svg></div><div class="cap"><h2>${esc(x.n)}</h2><p>${esc(x.d)}</p><p class="m"><b>${x.g}</b> 준비물: ${x.m}</p><button type="button" class="pr" data-i="${i}">이 장 인쇄하기</button></div></article>`).join('');show(cur)}
let cur='all';
function show(v){cur=v;let n=0;box.querySelectorAll('article').forEach(a=>{const h=v!=='all'&&!a.dataset.a.split(' ').includes(v)||v==='ko'&&a.dataset.a==='el';a.hidden=h;n+=!h});
 document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));$('#all').textContent=n+'장 모두 인쇄하기'}
/* 포스터가 다 받아진 다음 인쇄 창을 연다 */
async function go(i){const A=[...box.querySelectorAll('article')];A.forEach((a,j)=>a.classList.toggle('skip',i!=null&&i!==j));
 if(poster){const m=new Image();m.src=poster;try{await m.decode()}catch(_){}}window.print()}
addEventListener('afterprint',()=>box.querySelectorAll('.skip').forEach(a=>a.classList.remove('skip')));
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v)show(b.dataset.v);else if(b.id==='all')go();else if(b.dataset.i)go(+b.dataset.i)});
/* 닫기: 들어온 화면으로 돌아간다. 주소로 바로 들어왔으면 그 행사(없으면 첫 화면)를 연다 */
function leave(){let from='';try{from=new URL(document.referrer).origin}catch(_){}
 if(from===location.origin&&history.length>1)history.back();else location.href='../index.html'+(q.get('e')?'#e='+encodeURIComponent(q.get('e')):'')}
document.querySelectorAll('.x').forEach(b=>b.addEventListener('click',leave));addEventListener('keydown',e=>{if(e.key==='Escape')leave()});
draw();if(document.fonts&&document.fonts.load)document.fonts.load('20px Jua','가').then(draw,()=>{});
})();
