import http from 'node:http';
import worker from '../dist/server/index.js';
import { makeD1 } from './local-d1.mjs';
const db=makeD1();
const port=Number(process.env.PORT||3000);
http.createServer(async(req,res)=>{
 const chunks=[];for await(const c of req)chunks.push(c);
 const url='http://'+req.headers.host+req.url;
 const headers=new Headers(req.headers);
 // Local-only testing identity; this code is not included in production.
 headers.set('oai-authenticated-user-id','local-preview-owner');
 headers.set('oai-authenticated-user-email','preview-owner@sites.test');
 if(headers.has('origin'))headers.set('origin',new URL(url).origin);
 const request=new Request(url,{method:req.method,headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(chunks)});
 const r=await worker.fetch(request,{DB:db,ADMIN_EMAIL:'preview-owner@sites.test',SHOWCASE_MODE:'1'},{});
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
}).listen(port,'0.0.0.0',()=>console.log('CampusLens dev preview on port '+port))
