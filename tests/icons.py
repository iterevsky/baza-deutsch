"""Оптическая и геометрическая проверка иконок в Chromium. python icons.py сайт папка-результатов"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os,hashlib,base64
site=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
images={p.name:'data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode() for p in (site/'icons').glob('*.png')}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 p=b.new_page(offline=True,viewport={'width':856,'height':540},device_scale_factor=1)
 p.set_content('''<!doctype html><meta charset="utf-8"><style>
 body{font:16px Arial;background:#fcf8ee;margin:0;color:#113d34;padding:29px 34px}
 h1{font:32px Georgia;margin:4px 0 12px}h2{font:16px Arial;margin:0 0 10px;color:#924025}
 section{display:grid;grid-template-columns:repeat(4,1fr);align-items:center;gap:8px;text-align:center}
 figcaption{margin-top:12px;font-size:14px}figure{margin:0;}div{height:140px;display:flex;align-items:center;justify-content:center}
 .bar{border-top:1px solid #bcb298;padding-top:12px;margin-top:20px}
 .crop{image-rendering:pixelated}
 </style><h2>БАЗА. DEUTSCH &nbsp; · &nbsp; 1.4.2</h2><h1>Значок под маской</h1><section id="a"></section><h2 class="bar">Вкладка браузера и домашний экран</h2><section id="b"></section>''')
 result=p.evaluate("""async images=>{
 const all={}, sizes={},fig=(id,c,caption)=>{
 let f=document.createElement('figure'),w=document.createElement('div'),l=document.createElement('figcaption')
 w.append(c);l.textContent=caption;f.append(w,l);document.getElementById(id).append(f)}
 for(const [name,bytes] of Object.entries(images)){
  let im=new Image();im.src=bytes;await im.decode()
  all[name]=im;sizes[name]=[im.naturalWidth,im.naturalHeight]
 }
 function canvas(im){
  const c=document.createElement('canvas');c.width=c.height=im.naturalWidth
  c.getContext('2d').drawImage(im,0,0);return c
 }
 const pic=all['maskable-512.png'],source=canvas(pic)
 function pixels(c){return c.getContext('2d').getImageData(0,0,512,512).data}
 const start=pixels(source),mark=[]
 let max=0,transparent=0
 for(let i=0;i<512*512;i++){
   if(start[4*i+3]!==255)transparent++
   if(start[4*i]>85){
    mark.push(i);const dist=Math.hypot(i%512+.5-256,Math.floor(i/512)+.5-256);max=Math.max(max,dist)
   }
 }
 let loss={}
 for(const mask of ['Исходник','Круг','Скругление','Радиус 40%']){
  let c=canvas(pic),ctx=c.getContext('2d')
  if(mask!=='Исходник'){
   ctx.globalCompositeOperation='destination-in';ctx.beginPath()
   if(mask==='Скругление')ctx.roundRect(0,0,512,512,136)
   else ctx.arc(256,256,mask==='Круг'?256:512*.4,0,Math.PI*2)
   ctx.fill()
  }
  const d=pixels(c)
  loss[mask]=mark.filter(i=>d[4*i+3]!==255).length
  c.style.width='138px';c.style.height='138px'
  fig('a',c,mask)
 }
 let mini={}
 for(const [name,label,scale] of [['favicon-16.png','16 px',16],['favicon-32.png','32 px',32],['favicon-16.png','16 px · увеличение ×8',128],['apple-touch-icon.png','Apple Touch · 180 px',126]]){
  let c=canvas(all[name]);c.style.width=scale+'px';c.style.height=scale+'px'
  if(scale===128)c.className='crop'
  if(scale<40){
   let d=c.getContext('2d').getImageData(0,0,scale,scale).data
   const n=Array.from(d).filter((x,i)=>i%4===0&&x>164).length
   mini[name]=n
  }
  fig('b',c,label)
 }
 return {sizes,mark:mark.length,max,percent:max/512*100,transparent,loss,mini}
}""",images)
 p.screenshot(path=out/'icons.png',full_page=True)
 assert result['sizes']=={k:[n,n]for k,n in [('192.png',192),('512.png',512),('maskable-512.png',512),('favicon-16.png',16),('favicon-32.png',32),('apple-touch-icon.png',180)]}
 assert result['transparent']==0 and not any(result['loss'].values()) and 10000<result['mark'] and result['percent']<40
 assert result['mini']['favicon-16.png']>=30
 print(b.version,'Положение маски проверено по альфа-каналу после отсечения в canvas.')
 print('Светлый знак и красная закладка выделены по красному каналу > 85. Остальные пиксели тёмно-зелёного фона не учитываются.')
 print(json.dumps(result,ensure_ascii=False,indent=2))
 b.close()
