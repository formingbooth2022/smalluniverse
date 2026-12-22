/* 모아보기 목록을 이번 호 데이터로 그린다. 호가 바뀌면 메인과 같은 규칙으로 저절로 따라간다.
   HTML에 들어 있는 목록은 자료를 불러오지 못했을 때 보이는 예비본이다. */
(function(){
const page=(location.pathname.split('/').pop()||'index').replace('.html','')||'index';
const main=document.querySelector('main');if(!main)return;
const REG=['서울','경기','인천','부산','대구','광주·전남','대전','울산','세종','강원','충북','충남','전북','경북','경남','제주','전국·온라인'];
const AGES=[['a0','영유아 0–4세'],['a1','유치 5–7세'],['a2','초등'],['a3','중학']];
const DOW='일월화수목금토';
const now=new Date(Date.now()+9*3600e3).toISOString(),TD=now.slice(0,10),NOW=now.slice(0,16).replace('T',' ');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=n=>Math.round((new Date(n)-new Date(TD))/864e5);
const p2=n=>String(n).padStart(2,'0');
const reg=e=>e.r||'전국·온라인';
/* index.html의 pickIssue와 같은 규칙 */
function pickIssue(I){const L=(I.issues||[]).filter(x=>x.ev>0),q=new URLSearchParams(location.search).get('no');
 if(q&&L.some(x=>x.no===q))return q;
 const k=new Date(Date.now()+9*3600e3);k.setUTCDate(k.getUTCDate()-1);const t=k.toISOString().slice(0,10);
 const n=L.filter(x=>x.date>=t).sort((a,b)=>a.date<b.date?-1:1)[0];return n?n.no:(L.length?L[L.length-1].no:I.current)}
/* 신청 기간 문장에서 시작·마감 뽑기. 둘째 날짜에 연도가 없으면 시작 연도를 쓴다 */
function span(e){const m=[...(e.apply||'').split(/\(추첨|· 시작일/)[0].matchAll(/(?:(\d{4})-)?(\d{1,2})-(\d{1,2})(?:\s+(\d{1,2}):(\d{2}))?/g)];if(!m.length||!m[0][1])return {};
 const f=(x,y)=>({d:`${y}-${p2(x[2])}-${p2(x[3])}`,h:x[4],mi:x[5]});
 const a=f(m[0],m[0][1]);if(!m[1])return /~\s*$|부터/.test(e.apply)?{st:a}:/^\s*(~|마감)/.test(e.apply)?{en:a}:{st:a};
 let y=+(m[1][1]||m[0][1]);let b=f(m[1],y);if(!m[1][1]&&b.d<a.d)b=f(m[1],y+1);return {st:a,en:b}}
function state(e){if(/예약마감|접수종료|예약일시중지/.test(e.st||''))return 'end';if(e.ongoing)return 'ongo';const s=span(e);
 if(s.en){const h=s.en.h&&!(+s.en.h===0&&+s.en.mi<=2)?` ${p2(s.en.h)}:${s.en.mi}`:' 23:59';if(s.en.d+h<NOW)return 'end'}
 if(s.st&&s.st.d+` ${p2(s.st.h||0)}:${s.st.mi||'00'}`>NOW)return 'pre';return s.st||s.en?'on':'q'}
function md(d,iss){const [y,m,x]=d.split('-');return `${y!==iss.slice(0,4)?y+'.':''}${+m}.${+x}`}
function applyText(e,iss){if(e.ongoing)return '상시 예약';const s=span(e);if(!s.st&&!s.en)return e.apply||'';
 const f=x=>{const h=+x.h,mi=+x.mi,skip=x.h==null||(h===0&&mi<=2)||(h===23&&mi===59);return md(x.d,iss)+`(${DOW[new Date(x.d).getUTCDay()]})`+(skip?'':` ${h}시${mi>1?' '+mi+'분':''}`)};
 return (s.st?f(s.st):'')+(s.en?' ~ '+f(s.en):s.st?'부터':'')+(/선착순/.test(e.apply)?' (선착순)':/추첨/.test(e.apply)?' (추첨)':'')}
function when(e,iss){if(e.kind==='참여·모집')return '신청 '+applyText(e,iss);if((e.t||[]).length)return e.t.join(', ');
 if(!e.sd)return '';return e.ed&&e.ed!==e.sd?md(e.sd,iss)+'~'+md(e.ed,iss):md(e.sd,iss)}
function li(e,i,iss){const ap=e.kind==='참여·모집',s=ap&&!e.ongoing?span(e):{};
 let dd='';if(ap&&s.en&&state(e)==='on'){const n=day(s.en.d);dd=n<=0?'오늘 마감':'마감 D-'+n}else if(state(e)==='pre'&&ap){const n=day(s.st.d);dd=n<=0?'오늘 시작':n===1?'내일 시작':n+'일 뒤 시작'}
 const place=[e.c||(e.r&&e.r!=='전국·온라인'?e.r:''),e.v].filter(Boolean).join(' ');
 const sm=[e.g,place,when(e,iss),e.free?'무료':e.p,e.a||((e.agel||[]).length?'추천 '+e.agel.join('·'):'')].map(x=>String(x||'').trim()).filter(Boolean).join(' · ');
 return `<li data-r="${esc(reg(e))}"><span class="n">${p2(i+1)}</span><span><b>${dd?`<em class="dd${/오늘 마감|D-[1-3]$/.test(dd)?' hot':''}">${dd}</em>`:''}${ap?'<i class="tag ap">신청</i>':''}<a href="../index.html#e=${encodeURIComponent(e.id)}">${esc(e.n)}</a></b><small>${esc(sm)}</small></span></li>`}
const ul=(L,iss)=>`<ul class="ev">${L.map((e,i)=>li(e,i,iss)).join('')}</ul>`;
const cnt=n=>`<span class="cnt">${n}</span>`;
function byRegion(L,iss){const G=[...REG,...new Set(L.map(reg).filter(r=>!REG.includes(r)))].map(r=>[r,L.filter(e=>reg(e)===r)]).filter(g=>g[1].length);
 return `<nav class="toc">${G.map(([r,x])=>`<a href="#r-${esc(r)}">${esc(r)} ${cnt(x.length)}</a>`).join('')}</nav>`+G.map(([r,x])=>`<h2 class="rg" id="r-${esc(r)}">${esc(r)} ${cnt(x.length)}</h2>${ul(x,iss)}`).join('')}
function draw(D){const iss=D.date,ALL=D.ev.filter(e=>e.kind!=='참여·모집'||state(e)!=='end').filter(e=>e.kind==='참여·모집'||!e.ed||e.ed>=TD);
 const sun=new Date(new Date(iss).getTime()+864e5).toISOString().slice(0,10),ord={on:0,pre:1,q:2,ongo:3};
 const key=e=>{const s=span(e),k=state(e);return k==='on'?(s.en?s.en.d+(s.en.h?p2(s.en.h):'24'):'9'):s.st?s.st.d:'9'};
 const sets={age:ALL.filter(e=>(e.ages||[]).length),region:ALL,free:ALL.filter(e=>e.free),
  closing:ALL.filter(e=>e.kind==='관람'&&e.sd&&e.ed&&e.sd<e.ed&&(e.ed===iss||e.ed===sun)),
  apply:ALL.filter(e=>e.kind==='참여·모집').sort((a,b)=>ord[state(a)]-ord[state(b)]||key(a).localeCompare(key(b)))};
 main.querySelector('.kick').textContent='모아보기 · '+D.no;
 const d=iss.split('-'),nt=main.querySelector('.nt');nt.textContent=nt.textContent.replace(/^\d+월 \d+일/,`${+d[1]}월 ${+d[2]}일`);
 if(page==='index'){main.querySelector('.dek').textContent=`아이와 갈 곳 ${ALL.length}곳을 상황별로 묶었다.`;
  main.querySelectorAll('.cards a').forEach(a=>{const s=sets[a.getAttribute('href').replace('.html','')];if(s)a.querySelector('.cnt').textContent=s.length});return}
 const L=sets[page];if(!L)return;main.querySelector('h1 .cnt').textContent=L.length;
 while(nt.nextSibling)nt.nextSibling.remove();
 const none='<p class="nt">이번 주에는 해당하는 곳이 없다.</p>';
 if(!L.length){nt.insertAdjacentHTML('afterend',none);return}
 if(page==='age')nt.insertAdjacentHTML('afterend',`<nav class="toc">${AGES.map(([k,l])=>`<a href="#${k}">${l}</a>`).join('')}</nav>`+AGES.map(([k,l])=>{const x=L.filter(e=>e.ages.includes(k));return `<h2 class="rg" id="${k}">${l} ${cnt(x.length)}</h2>${x.length?ul(x,iss):none}`}).join(''));
 else if(page==='apply'){const rs=REG.map(r=>[r,L.filter(e=>reg(e)===r).length]).filter(x=>x[1]);
  nt.insertAdjacentHTML('afterend',`<nav class="toc apf"><button type="button" data-f="" aria-pressed="true">전체 ${cnt(L.length)}</button>${rs.map(([r,n])=>`<button type="button" data-f="${esc(r)}" aria-pressed="false">${esc(r)} ${cnt(n)}</button>`).join('')}</nav>`+ul(L,iss))}
 else nt.insertAdjacentHTML('afterend',byRegion(L,iss))}
function regionFilter(){const box=main.querySelector('.apf');if(!box)return;
 const go=v=>{let k=0;box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===v));main.querySelectorAll('.ev li').forEach(x=>{x.hidden=!!v&&x.dataset.r!==v;if(!x.hidden)x.querySelector('.n').textContent=p2(++k)})};
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.f)});
 try{const r=(localStorage.getItem('su_reg')||'').split(':')[0];if(r&&[...box.children].some(b=>b.dataset.f===r))go(r)}catch(_){}}
const get=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()});
get('../data/issues.json').then(I=>get(`../data/all_${pickIssue(I)}.json`)).then(D=>{draw(D);regionFilter();
 if(location.hash&&scrollY<5){const t=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t)t.scrollIntoView()}
}).catch(e=>{console.error('guide',e);regionFilter()});
})();
