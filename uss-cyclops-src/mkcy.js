const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file:///home/user/blank-app/uss-cyclops.html?render');await p.waitForTimeout(2500);
await p.evaluate(()=>{tl.time(39.2);document.querySelector('#cap').style.display='none';const NS='http://www.w3.org/2000/svg',st=document.querySelector('#stage'),v=st.querySelector('rect[fill="url(#vg)"]');
 const add=(t,x,y,fs,fill)=>{const e=document.createElementNS(NS,'text');e.setAttribute('x',x);e.setAttribute('y',y);e.setAttribute('text-anchor','middle');e.setAttribute('class','h');e.setAttribute('font-size',fs);e.setAttribute('fill',fill);e.setAttribute('stroke','#000');e.setAttribute('stroke-width',14);e.setAttribute('paint-order','stroke');e.setAttribute('letter-spacing',3);e.textContent=t;st.insertBefore(e,v);};
 add('300 PEOPLE',450,300,140,'#ffffff');add('VANISHED',450,450,150,'#f2c14e');add('NO WRECKAGE.',450,1200,110,'#ff4a4a');add('NO DISTRESS CALL.',450,1330,90,'#ffffff');});
await p.waitForTimeout(300);await p.screenshot({path:'/home/user/blank-app/thumbnails/uss-cyclops-thumb-A.png'});await b.close()})();
