/* 화면 사진 찍기: 공연 순서(데스크톱·휴대폰), 부스 지도의 "지도"(휴대폰·데스크톱). 로그인 화면은 건너뛰어요.
   준비: 저장소 폴더에서 python3 -m http.server 8765.  쓰는 법: node dev-tools/shots.js  → 지금 폴더에 PNG 가 생겨요 */
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();
  const errs=[];
  async function shot(url,vp,out,fn){const p=await b.newPage({viewport:vp,deviceScaleFactor:1});await p.addInitScript(()=>{try{sessionStorage.setItem('cny26.demo.user',JSON.stringify({email:'demo@sshs.hs.kr',name:'데모'}));localStorage.setItem('cny26.in','1')}catch(e){}});p.on('pageerror',e=>errs.push(out+': '+e.message));
    await p.route(/fonts\.|jsdelivr|gstatic|googleapis/,r=>r.abort());
    await p.goto('http://localhost:8765/'+url);await p.waitForTimeout(1500);if(fn)await fn(p);await p.screenshot({path:out});await p.close()}
    await shot('?live=demo&now=1605#show',{width:1366,height:900},'s_desk.png');
  await shot('?live=demo&now=1605#show',{width:390,height:664},'s_phone.png');
  await shot('#booth',{width:390,height:844},'m_phone.png',async p=>{await p.click('[data-view=map]');await p.waitForTimeout(3500)});
  await shot('#booth',{width:1366,height:820},'m_desk.png',async p=>{await p.click('[data-view=map]');await p.waitForTimeout(3500)});
  console.log(errs.join('\n')||'no errors');await b.close();
})();
