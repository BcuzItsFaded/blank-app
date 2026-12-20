const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});
await p.goto('file:///home/user/blank-app/revolution-of-the-dead-part-2.html?render');await p.waitForTimeout(2500);
await p.evaluate(()=>{tl.time(32.6);document.querySelectorAll('#s2 text.bang').forEach(t=>{ if(t.closest('g[opacity]')) t.style.display='none'});
 document.querySelectorAll('#s2 rect[fill="#5a0c10"]').forEach(r=>{r.parentNode.style.display='none'}); 
 const NS='http://www.w3.org/2000/svg',st=document.querySelector('#stage')||document.querySelector('svg');const g=document.createElementNS(NS,'g');st.appendChild(g);
 g.innerHTML=`<rect width="900" height="360" fill="#000" opacity=".6"/><rect x="0" y="0" width="300" height="16" fill="#1d3f8f"/><rect x="300" y="0" width="300" height="16" fill="#fff"/><rect x="600" y="0" width="300" height="16" fill="#c81e1e"/>
 <text x="450" y="190" text-anchor="middle" class="bang" font-size="150" fill="#d0101a" stroke="#000" stroke-width="14" paint-order="stroke" letter-spacing="4">OFF WITH</text>
 <text x="450" y="320" text-anchor="middle" class="bang" font-size="150" fill="#f2efe8" stroke="#000" stroke-width="14" paint-order="stroke" letter-spacing="4">THEIR HEADS</text>
 <text x="450" y="1490" text-anchor="middle" class="bang" font-size="70" fill="#d8ff6a" stroke="#000" stroke-width="10" paint-order="stroke">THEY KEEP WALKING · PART 2</text>`;});
await p.waitForTimeout(400);await p.screenshot({path:'/home/user/blank-app/thumbnails/revolution-of-the-dead-part-2-thumb-A.png'});await b.close()})();
