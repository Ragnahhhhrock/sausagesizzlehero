import assert from 'node:assert/strict'
import fs from 'node:fs'
const site='https://sausagesizzlehero.com/'
const base=process.env.GAME_URL||'http://127.0.0.1:8789/'
for(const path of ['arcade','arcade.html','classic','classic/','classic/index.html']){
 const res=await fetch(base+path)
 assert.equal(res.url,base)
}
for(const path of ['']){
 const res=await fetch(base+path,{headers:{'User-Agent':'Twitterbot/1.0'}})
 assert.equal(res.status,200)
 const html=await res.text()
 assert.ok(html.includes('<link rel="canonical" href="'+site+path+'"'))
 assert.ok(!html.includes('Sausage Sizzle Hero ?'))
 for(const tag of ['og:title','og:url','og:image','twitter:card','twitter:image','description']){
  assert.equal(html.split('="'+tag+'"').length,2,tag)
 }
 if(!path)assert.equal(JSON.parse(html.split('application/ld+json">')[1].split('</script>')[0])['@type'],'VideoGame')
 console.log('Metadata OK',site+path)
}
for(const path of ['open-graph.jpg','twitter.jpg','robots.txt','sitemap.xml','site.webmanifest','icon-180.png','icon-192.png','icon-512.png','favicon.ico','emblem.svg']){
 const res=await fetch(base+path)
 const type=res.headers.get('content-type')
 assert.equal(res.status,200)
 assert.ok(!type.includes('html'))
 const bytes=Buffer.from(await res.arrayBuffer())
 assert.ok(bytes.equals(fs.readFileSync('public/'+path)),path)
 if(path.endsWith('.jpg')){
  const offset=bytes.indexOf(Buffer.from([255,192]))
  assert.equal(bytes.readUInt16BE(offset+7),1200)
  assert.equal(bytes.readUInt16BE(offset+5),path.startsWith('twitter')?600:630)
 }
 console.log(path,type)
}
assert.equal((await fetch(base+'missing-page-check')).status,404)
console.log('404 OK')
