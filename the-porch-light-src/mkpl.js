const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file:///home/user/blank-app/the-porch-light.html?render');await p.waitForTimeout(2500);
await p.evaluate(()=>{tl.time(101.3);document.querySelectorAll('text[paint-order]').forEach(e=>e.style.display='none');
 const NS='http://www.w3.org/2000/svg',st=document.querySelector('#stage');
 const add=(t,y,fs,fill,sw)=>{const e=document.createElementNS(NS,'text');e.setAttribute('x',450);e.setAttribute('y',y);e.setAttribute('text-anchor','middle');e.setAttribute('class','bang');e.setAttribute('font-size',fs);e.setAttribute('fill',fill);e.setAttribute('stroke','#000');e.setAttribute('stroke-width',sw);e.setAttribute('paint-order','stroke');e.textContent=t;st.insertBefore(e,document.querySelector('#fade'));};
 add('THE PORCH',250,170,'#ffe9b0',22);add('LIGHT',410,190,'#ffd23f',22);add('36TH TIME…',1330,120,'#ff3a3a',20);add('BACK IN TEN MINUTES',1460,72,'#fff',14);});
await p.waitForTimeout(300);
await p.screenshot({path:'/home/user/blank-app/thumbnails/the-porch-light-thumb-A.png'});await b.close()})();
