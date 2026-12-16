const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});
await p.goto('file:///home/user/blank-app/secret-wars-1984.html?render');await p.waitForTimeout(2500);
await p.evaluate(()=>{tl.time(54.7);const sc=document.querySelector('#s2');sc.lastChild.style.display='none';
 sc.querySelectorAll('.face').forEach(f=>{const g=f.closest('g[opacity]');if(g)g.style.display='none'});
 sc.querySelectorAll('text').forEach(t=>{if(/BILLION|RUMBLE|GRRR/.test(t.textContent)){const g=t.closest('g[opacity]');if(g)g.style.display='none'}});
 const NS='http://www.w3.org/2000/svg',st=document.querySelector('#stage');const g=document.createElementNS(NS,'g');st.appendChild(g);
 g.innerHTML=`<rect width="900" height="430" fill="#000" opacity=".55"/><rect y="0" width="900" height="16" fill="#d4141c"/>
 <text x="458" y="236" text-anchor="middle" class="bang" font-size="178" fill="#000" letter-spacing="3" transform="rotate(-3 450 200)">SECRET WARS</text>
 <text x="450" y="224" text-anchor="middle" class="bang" font-size="178" fill="#ffd21f" stroke="#0b0b12" stroke-width="14" paint-order="stroke" letter-spacing="3" transform="rotate(-3 450 200)">SECRET WARS</text>
 <text x="450" y="355" text-anchor="middle" class="bang" font-size="100" fill="#fff" stroke="#0b0b12" stroke-width="12" paint-order="stroke" letter-spacing="6">1984 EXPLAINED</text>`;});
await p.waitForTimeout(500);await p.screenshot({path:'/home/user/blank-app/thumbnails/secret-wars-1984-thumb-A.png'});await b.close()})();
