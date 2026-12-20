const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});
await p.goto('file:///home/user/blank-app/lockdown.html?render');await p.waitForTimeout(2500);
await p.evaluate(()=>{tl.time(116.1);document.querySelectorAll('svg text').forEach(t=>{const r=t.getBoundingClientRect();if(r.top<300)t.style.display='none'});
 const NS='http://www.w3.org/2000/svg',st=document.querySelector('svg');const g=document.createElementNS(NS,'g');st.appendChild(g);
 g.innerHTML=`<rect width="900" height="440" fill="#000" opacity=".5"/><text x="450" y="210" text-anchor="middle" class="bang" font-size="170" fill="#e02020" stroke="#000" stroke-width="14" paint-order="stroke" letter-spacing="4">LOCKDOWN</text><text x="450" y="330" text-anchor="middle" class="bang" font-size="62" fill="#fff" stroke="#000" stroke-width="10" paint-order="stroke">DON'T OPEN THE DOOR</text>`;});
await p.waitForTimeout(500);await p.screenshot({path:'/home/user/blank-app/thumbnails/lockdown-thumb-A.png'});await b.close()})();
