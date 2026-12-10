/* 사이트가 얼마나 무거운지 재요: 휴대폰 화면, CPU 4배 느리게 해서 처음 열기, 지도 열기, 지도 끌기의 긴 작업(50ms 넘는 것)을 찍어요.
   준비: 저장소 폴더에서 python3 -m http.server 8765.  쓰는 법: node dev-tools/perf.js
   고치기 전과 후에 같은 숫자를 비교해요. 숫자가 그대로면 고친 게 아니에요. */
/* 사이트 성능 재기: 처음 열 때, 지도 열고 움직일 때, 로드뷰 들어갈 때 */
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
  await p.addInitScript(()=>{localStorage.setItem('cny26.in','1');window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push(Math.round(e.duration)))).observe({type:'longtask',buffered:true})});
  await p.route(/fonts\.|jsdelivr|gstatic|googleapis/,r=>r.abort());
  const cdp=await p.context().newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  const t0=Date.now();await p.goto('http://localhost:8765/#booth',{waitUntil:'load'});const load=Date.now()-t0;
  await p.waitForTimeout(1500);
  const a=await p.evaluate(()=>({lt:window.__lt.slice(),nodes:document.getElementsByTagName('*').length,res:performance.getEntriesByType('resource').reduce((s,r)=>s+(r.transferSize||r.encodedBodySize||0),0)}));
  console.log('load(4x CPU) ms',load,'longtasks',a.lt,'nodes',a.nodes,'bytes',a.res);
  await p.evaluate(()=>window.__lt.length=0);await p.click('[data-view=map]');await p.waitForTimeout(2500);
  console.log('map open longtasks',await p.evaluate(()=>window.__lt.slice()));
  await p.evaluate(()=>window.__lt.length=0);
  const box=await p.locator('#stage').boundingBox().catch(()=>null)||{x:0,y:200,width:390,height:500};
  await p.mouse.move(box.x+200,box.y+250);await p.mouse.down();for(let i=0;i<40;i++){await p.mouse.move(box.x+200-i*4,box.y+250-i*2)}await p.mouse.up();
  console.log('map drag longtasks',await p.evaluate(()=>window.__lt.slice()));
  await b.close();
})();
