const BRANCHES=['CSE','IT','ECE','EEE','Mechanical','Civil','AI/ML','Other'];
const TYPES=['Internship','Hackathon','Workshop','Research','Competition','Fellowship'];
const TIME=86400000;
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const doc=(data,contentType)=>new Response(data,{headers:{'Content-Type':contentType,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'}});
const fail=(message,status=400)=>json({error:message},status);
const iso=()=>new Date().toISOString();
const parse=(v,fallback=[])=>{try{return JSON.parse(v)}catch{return fallback}};
const text=(s,max=500)=>typeof s==='string'?s.trim().slice(0,max):'';
const list=(v,allowed,max=10)=>Array.isArray(v)?[...new Set(v.filter(x=>allowed.includes(x)))].slice(0,max):[];
const originSafe=(req)=>!req.headers.get('origin')||req.headers.get('origin')===new URL(req.url).origin;
const query=(db,sql,...values)=>db.prepare(sql).bind(...values);
const all=async(db,sql,...values)=>(await query(db,sql,...values).all()).results||[];
const one=async(db,sql,...values)=>query(db,sql,...values).first();
const run=async(db,sql,...values)=>query(db,sql,...values).run();
const hasRealUrl=(s)=>{try{const u=new URL(s);return u.protocol==='https:'&&u.hostname.includes('.')&&u.hostname!=='example.com'&&!u.hostname.endsWith('.example.com')}catch{return false}};
const cleanOpp=(o)=>({...o,branches:parse(o.branches),years:parse(o.years),tags:parse(o.tags),verified:!!o.verified,is_demo:!!o.is_demo,archived:!!o.archived});
const cleanUser=(u)=>({...u,interests:parse(u.interests),onboarding_completed:!!u.onboarding_completed,notification_new:!!u.notification_new,notification_deadline:!!u.notification_deadline,notification_digest:!!u.notification_digest});
const activeClause="archived=0 AND deadline >= ? AND (verified=1 OR is_demo=1)";
const eligible=(o,p)=> (!p.branch||!o.branches.length||o.branches.includes(p.branch))&&(!p.year||!o.years.length||o.years.includes(p.year));
const openOpp=(o)=>!!o&&!o.archived&&new Date(o.deadline).getTime()>=Date.now()&&(o.verified||o.is_demo);
const uid=()=>crypto.randomUUID();
async function event(db,user,name,opp=null,meta={}){
 await run(db,'INSERT INTO events(event_id,user_id,name,opp_id,created_at,metadata) VALUES(?,?,?,?,?,?)',uid(),user,name,opp,iso(),JSON.stringify(meta));
}
async function userFor(db,id){
 let u=await one(db,'SELECT * FROM users WHERE user_id=?',id);
 if(!u){const t=iso();await run(db,'INSERT OR IGNORE INTO users(user_id,created_at,last_active) VALUES(?,?,?)',id,t,t);u=await one(db,'SELECT * FROM users WHERE user_id=?',id)}
 return cleanUser(u)
}
function adminFor(req,env){return !!env.ADMIN_EMAIL&&req.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()===env.ADMIN_EMAIL.trim().toLowerCase()}
async function getNotifications(db,p){
 const t=Date.now(), now=iso();
 if(p.notification_deadline){
   const rows=await all(db,'SELECT o.* FROM opportunities o JOIN saved_opportunities s ON s.opp_id=o.opp_id WHERE s.user_id=? AND s.reminder=1 AND o.archived=0 AND o.deadline>=? AND (o.verified=1 OR o.is_demo=1)',p.user_id,now);
   for(const raw of rows){
     const o=cleanOpp(raw), hours=(new Date(o.deadline).getTime()-t)/3600000;
     const kind=hours<=24?'deadline_24h':hours<=72?'deadline_3d':null;
     if(kind){const title=(kind==='deadline_24h'?'24 hours or less: ':'3 days or less: ')+o.title;
       const res=await run(db,'INSERT OR IGNORE INTO notifications(id,user_id,opp_id,kind,title,created_at) VALUES(?,?,?,?,?,?)',uid(),p.user_id,o.opp_id,kind,title,now);
       if(res.meta?.changes)await event(db,p.user_id,'notif_received',o.opp_id,{kind,channel:'in_app'})
     }
   }
 }
 if(p.notification_new&&p.onboarding_completed){
  const recent=await one(db,"SELECT COUNT(*) n FROM notifications WHERE user_id=? AND kind='new_match' AND created_at>=?",p.user_id,new Date(t-TIME).toISOString());
  if(!recent?.n){
   const candidates=(await all(db,"SELECT * FROM opportunities WHERE "+activeClause+" AND created_at>=? ORDER BY created_at DESC LIMIT 100",now,new Date(t-7*TIME).toISOString())).map(cleanOpp);
   for(const o of candidates){if(!eligible(o,p)|| (p.interests.length&&!p.interests.includes(o.type)))continue;
    const res=await run(db,'INSERT OR IGNORE INTO notifications(id,user_id,opp_id,kind,title,created_at) VALUES(?,?,?,?,?,?)',uid(),p.user_id,o.opp_id,'new_match','New match: '+o.title,now);
    if(res.meta?.changes){await event(db,p.user_id,'notif_received',o.opp_id,{kind:'new_match',channel:'in_app'});break}
   }
  }
 }
 const rows=await all(db,'SELECT n.*,o.type,o.company,o.deadline,o.is_demo FROM notifications n JOIN opportunities o ON n.opp_id=o.opp_id WHERE n.user_id=? ORDER BY n.created_at DESC LIMIT 100',p.user_id);
 return rows
}
const demos=[
 ['Product Management Internship','Internship','Northstar Labs','CSE,IT,AI/ML','2,3,4','Product discovery, analytics and roadmap support for a student-focused software product.','₹18,000/month','Hyderabad · Hybrid','3 months',2],
 ['Build for Campus Hackathon','Hackathon','Campus Innovators Club','CSE,IT,ECE,EEE,Mechanical,Civil,AI/ML','1,2,3,4','Create a solution for a real campus problem with a team.','₹25,000 prize pool','JNTU campus','36 hours',3],
 ['Embedded Systems Bootcamp','Workshop','Circuit Studio','ECE,EEE,Mechanical','1,2,3','Hands-on microcontroller and sensor projects for beginners.','Free · Certificate','Hyderabad','2 days',4],
 ['Summer Research in AI','Research','Applied Intelligence Lab','CSE,IT,AI/ML,ECE','2,3,4','Work with a mentor on evaluation and responsible AI research.','₹12,000/month','Remote','8 weeks',5],
 ['Design for Impact Challenge','Competition','Design Collective','CSE,IT,AI/ML,Other','1,2,3,4','Design an accessible digital product and present your prototype.','₹15,000 prize','Remote','2 weeks',6],
 ['Semiconductor Design Internship','Internship','Silicon Foundry Studio','ECE,EEE','3,4','Assist with digital design verification and hardware test documentation.','₹20,000/month','Hyderabad · On-site','3 months',7],
 ['Sustainable Cities Fellow','Fellowship','Urban Futures Initiative','Civil,Mechanical,EEE','2,3,4','Research transport, environment and campus sustainability interventions.','₹10,000/month','Hybrid','6 weeks',8],
 ['Introduction to Cloud Workshops','Workshop','Cloud Student Community','CSE,IT,AI/ML,ECE','1,2,3,4','Learn deployment fundamentals with hands-on guided labs.','Free','Remote','1 day',9],
 ['Data Analytics Internship','Internship','Insight Works','CSE,IT,AI/ML,Other','2,3,4','Build dashboards, evaluate metrics and document business insights.','₹15,000/month','Remote','3 months',10],
 ['Robotics Design Challenge','Competition','Makers Guild','ECE,EEE,Mechanical,CSE','1,2,3,4','Develop a prototype for a non-hazardous automation challenge.','₹20,000 prize','Hyderabad','1 week',11],
 ['Civil Infrastructure Research','Research','Built Environment Lab','Civil,Mechanical','2,3,4','Study materials and public infrastructure data for sustainable design.','₹8,000/month','On-site','6 weeks',12],
 ['Renewable Energy Workshop','Workshop','Green Tech Society','EEE,ECE,Mechanical,Civil','1,2,3,4','Explore solar energy systems, storage and energy efficiency.','Free · Certificate','JNTU campus','1 day',13],
 ['Student Startup Sprint','Hackathon','Founders Collective','CSE,IT,ECE,EEE,Mechanical,Civil,AI/ML,Other','1,2,3,4','Validate an idea, design an MVP and demo it to mentors.','Mentorship','Hyderabad','3 days',14],
 ['UI/UX Product Internship','Internship','Design Systems Studio','CSE,IT,AI/ML,Other','2,3,4','Research users, create flows and test design prototypes.','₹16,000/month','Remote','12 weeks',15],
 ['Early Career Research Exploration','Research','Discovery Lab','CSE,IT,ECE,EEE,Mechanical,Civil,AI/ML','1,2','Beginner-friendly research methods and supervised project exploration.','Certificate','Hybrid','4 weeks',16],
 ['Open Source Student Sprint','Hackathon','Open Code Community','CSE,IT,AI/ML,ECE','1,2,3,4','Contribute to beginner-friendly open source issues in a supervised sprint.','Mentorship','Remote','48 hours',17]
];
// Public recruiter demo is deliberately independent of D1 and owner records.
function showcaseBootstrap(){
 const now=iso();
 const opportunities=demos.map((d,i)=>{const [title,type,company,b,y,description,stipend,location,duration,days]=d;
 return {opp_id:'demo-'+(i+1),title,type,company,description,eligibility:'Illustrative eligibility for this demo; not an actual opportunity.',deadline:new Date(Date.now()+days*TIME).toISOString(),stipend,branches:b.split(','),years:y.split(',').map(Number),tags:[type,...title.split(' ').slice(0,2)],location,duration,apply_url:'',source_url:'',verified:false,is_demo:true,archived:false,created_at:now,updated_at:now,save_count:0}})
 return {profile:{user_id:'local-demo',name:'Demo Student',branch:'CSE',year:3,interests:['Internship','Research'],skills:'',college:'JNTU Hyderabad',onboarding_completed:true,notification_new:true,notification_deadline:true,notification_digest:false,created_at:now,last_active:now},opportunities,saved:[],notifications:[],isGuest:true,isAdmin:false,counts:{appliedClicks:0}}
}
async function seedDemo(db){
 const now=iso();
 const existing=await one(db,"SELECT COUNT(*) n FROM opportunities WHERE is_demo=1");
 if(existing?.n)return 0;
 const q=demos.map((d,i)=>{const [title,type,company,b,y,description,stipend,location,duration,days]=d;
   const deadline=new Date(Date.now()+days*TIME).toISOString();
   return query(db,'INSERT OR IGNORE INTO opportunities(opp_id,title,type,company,description,eligibility,deadline,stipend,branches,years,tags,location,duration,apply_url,source_url,verified,is_demo,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)','demo-'+(i+1),title,type,company,description,'Illustrative eligibility for this demo; not an actual opportunity.',deadline,stipend,JSON.stringify(b.split(',')),JSON.stringify(y.split(',').map(Number)),JSON.stringify([type, ...title.split(' ').slice(0,2)]),location,duration,'','',0,1,now,now)
 });
 await db.batch(q);return q.length
}
const allowedEvents=new Set(['opp_viewed','search_performed','filter_applied','apply_tapped','share_tapped','session_started']);
async function adminAnalytics(db){
 const week=new Date(Date.now()-7*TIME).toISOString(),month=new Date(Date.now()-30*TIME).toISOString();
 return {
  registered:(await one(db,'SELECT COUNT(*) n FROM users')).n,
  onboarded:(await one(db,'SELECT COUNT(*) n FROM users WHERE onboarding_completed=1')).n,
  weeklyActed:(await one(db,"SELECT COUNT(DISTINCT user_id) n FROM events WHERE name IN ('opp_saved','apply_tapped') AND created_at>=?",week)).n,
  activeWeek:(await one(db,'SELECT COUNT(*) n FROM users WHERE last_active>=?',week)).n,
  saved:(await one(db,'SELECT COUNT(*) n FROM saved_opportunities')).n,
  applyClicks:(await one(db,"SELECT COUNT(*) n FROM events WHERE name='apply_tapped'")).n,
  notifications:(await one(db,"SELECT COUNT(*) n FROM events WHERE name='notif_received'")).n,
  notificationOpens:(await one(db,"SELECT COUNT(*) n FROM events WHERE name='notif_opened'")).n,
  listingCounts:await all(db,'SELECT is_demo,verified,archived,COUNT(*) n FROM opportunities GROUP BY is_demo,verified,archived'),
  eventCounts:await all(db,'SELECT name,COUNT(*) n FROM events WHERE created_at>=? GROUP BY name ORDER BY n DESC',month)
 }
}
async function api(req,env,path){
 const id=req.headers.get('oai-authenticated-user-id'), isAdmin=adminFor(req,env);
 // In showcase mode, everyone except the verified owner gets a read-only synthetic
 // bootstrap. No user lookup, DB access, telemetry, content editing or writes.
 if(env.SHOWCASE_MODE==='1'&&(!id||!isAdmin||new URL(req.url).searchParams.get('demo')==='1')){
   if(path==='/api/bootstrap'&&req.method==='GET')return json(showcaseBootstrap());
   return fail('Visitor demo uses browser-local state only.',403);
 }
 if(!env.DB)return fail('Database unavailable. Please try again later.',503);
 if(!id)return fail('Sign in to CampusLens to continue.',401);
 const db=env.DB;
 if(!['GET','HEAD'].includes(req.method)&&!originSafe(req))return fail('Invalid origin',403);
 const u=await userFor(db,id), now=iso();
 let body={};
 if(!['GET','HEAD'].includes(req.method)){try{const raw=await req.text();if(raw.length>30000)return fail('Request too large',413);body=raw?JSON.parse(raw):{}}catch{return fail('Invalid JSON')}}
 if(path==='/api/bootstrap'&&req.method==='GET'){
   await run(db,'UPDATE users SET last_active=? WHERE user_id=?',now,id);
   const opp=(await all(db,'SELECT o.*, (SELECT COUNT(*) FROM saved_opportunities s WHERE s.opp_id=o.opp_id) save_count FROM opportunities o WHERE '+activeClause+' ORDER BY deadline ASC LIMIT 1000',now)).map(cleanOpp);
   const saved=await all(db,'SELECT o.*,s.reminder,s.saved_at,(SELECT COUNT(*) FROM saved_opportunities a WHERE a.opp_id=o.opp_id) save_count FROM saved_opportunities s JOIN opportunities o ON s.opp_id=o.opp_id WHERE s.user_id=? ORDER BY s.saved_at DESC',id);
   const notes=await getNotifications(db,u);
   return json({profile:u,opportunities:opp,saved:saved.map(cleanOpp),notifications:notes,isAdmin,counts:{appliedClicks:(await one(db,"SELECT COUNT(DISTINCT opp_id) n FROM events WHERE user_id=? AND name='apply_tapped'",id)).n}})
 }
 if(path==='/api/profile'&&req.method==='PATCH'){
  const name='name'in body?text(body.name,100):u.name,branch='branch'in body?(BRANCHES.includes(body.branch)?body.branch:''):u.branch;
  const year='year'in body?([1,2,3,4].includes(Number(body.year))?Number(body.year):null):u.year;
  const interests='interests'in body?list(body.interests,TYPES,5):u.interests;
  const skills='skills'in body?text(body.skills,250):u.skills;
  const onboard=body.onboarding_completed===true||u.onboarding_completed;
  const bool=(k)=>typeof body[k]==='boolean'?Number(body[k]):Number(u[k]);
  await run(db,'UPDATE users SET name=?,branch=?,year=?,interests=?,skills=?,onboarding_completed=?,notification_new=?,notification_deadline=?,notification_digest=?,last_active=? WHERE user_id=?',name,branch,year,JSON.stringify(interests),skills,Number(onboard),bool('notification_new'),bool('notification_deadline'),bool('notification_digest'),now,id);
  if(onboard&&!u.onboarding_completed)await event(db,id,'onboarding_completed');
  return json({profile:await userFor(db,id)})
 }
 if(path==='/api/save'&&req.method==='POST'){
  const op=text(body.opp_id,100), wanted=body.saved===true;
  const o=await one(db,'SELECT * FROM opportunities WHERE opp_id=?',op);
  if(!o||(!openOpp(o)&&wanted))return fail('This opportunity is unavailable.',404);
  const res=wanted?await run(db,'INSERT OR IGNORE INTO saved_opportunities(user_id,opp_id,saved_at) VALUES(?,?,?)',id,op,now):await run(db,'DELETE FROM saved_opportunities WHERE user_id=? AND opp_id=?',id,op);
  if(res.meta?.changes)await event(db,id,wanted?'opp_saved':'opp_unsaved',op);
  return json({saved:wanted})
 }
 if(path==='/api/reminder'&&req.method==='PATCH'){
  const r=await run(db,'UPDATE saved_opportunities SET reminder=? WHERE user_id=? AND opp_id=?',body.enabled===true?1:0,id,text(body.opp_id,100));if(!r.meta?.changes)return fail('Save this opportunity first',404);return json({ok:true})
 }
 if(path==='/api/notifications/read'&&req.method==='POST'){
  const selected=body.all===true?await all(db,'SELECT id,opp_id,kind FROM notifications WHERE user_id=? AND read_at IS NULL',id):await all(db,'SELECT id,opp_id,kind FROM notifications WHERE user_id=? AND id=? AND read_at IS NULL',id,text(body.id,100));
  if(selected.length){await db.batch(selected.map(n=>query(db,'UPDATE notifications SET read_at=? WHERE user_id=? AND id=?',now,id,n.id)));for(const n of selected)await event(db,id,'notif_opened',n.opp_id,{kind:n.kind,channel:'in_app',mark_all:body.all===true})}
  return json({ok:true})
 }
 if(path==='/api/event'&&req.method==='POST'){
  if(!allowedEvents.has(body.name))return fail('Invalid event');
  const op=text(body.opp_id,100)||null;
  if(['opp_viewed','apply_tapped','share_tapped'].includes(body.name)){
    const listed=op&&await one(db,'SELECT * FROM opportunities WHERE opp_id=?',op);
    if(!listed)return fail('Unknown opportunity',404);
    if(body.name==='apply_tapped'&&(!openOpp(listed)||listed.is_demo))return fail('Demo/closed opportunities do not have real apply links.',400);
  }
  if(body.name==='session_started'){const previous=await one(db,"SELECT event_id FROM events WHERE user_id=? AND name='session_started' AND created_at>=? LIMIT 1",id,new Date(Date.now()-30*60000).toISOString());if(previous)return json({ok:true,deduped:true})}
  // Do not store raw queries or other potentially identifying free text.
  await event(db,id,body.name,op,{demo:!!body.demo});return json({ok:true})
 }
 if(path.startsWith('/api/admin/')){
   if(!isAdmin)return fail('Administrator access required.',403);
   if(path==='/api/admin/seed-demo'&&req.method==='POST')return json({created:await seedDemo(db)});
   if(path==='/api/admin/listings'&&req.method==='GET')return json({listings:(await all(db,'SELECT * FROM opportunities ORDER BY created_at DESC LIMIT 1000')).map(cleanOpp)});
   if(path==='/api/admin/analytics'&&req.method==='GET')return json(await adminAnalytics(db));
   if(path==='/api/admin/listing'&&['POST','PATCH'].includes(req.method)){
     const old=body.opp_id?await one(db,'SELECT * FROM opportunities WHERE opp_id=?',text(body.opp_id,100)):null;
     if(body.opp_id&&!old)return fail('Listing not found',404);
     if(body.archived===true&&old){await run(db,'UPDATE opportunities SET archived=1,updated_at=? WHERE opp_id=?',now,old.opp_id);return json({ok:true})}
     const t=text(body.title,200),type=text(body.type,50),company=text(body.company,100),description=text(body.description,4000),eligibility=text(body.eligibility,1200),deadline=new Date(body.deadline);
     const source=text(body.source_url,1000),apply=text(body.apply_url,1000),verified=body.verified===true;
     if(old?.is_demo)return fail('Demo data is distinct. Create a new real listing instead.');
     if(!t||!TYPES.includes(type)||!company||!description||!eligibility||!Number.isFinite(deadline.getTime())||!hasRealUrl(source)||!hasRealUrl(apply))return fail('Title, type, organization, details, future deadline and true HTTPS source / apply links required.');
     if(deadline.getTime()<Date.now())return fail('Deadline must be in the future.');
     const branches=list(body.branches,BRANCHES), years=list(body.years,[1,2,3,4]);
     const tags=Array.isArray(body.tags)?body.tags.map(x=>text(x,40)).filter(Boolean).slice(0,10):[];
     const fields=[t,type,company,description,eligibility,deadline.toISOString(),text(body.stipend,100)||'Not disclosed',JSON.stringify(branches),JSON.stringify(years),JSON.stringify(tags),text(body.location,100)||'See source',text(body.duration,100)||'See source',apply,source,Number(verified),now];
     if(old)await run(db,'UPDATE opportunities SET title=?,type=?,company=?,description=?,eligibility=?,deadline=?,stipend=?,branches=?,years=?,tags=?,location=?,duration=?,apply_url=?,source_url=?,verified=?,updated_at=? WHERE opp_id=?',...fields,old.opp_id);
     else await run(db,'INSERT INTO opportunities(title,type,company,description,eligibility,deadline,stipend,branches,years,tags,location,duration,apply_url,source_url,verified,updated_at,opp_id,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',...fields,uid(),now);
     return json({ok:true})
   }
 }
 return fail('Not found',404)
}
export default {async fetch(req,env,ctx){
 const path=new URL(req.url).pathname;
 try {
  if(path.startsWith('/api/'))return await api(req,env,path);
  if(path==='/styles.css')return doc(CSS,'text/css; charset=utf-8');
  if(path==='/app.js')return doc(CLIENT,'text/javascript; charset=utf-8');
  if(path==='/manifest.webmanifest')return doc(MANIFEST,'application/manifest+json');
  if(path==='/sw.js')return doc(SW,'text/javascript; charset=utf-8');
  if(path==='/icon.svg')return doc(ICON,'image/svg+xml');
  if(path==='/'||path.startsWith('/opportunity/'))return doc(HTML,'text/html; charset=utf-8');
  return new Response('Not found',{status:404});
 }catch(error){console.error('CampusLens request failed',error?.message||String(error));return fail('Something went wrong. Please try again.',500)}
}};
