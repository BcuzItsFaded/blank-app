const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});
await p.goto('file:///home/user/blank-app/revolution-of-the-dead.html?render');await p.waitForTimeout(2500);
await p.evaluate(()=>{tl.time(100.6);document.querySelectorAll('#s5 text.bang').forEach(t=>{ if(t.closest('g[opacity]')) t.style.display='none'});
 const NS='http://www.w3.org/2000/svg',st=document.querySelector('#stage')||document.querySelector('svg');const g=document.createElementNS(NS,'g');st.appendChild(g);
 g.innerHTML=`<rect width="900" height="330" fill="#000" opacity=".55"/><rect x="0" y="0" width="300" height="16" fill="#1d3f8f"/><rect x="300" y="0" width="300" height="16" fill="#fff"/><rect x="600" y="0" width="300" height="16" fill="#c81e1e"/>
 <text x="450" y="200" text-anchor="middle" class="bang" font-size="150" fill="#c0181e" stroke="#000" stroke-width="14" paint-order="stroke" letter-spacing="4">THE DEAD</text>
 <text x="450" y="300" text-anchor="middle" class="bang" font-size="80" fill="#f2efe8" stroke="#000" stroke-width="10" paint-order="stroke" letter-spacing="3">CAME BACK</text>
 <text x="450" y="1480" text-anchor="middle" class="bang" font-size="66" fill="#d8ff6a" stroke="#000" stroke-width="10" paint-order="stroke">FOR THE ONES WHO SIGNED</text>`;});
await p.waitForTimeout(400);await p.screenshot({path:'/home/user/blank-app/thumbnails/revolution-of-the-dead-thumb-A.png'});await b.close()})();
