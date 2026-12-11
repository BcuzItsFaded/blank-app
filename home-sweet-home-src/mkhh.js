const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file:///home/user/blank-app/home-sweet-home.html?render');await p.waitForTimeout(2500);
await p.evaluate(()=>{tl.time(50.2);document.querySelectorAll('text[paint-order]').forEach(e=>e.style.display='none');
 const NS='http://www.w3.org/2000/svg',st=document.querySelector('#stage'),fade=document.querySelector('#fade');
 const ins=(h)=>{const g=document.createElementNS(NS,'g');g.innerHTML=h;st.insertBefore(g,fade);return g;};
 ins('<defs><radialGradient id="rg9"><stop offset="0" stop-color="#ff2a2a" stop-opacity=".75"/><stop offset="1" stop-color="#ff2a2a" stop-opacity="0"/></radialGradient></defs><rect width="900" height="1600" fill="#000" opacity=".25"/><circle cx="450" cy="640" r="420" fill="url(#rg9)"/>'+
  '<g transform="translate(450,640) scale(2.6)"><rect x="-70" y="-84" width="140" height="170" rx="22" fill="#10161e" stroke="#6a1a1a" stroke-width="6"/><circle r="54" cy="-6" fill="#2a0608" stroke="#ff3a3a" stroke-width="7"/><path d="M-30 -32 L-10 -22 M30 -32 L10 -22" stroke="#ff3a3a" stroke-width="6" stroke-linecap="round"/><rect x="-26" y="-20" width="14" height="20" rx="4" fill="#ff6a6a"/><rect x="12" y="-20" width="14" height="20" rx="4" fill="#ff6a6a"/><path d="M-30 26 Q0 0 30 26" stroke="#ff3a3a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="0" cy="66" r="5" fill="#ff3a3a"/></g>');
 const add=(t,x,y,fs,fill,sw,rot=0)=>{const e=document.createElementNS(NS,'text');e.setAttribute('x',x);e.setAttribute('y',y);e.setAttribute('text-anchor','middle');e.setAttribute('class','bang');e.setAttribute('font-size',fs);e.setAttribute('fill',fill);e.setAttribute('stroke','#000');e.setAttribute('stroke-width',sw);e.setAttribute('paint-order','stroke');e.setAttribute('transform','rotate('+rot+' '+x+' '+y+')');e.textContent=t;st.insertBefore(e,fade);};
 add('MY HOUSE',450,170,150,'#ffffff',22,-3);add('LOCKED US IN',450,300,110,'#7ae8ff',18,-3);
 add('…AND ATE',450,1425,105,'#ffd23f',18,3);add('THE DOG',450,1565,150,'#ff2a2a',22,3);
 st.style.filter='saturate(1.3) contrast(1.12) brightness(1.2)';});
await p.waitForTimeout(300);
await p.screenshot({path:'/home/user/blank-app/thumbnails/home-sweet-home-thumb-A.png'});await b.close()})();
