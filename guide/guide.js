/* 모아보기는 메인의 찾기 화면 하나로 합쳤다. 예전 주소로 들어오면 같은 조건이 켜진 찾기로 넘긴다. */
(function(){
const page=(location.pathname.split('/').pop()||'index').replace('.html','');
const to={free:'?c=free',closing:'?c=last',apply:'?c=apply'}[page]||'';
const h=decodeURIComponent(location.hash.slice(1));
const age=page==='age'&&/^a[0-3]$/.test(h)?'?age='+h:'',reg=page==='region'&&h.startsWith('r-')&&h!=='r-전국·온라인'?'?age=&reg='+encodeURIComponent(h.slice(2)):'';
location.replace('../index.html'+location.search+'#all'+(to||age||reg));
})();
