const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});
await p.goto('file:///home/user/blank-app/secret-wars-explained.html?render');await p.waitForTimeout(2500);
await p.evaluate(()=>{tl.time(42.2);document.querySelectorAll('#s2 text').forEach(t=>{if(/GOD EMPEROR|Doctor Doom|DOCTOR DOOM/i.test(t.textContent)){const g=t.closest('g[opacity]');if(g)g.style.display='none'}});
 document.querySelectorAll('#s2 > g:last-child text').forEach(t=>t.style.display='none');
 const NS='http://www.w3.org/2000/svg',st=document.querySelector('svg');const g=document.createElementNS(NS,'g');st.appendChild(g);
 g.innerHTML=`<rect width="900" height="470" fill="#000" opacity=".5"/><text x="450" y="230" text-anchor="middle" class="bang" font-size="150" fill="#f2c14e" stroke="#000" stroke-width="14" paint-order="stroke" letter-spacing="4">SECRET WARS</text><text x="450" y="360" text-anchor="middle" class="bang" font-size="84" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke" letter-spacing="4">EXPLAINED</text><text x="450" y="1540" text-anchor="middle" class="bang" font-size="70" fill="#fff" stroke="#000" stroke-width="10" paint-order="stroke">1984 → 2015 → 2025</text>`;});
await p.waitForTimeout(500);await p.screenshot({path:'/home/user/blank-app/thumbnails/secret-wars-explained-thumb-A.png'});await b.close()})();
