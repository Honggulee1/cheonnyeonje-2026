/* 학교 입체 그림을 브라우저 없이 그려서 PNG 로 저장해요 (map-tools/campus.html 을 Playwright 로 열어요).
   준비: 저장소 폴더에서 python3 -m http.server 8765, 아무 폴더에서 npm i three@0.160.0 playwright
   쓰는 법: THREE_DIR=그폴더/node_modules/three/ node dev-tools/render-campus.js 'w=3200&spp=96' campus.png
   빠른 확인은 'w=1600&spp=8' (몇 초). 다 그리면 index.html 의 IMG 에 넣을 투영 값도 찍어 줘요. */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const CDN=process.env.THREE_DIR||'node_modules/three/';
(async()=>{
  const [q,out]=process.argv.slice(2);
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:1200,height:900}});
  await p.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',r=>{const rel=r.request().url().split('three@0.160.0/')[1];r.fulfill({path:path.join(CDN,rel),contentType:'application/javascript'})});
  p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});
  await p.goto('http://localhost:8765/map-tools/campus.html?'+q);
  await p.waitForFunction('window.DONE===true',null,{timeout:1500000,polling:2000});
  console.log(await p.$eval('#st',e=>e.textContent));console.log(await p.$eval('#pj',e=>e.textContent));
  const d=await p.$eval('#c',c=>c.toDataURL('image/png'));fs.writeFileSync(out,Buffer.from(d.split(',')[1],'base64'));
  await b.close();
})();
