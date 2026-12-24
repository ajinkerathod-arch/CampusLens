import test from 'node:test';import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';import {makeD1} from '../scripts/local-d1.mjs';
const db=makeD1(),env={DB:db,ADMIN_EMAIL:'admin@sites.test'};
async function api(path,method='GET',body,person='admin'){
 const headers=new Headers({'Content-Type':'application/json','Origin':'https://campuslens.test'});
 if(person){headers.set('oai-authenticated-user-id',person);headers.set('oai-authenticated-user-email',person+'@sites.test')}
 const r=await worker.fetch(new Request('https://campuslens.test/api/'+path,{method,headers,body:body?JSON.stringify(body):undefined}),env,{});
 return {status:r.status,body:await r.json()}
}
test('actual API: auth, admin demo seed, onboarding, durable saves, isolation, notifications, real listing verification and metrics',async()=>{
 assert.equal((await api('bootstrap','GET',null,null)).status,401);
 let r=await api('bootstrap');assert.equal(r.status,200);assert.equal(r.body.isAdmin,true);
 assert.equal((await api('admin/seed-demo','POST',{},'student')).status,403);
 r=await api('admin/seed-demo','POST',{});assert.equal(r.body.created,16);assert.equal((await api('admin/seed-demo','POST',{})).body.created,0);
 r=await api('profile','PATCH',{name:'Student',branch:'ECE',year:3,interests:['Research','Internship'],onboarding_completed:true},'student');assert.equal(r.body.profile.branch,'ECE');assert.equal(r.body.profile.year,3);
 r=await api('bootstrap','GET',null,'student');assert.equal(r.body.opportunities.length,16);assert.equal(r.body.opportunities.every(x=>x.is_demo&&!x.verified&&!x.apply_url),true);
 assert.equal((await api('save','POST',{opp_id:'demo-1',saved:true},'student')).status,200);
 assert.equal((await api('save','POST',{opp_id:'demo-1',saved:true},'student')).status,200);
 r=await api('bootstrap','GET',null,'student');assert.equal(r.body.saved.length,1);
 assert.ok(r.body.notifications.some(x=>x.kind==='deadline_3d'));
 const note=r.body.notifications.find(x=>x.kind==='deadline_3d');
 assert.equal((await api('notifications/read','POST',{id:note.id},'student')).status,200);
 assert.ok((await api('bootstrap','GET',null,'student')).body.notifications.find(x=>x.id===note.id).read_at);
 assert.equal((await api('bootstrap')).body.saved.length,0);
 assert.equal((await api('event','POST',{name:'apply_tapped',opp_id:'demo-1'},'student')).status,400);
 assert.equal((await api('reminder','PATCH',{opp_id:'demo-1',enabled:false},'student')).status,200);
 assert.equal((await api('bootstrap','GET',null,'student')).body.saved[0].reminder,0);
 assert.equal((await api('save','POST',{opp_id:'demo-1',saved:false},'student')).status,200);
 assert.equal((await api('bootstrap','GET',null,'student')).body.saved.length,0);
 const draft={title:'Testing real listing',type:'Internship',company:'Test organization',description:'This is a test fixture only',eligibility:'Year 3',deadline:new Date(Date.now()+86400000*10).toISOString(),stipend:'Not disclosed',branches:['ECE'],years:[3],tags:['Test'],location:'Remote',duration:'2 months',source_url:'https://official.test/listing',apply_url:'https://official.test/apply',verified:false};
 assert.equal((await api('admin/listing','POST',draft)).status,200);
 assert.equal((await api('bootstrap','GET',null,'student')).body.opportunities.some(x=>x.title===draft.title),false);
 const found=(await api('admin/listings')).body.listings.find(x=>x.title===draft.title);
 assert.ok(found);
 assert.equal((await api('admin/listing','PATCH',{...draft,opp_id:found.opp_id,verified:true})).status,200);
 assert.equal((await api('bootstrap','GET',null,'student')).body.opportunities.some(x=>x.title===draft.title&&x.verified),true);
 assert.equal((await api('event','POST',{name:'apply_tapped',opp_id:found.opp_id},'student')).status,200);
 r=await api('admin/analytics');assert.equal(r.body.applyClicks,1);assert.equal(r.body.weeklyActed,1);
 assert.equal((await api('admin/listing','PATCH',{opp_id:found.opp_id,archived:true})).status,200);
 assert.equal((await api('bootstrap','GET',null,'student')).body.opportunities.some(x=>x.opp_id===found.opp_id),false);
 assert.equal((await api('admin/analytics','GET',null,'student')).status,403);
 assert.equal((await api('admin/listing','POST',{...draft,source_url:'javascript:alert(1)'})).status,400)
});

test('showcase demo does not read or mutate owner data, even for signed-in visitors',async()=>{
 const dangerousDb=new Proxy({}, {get(){throw new Error('Guest must never touch D1')}});
 const showcase={DB:dangerousDb,ADMIN_EMAIL:'admin@sites.test',SHOWCASE_MODE:'1'};
 const req=(path,method='GET',id=null,email=null,body)=>new Request('https://campuslens.test'+path,{method,headers:{...(id?{'oai-authenticated-user-id':id}:{}),...(email?{'oai-authenticated-user-email':email}:{}),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
 for(const [id,email] of [[null,null],['recruiter','recruiter@sites.test'],['admin','admin@sites.test']]){
  const r=await worker.fetch(req('/api/bootstrap?demo=1','GET',id,email),showcase,{});
  assert.equal(r.status,200);const b=await r.json();assert.equal(b.isGuest,true);assert.equal(b.isAdmin,false);assert.equal(b.opportunities.length,16);assert.equal(b.opportunities.every(x=>x.is_demo&&!x.verified&&!x.apply_url&&!x.source_url),true);assert.equal(b.saved.length,0)
 }
 const anonymous=await worker.fetch(req('/api/bootstrap'),showcase,{});assert.equal(anonymous.status,200);
 for(const path of ['/api/profile','/api/save','/api/event','/api/admin/listings','/api/admin/analytics','/api/admin/seed-demo']){
  const r=await worker.fetch(req(path,path.endsWith('listings')||path.endsWith('analytics')?'GET':'POST','visitor','visitor@sites.test',path.endsWith('listings')||path.endsWith('analytics')?undefined:{}),showcase,{});assert.equal(r.status,403)
 }
 const admin=await worker.fetch(req('/api/bootstrap','GET','admin','admin@sites.test'),{...showcase,DB:db},{});assert.equal(admin.status,200);assert.equal((await admin.json()).isAdmin,true)
});
