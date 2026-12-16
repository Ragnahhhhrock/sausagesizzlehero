import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:process.env.BROWSER||'msedge'})
try{
 const p=await browser.newPage({viewport:{width:1200,height:630}})
 await p.goto(pathToFileURL(process.cwd()+'/public/index.html').href)
 await p.evaluate(async bg=>{
   document.body.innerHTML='<div id="art"><img src="emblem.svg"><h1>SAUSAGE<br>SIZZLE<br><b>HERO</b></h1><div>GRAB THE TONGS. FEED THE CROWD.</div></div>'
   const style=document.createElement('style')
   style.textContent=`body{margin:0;color:white;text-align:left;background:#00392f url("${bg}") center/cover no-repeat;height:100vh}
   #art{position:absolute;left:76px;top:50%;transform:translateY(-50%)}#art img{width:85px;display:block;margin-bottom:14px}
   #art h1{font:800 127px/.86 'Barlow Condensed';display:block;text-align:left;padding:0;border:none;margin:0;letter-spacing:-2px}
   #art b{display:inline-block;background:#d71920;font-weight:800;padding:0 16px 10px 11px;margin-top:12px}
   #art div{font:700 26px 'Barlow Condensed';color:#ffd571;margin-top:21px;letter-spacing:.35px}`
   document.head.append(style)
   const image=new Image();image.src=bg
   await Promise.all([image.decode(),document.images[0].decode(),document.fonts.load('800 127px "Barlow Condensed"'),document.fonts.load('700 26px "Barlow Condensed"')])
   if(!document.fonts.check('800 127px "Barlow Condensed"'))throw Error('Missing font')
 },pathToFileURL(process.cwd()+'/design/social-background.png').href)
 for(const [name,height] of [['open-graph',630],['twitter',600]]){
   await p.setViewportSize({width:1200,height})
   await p.screenshot({path:'public/'+name+'.jpg',quality:92})
 }
 await p.setViewportSize({width:480,height:492})
 await p.evaluate(async()=>{
  document.body.style.cssText='margin:0;background:#00392f'
  document.body.innerHTML='<img style="display:block;width:480px" src="open-graph.jpg"><img style="display:block;width:480px" src="twitter.jpg">'
  await Promise.all([...document.images].map(i=>i.decode()))
 })
 await p.screenshot({path:'design/card-preview.png'})
 await p.evaluate(()=>{document.body.style.background='#005047';document.body.innerHTML='<img src="emblem.svg" style="position:absolute;inset:0;margin:auto;height:84%">';return document.images[0].decode()})
 for(const size of [32,96,180,192,512]){
  await p.setViewportSize({width:size,height:size})
  await p.screenshot({path:'public/icon-'+size+'.png'})
 }
}finally{await browser.close()}
