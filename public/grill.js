function makeGrill(T){
 const renderer=new T.WebGLRenderer({antialias:true})
 renderer.setSize(800,472,false)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,400/236,1,2000)
 cam.position.set(0,288,258);cam.lookAt(0,0,0);cam.updateMatrixWorld()
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
 function at(x,y){
   ray.setFromCamera({x:x/200-1,y:1-y/118},cam)
   return ray.ray.intersectPlane(plane,new T.Vector3())
 }
 scene.add(new T.HemisphereLight(0xfff4dd,0x804734,1.6))
 const sun=new T.DirectionalLight(0xffe0ba,2.5)
 sun.position.set(-3,5,-3);scene.add(sun)
 function mesh(shape,color,parent=scene){
   const m=new T.Mesh(shape,new T.MeshPhongMaterial({color,shininess:36,specular:0x555555}))
   parent.add(m);return m
 }
 function box(x,y,z,w,h,d,color,parent){
   const m=mesh(new T.BoxGeometry(w,h,d),color,parent)
   m.position.set(x,y,z);return m
 }
 const surface=box(0,-6,0,660,12,560,0x343940)
 const c=document.createElement('canvas');c.width=c.height=512
 const g=c.getContext('2d');g.fillStyle='#ddd';g.fillRect(0,0,512,512)
 for(let i=0;i<24000;i++){
   g.fillStyle=i%2?'#ffffff44':'#00000033'
   g.fillRect(Math.random()*512,Math.random()*512,Math.random()*6,1)
 }
 surface.material.map=new T.CanvasTexture(c)
 for(const x of [-255,255,99])box(x,4,0,6,10,500,0x9cafbb)
 for(const z of [at(200,7).z,at(200,232).z])box(0,3,z,620,9,7,0xc1cbd0)
 const meat=new T.CapsuleGeometry(12,74,10,24)
 meat.rotateZ(Math.PI/2)
 const v=meat.attributes.position
 for(let i=0;i<v.count;i++)v.setZ(i,v.getZ(i)-.003*v.getX(i)**2)
 meat.computeVertexNormals()
 const items=Array.from({length:8},(_,i)=>{
   const pos=at(80+i%2*134,32+55*Math.floor(i/2))
   const scale=pos.distanceTo(cam.position)/390
   const body=mesh(meat,0xdb7351)
   body.position.copy(pos);body.scale.setScalar(scale)
   const shadow=mesh(new T.CircleGeometry(1,32),0x11100e)
   shadow.rotation.x=-Math.PI/2;shadow.scale.set(53*scale,16*scale,1)
   shadow.position.copy(pos);shadow.position.y=.4
   for(let k=-2;k<=2;k++){
     const ring=mesh(new T.TorusGeometry(11.9,1.1,6,24),0x602614,body)
     ring.position.set(k*14,0,-.003*(k*14)**2);ring.rotation.y=1.45
   }
   return {body,shadow}
 })
 const tool=new T.Group();scene.add(tool)
 for(const side of [-1,1]){
   const arm=new T.Group();tool.add(arm);arm.rotation.y=side*.13
   box(0,0,-74,5,6,150,0xb7c8ce,arm)
   box(0,0,-34,8,9,62,0x16252b,arm)
   const end=mesh(new T.SphereGeometry(1,18,12),0xbfcad2,arm)
   end.scale.set(4,7,18);end.position.z=-155
 }
 let last=null
 return (ctx,G,L)=>{
   if(renderer.getContext().isContextLost())return false
   const key=G.snags.map(s=>s?[s.top|0,s.bot|0,s.burnt,s.flip].join():'.').join('|')
   if(key!==last){
     last=key;tool.visible=false
     items.forEach(({body,shadow},i)=>{
       const s=G.snags[i];body.visible=shadow.visible=!!s;if(!s)return
       const f=s.flip>0?1-s.flip/.3:1
       body.rotation.x=f*Math.PI
       body.position.y=12*body.scale.x+Math.sin(f*Math.PI)*24
       body.material.color.set(0xff907a).lerp(new T.Color(0x8b2909),Math.min(1,(s.top+s.bot*.35)/85))
       if(s.burnt)body.material.color.set(0x231612)
       body.children.forEach(m=>m.visible=s.top>32||s.burnt)
       if(s.flip>0){
         tool.visible=true;tool.rotation.y=.46
         tool.position.copy(body.position).add(new T.Vector3(72,9,142))
       }
     })
     renderer.render(scene,cam)
     cache.getContext('2d').drawImage(renderer.domElement,0,0)
   }
   ctx.drawImage(cache,0,L.plate.y,400,236);return true
 }
}
const cache=document.createElement('canvas')
cache.width=800;cache.height=472
