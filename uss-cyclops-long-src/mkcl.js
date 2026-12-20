const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5});
await p.goto('file:///home/user/blank-app/uss-cyclops-long.html?render');await p.waitForTimeout(2500);
await p.evaluate(()=>{tl.time(118);document.querySelector('#cap').style.display='none';
 const NS='http://www.w3.org/2000/svg',st=document.querySelector('#stage'),sc=document.querySelector('#scenes');
 sc.style.opacity=.45;
 const g=document.createElementNS(NS,'g');st.appendChild(g);
 g.innerHTML=`<rect width="1600" height="900" fill="url(#vg)"/>
 <rect y="682" width="1600" height="340" fill="#030a12" opacity=".75"/>
 <g transform="translate(1310,575) scale(1.35)" style="filter:brightness(0) drop-shadow(0 0 18px rgba(120,190,255,.55))"><use href="#ship"/></g>
 <text x="60" y="330" class="h" font-size="250" fill="#fff" stroke="#000" stroke-width="16" paint-order="stroke" letter-spacing="8">NO</text>
 <text x="60" y="560" class="h" font-size="250" fill="#ff3b3b" stroke="#000" stroke-width="16" paint-order="stroke" letter-spacing="8">TRACE</text>
 <text x="66" y="650" class="h" font-size="62" fill="#f2c14e" stroke="#000" stroke-width="10" paint-order="stroke" letter-spacing="4">USS CYCLOPS · 1918 · 300 LOST</text>`;});
await p.waitForTimeout(400);await p.screenshot({path:'/home/user/blank-app/thumbnails/uss-cyclops-long-thumb-A.png'});await b.close()})();
