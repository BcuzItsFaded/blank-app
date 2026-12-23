import re
P='/tmp/claude-0/-home-user-blank-app/c15e2725-c5bf-5392-a358-6ecb73b129ca/scratchpad/nvv/'
g=open(P+'gx.js').read(); s=open(P+'s.js').read()
def line(name,new):
    global g; i=g.index('  const '+name+' = '); j=g.index('\n',i); g=g[:i]+new+g[j:]
F='#7c82a4'; FD='#4c5070'; FL='#a9aec8'
HAT='''<g transform="rotate(-9 0 -50)"><g transform="translate(30,-22) scale(.72)">${QUILL(26, 92, '#f0e8d4')}</g><path d="M-33 -52 Q-30 -92 -46 -128 Q-18 -146 6 -132 Q30 -146 50 -122 Q34 -92 36 -52Z" fill="#1d6a68" stroke="#000" stroke-width="5" stroke-linejoin="round"/><path d="M14 -134 Q34 -142 50 -122 Q34 -92 36 -52 H18 Q22 -96 14 -134Z" fill="#000" opacity=".32"/><path d="M-34 -58 Q-33 -68 -34 -78 Q2 -66 36 -78 Q35 -66 36 -56 Q0 -44 -34 -58Z" fill="#c89a3a" stroke="#000" stroke-width="4" stroke-linejoin="round"/><path d="M-20 -118 l20 -4 l4 20 l-21 4Z" fill="#3a8a80" stroke="#000" stroke-width="2.6"/><path d="M-24 -112 h7 M-22 -103 h7 M-1 -118 h7 M1 -108 h7" stroke="#f0e8d4" stroke-width="2"/><path d="M-64 -46 Q-60 -62 -34 -56 Q2 -44 38 -56 Q62 -64 68 -50 Q40 -30 0 -32 Q-40 -30 -64 -46Z" fill="#1d6a68" stroke="#000" stroke-width="5" stroke-linejoin="round"/><path d="M-54 -46 Q0 -28 56 -48" stroke="#4aa49a" stroke-width="3" fill="none" opacity=".7"/></g>'''
line('MASK','  const MASK = `<path d="M-46 -20 L-74 -66 L-62 -62 L-60 -74 L-18 -48Z" fill="%s" stroke="#000" stroke-width="5" stroke-linejoin="round"/><path d="M-46 -30 L-62 -56 L-34 -44Z" fill="#c88a9a"/><path d="M46 -20 L70 -76 L18 -48Z" fill="%s" stroke="#000" stroke-width="5" stroke-linejoin="round"/><path d="M46 -32 L61 -62 L32 -46Z" fill="#c88a9a"/><path d="M0 -56 Q36 -56 45 -22 L60 -8 L48 0 L58 16 L42 20 Q30 50 0 53 Q-30 50 -42 20 L-58 16 L-48 0 L-60 -8 L-45 -22 Q-36 -56 0 -56Z" fill="%s" stroke="#000" stroke-width="5" stroke-linejoin="round"/><path d="M6 -56 Q36 -56 45 -22 L60 -8 L48 0 L58 16 L42 20 Q30 50 4 53 Q30 10 6 -56Z" fill="#000" opacity=".22"/><path d="M-34 14 Q-18 -2 0 6 Q18 -2 34 14 Q28 46 0 49 Q-28 46 -34 14Z" fill="%s"/><path d="M-9 -36 L-6 -25 M0 -36 V-23 M9 -36 L6 -25 M-54 -6 L-42 -5 M-52 14 L-41 10 M54 -6 L42 -5 M52 14 L41 10" stroke="%s" stroke-width="4.6" stroke-linecap="round"/>%s`;'%(F,F,F,FL,FD,HAT))
g=g.replace('stroke="#4c5070" stroke-width="4.6"','stroke="#3a3e5c" stroke-width="4.6"')
line('VEYES','''  const VEYES = `<g class="eyes">${[-17, 17].map(a => `<ellipse cx="${a}" cy="-12" rx="13.5" ry="13.5" fill="#000" transform="rotate(${a > 0 ? -14 : 14} ${a} -12)"/><path d="M${a - 11} -12 Q${a} -${a ? 28 : 0} ${a + 11} -12 Q${a} 4 ${a - 11} -12Z" fill="#ffd23a"/><g class="pu"><ellipse cx="${a}" cy="-12" rx="2.8" ry="7.4" fill="#000"/><circle cx="${a + 3.6}" cy="-15.5" r="1.8" fill="#fff"/></g>`).join('')}</g><path d="M-6 3 H6 L0 10Z" fill="#c85a78" stroke="#000" stroke-width="2.6" stroke-linejoin="round"/><path d="M-26 13 L-70 6 M-26 18 L-72 20 M-25 23 L-66 34 M26 13 L70 6 M26 18 L72 20 M25 23 L66 34" stroke="#e8eaf4" stroke-width="1.9" stroke-linecap="round"/>`;''')
line('VMTH','''  const VMTH = `<g class="mS"><path d="M-37 12 Q-20 22 0 17 Q20 22 37 11 Q26 45 0 46 Q-26 45 -37 12Z" fill="#f0e8d0" stroke="#000" stroke-width="3.6" stroke-linejoin="round"/><path d="M-33 21 L-27 28 L-21 21 L-14 31 L-7 22 L0 31 L7 22 L14 31 L21 21 L27 28 L33 20" stroke="#000" stroke-width="2.6" fill="none" stroke-linejoin="round" transform="translate(0,3)"/></g><g class="mF" opacity="0"><path d="M0 11 V20 M-25 38 Q0 14 25 37" fill="none" stroke="#000" stroke-width="4.6" stroke-linecap="round"/></g><g class="mO" opacity="0"><path d="M-33 13 Q0 24 33 12 Q22 49 0 49 Q-22 49 -33 13Z" fill="#2a1030" stroke="#000" stroke-width="3.6" stroke-linejoin="round"/><path d="M-28 16 L-23 27 L-17 19 L-11 26 L-5 20 L0 26 L5 20 L11 26 L17 19 L23 27 L28 16 Q0 24 -28 16Z" fill="#f0e8d0"/><path d="M-14 43 Q0 33 14 42 Q0 50 -14 43Z" fill="#c85a78"/></g>`;''')
def G(a,b,n=0):
    global g; assert a in g,a[:80]; g=g.replace(a,b) if n==0 else g.replace(a,b,n)
# furry paws + tail
G('stroke="#f4f0e6" stroke-width="5" stroke-linecap="round"/>`).join(\'\')}</g></g></g>`;','stroke="%s" stroke-width="6" stroke-linecap="round"/>`).join(\'\')}</g></g></g>`;'%F,1)
TAIL='<path d="M50 -60 Q124 -40 128 -140 Q130 -215 108 -266 Q90 -318 122 -350" stroke="#000" stroke-width="29" fill="none" stroke-linecap="round"/><path d="M50 -60 Q124 -40 128 -140 Q130 -215 108 -266 Q90 -318 122 -350" stroke="%s" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M116 -92 l18 6 M118 -136 h19 M116 -184 l19 -3 M108 -228 l18 -8 M94 -280 l19 -3" stroke="#3a3e5c" stroke-width="7"/>'%F
G('<g class="bob"><g class="br">${VARM(-1)}<path','<g class="bob"><g class="vt">'+TAIL+'</g><g class="br">${VARM(-1)}<path',1)
G("    tl.fromTo(c.br, { rotation: -.8, svgOrigin: '0 0' }","    tl.fromTo(q('.vt'), { rotation: -7, svgOrigin: '50 -60' }, { rotation: 9, duration: 1.5, repeat: rp(1.5), ...O, svgOrigin: '50 -60' }, w0);\n    tl.fromTo(c.br, { rotation: -.8, svgOrigin: '0 0' }",1)
i=g.index('  const VMINI = '); k=g.index('<path d="M-44 -330',i); g=g[:k]+TAIL+g[k:]
open(P+'gx.js','w').write(g)
i=s.index('<path d="M-29 14 Q-2 50 31 10'); 
SM='${/<g class="mS">.*?<\\/g>/.exec(VMTH)[0]}'
s=re.sub(r'<path d="M-29 14 Q-2 50 31 10[^>]*/>',lambda m:SM,s)
a='translate(62,-60) scale(.6)'; assert a in s; s=s.replace(a,'translate(62,-46) scale(.46)')
for x,n in ((969,985),(1056,1072)):
    a='M%d 300 q16 -14 32 0 q-16 14 -32 0Z'%x; assert a in s,a; s=s.replace(a,'M%d 274 q12 26 0 52 q-12 -26 0 -52Z'%n)
a='M${x - 34} 214 q34 -34 68 0 q-34 34 -68 0Z'; assert a in s; s=s.replace(a,'M${x} 150 q30 64 0 128 q-30 -64 0 -128Z')
for a,b in (("vsay(v3, '3c');","vsay(v3, '3c'); v3.pos.querySelector('.vt').style.display = 'none';"),("const dr = html(g, '<g></g>').firstChild;","const dr = html(g, '<g></g>').firstChild; g.insertBefore(dr.parentNode, bt.pos.parentNode);")):
    assert a in s,a; s=s.replace(a,b,1)
open(P+'s.js','w').write(s)
