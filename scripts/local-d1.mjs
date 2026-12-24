import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
export function makeD1(path=':memory:'){
 const db=new DatabaseSync(path);
 db.exec('PRAGMA foreign_keys=ON');
 db.exec(readFileSync(new URL('../drizzle/0000_campuslens.sql',import.meta.url),'utf8').replaceAll('--> statement-breakpoint',''));
 const bind=(sql,values)=>({
  first:async()=>db.prepare(sql).get(...values)||null,
  all:async()=>({results:db.prepare(sql).all(...values)}),
  run:async()=>({meta:{changes:Number(db.prepare(sql).run(...values).changes)}})
 });
 return {prepare(sql){return{bind(...values){return bind(sql,values)}}},async batch(stmts){db.exec('BEGIN');try{const r=[];for(const stmt of stmts)r.push(await stmt.run());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}},close(){db.close()}};
}
