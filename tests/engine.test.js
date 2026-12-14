// Run: node tests/engine.test.js
const assert=require('assert'),fs=require('fs');
const src=fs.readFileSync(__dirname+'/../index.html','utf8').split('//<engine>')[1].split('//</engine>')[0];
const {createEngine,stream,CS,MINY}=new Function(src+';return{createEngine,stream,CS,MINY}')();
const edits=new Map([['15,2,0',7],['16,2,0',8],['-1,3,-1',7]]);
const e=createEngine(12345,0,edits);
assert.deepStrictEqual(e.mesh(2,-3),createEngine(12345,0,edits).mesh(2,-3));
assert.deepStrictEqual(e.entities(5,5),createEngine(12345,0).entities(5,5));
assert.notDeepStrictEqual(e.mesh(0,0),createEngine(999,0).mesh(0,0));
// Greedy area must equal brute-force exposed faces: covers culling and seams.
let quads=0,faces=0,time=0;
for(let cx=-2;cx<2;cx++)for(let cz=-2;cz<2;cz++){
 const t=performance.now(),q=e.mesh(cx,cz);time+=performance.now()-t;let n=0;
 for(let x=cx*CS;x<cx*CS+CS;x++)for(let z=cz*CS;z<cz*CS+CS;z++)for(let y=MINY;y<8;y++)if(e.get(x,y,z))
  for(const [a,b,c] of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])if(!e.get(x+a,y+b,z+c)&&y+b>=MINY)n++;
 assert.strictEqual(q.reduce((s,f)=>s+f.area,0),n);quads+=q.length;faces+=n}
// Collision: land on terrain, then a wall blocks walking.
const p={x:.5,y:8,z:.5};let vy=0;for(let i=0;i<200;i++)vy=e.move(p,0,0,vy,.02).vy;
assert.strictEqual(p.y,e.height(0,0));
for(let y=p.y;y<p.y+3;y++)edits.set('2,'+y+',0',7);
for(let i=0;i<100;i++)vy=e.move(p,.05,0,vy,.02).vy;assert(p.x<1.71);
// Streaming while travelling.
const L=new Map();let loads=0,unloads=0,max=0;
for(let c=0;c<200;c++){stream(L,c>>2,0,(cx,cz)=>(loads++,{cx,cz}),()=>unloads++,2);max=Math.max(max,L.size)}
assert(unloads>0&&max<=81&&loads-unloads===L.size);
console.log(`PASS  faces ${faces} -> quads ${quads}; mesh ${(time/16).toFixed(2)} ms/chunk; peak chunks ${max}; loads ${loads}, unloads ${unloads}`);
const d=createEngine(5,0,new Map(),true);let n=0;for(let x=-8;x<200;x++)for(let z=0;z<96;z++)if(d.dungeonAt(x,z)&&d.get(x,1,z))n++;
assert(n>40);d.edits.set('0,-2,0',-1);assert.strictEqual(d.get(0,-2,0),0);console.log('PASS  dungeons and block removal');
