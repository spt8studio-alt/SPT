import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFile,stat,mkdir} from 'node:fs/promises';
import {mkdirSync,existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
const base=path.dirname(fileURLToPath(import.meta.url));
const publicRoot=process.env.YUYU_PUBLIC_DIR||(existsSync(path.join(base,'public'))?path.join(base,'public'):path.resolve(base,'../local-dist'));
const dataRoot=process.env.YUYU_DATA_DIR||path.join(base,'data');
mkdirSync(dataRoot,{recursive:true});
const db=new DatabaseSync(path.join(dataRoot,'fish.sqlite'));
db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS fish (id TEXT PRIMARY KEY, name TEXT NOT NULL, author TEXT NOT NULL, image TEXT NOT NULL, created INTEGER NOT NULL, client TEXT NOT NULL); CREATE INDEX IF NOT EXISTS idx_fish_created ON fish(created); CREATE INDEX IF NOT EXISTS idx_fish_client ON fish(client,created);');
const select=db.prepare('SELECT id,name,author,image,created FROM fish WHERE created>=? ORDER BY created DESC LIMIT 100');
const recent=db.prepare('SELECT count(*) AS n FROM fish WHERE client=? AND created>?');
const insert=db.prepare('INSERT INTO fish (id,name,author,image,created,client) VALUES (?,?,?,?,?,?)');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
const json=(data,status=200,headers={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});res.end(JSON.stringify(data));};
try{
const url=new URL(req.url||'/','http://localhost');
if(url.pathname==='/api/health')return json({ok:true,app:'鱼游',version:'1.0.0'});
if(url.pathname==='/api/fish'){
if(req.method==='GET')return json({fish:select.all(Math.max(0,Number(url.searchParams.get('after'))||0)),now:Date.now()});
if(req.method!=='POST')return json({error:'不支持的请求'},405,{'Allow':'GET, POST'});
if(!String(req.headers['content-type']||'').startsWith('application/json'))return json({error:'请使用画板提交'},415);
if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return json({error:'请在鱼游网页中提交'},403);
if(Number(req.headers['content-length']||0)>180000)return json({error:'画作太大，请重试'},413);
const chunks=[];let length=0;for await(const chunk of req){length+=chunk.length;if(length>180000){json({error:'画作太大，请重试'},413);req.destroy();return;}chunks.push(chunk);}const raw=Buffer.concat(chunks).toString('utf8');
let body;try{body=JSON.parse(raw);}catch{return json({error:'画作格式有误'},400);}
if(typeof body.image!=='string'||body.image.length>170000||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(body.image))return json({error:'请先画一条小鱼'},400);
const png=Buffer.from(body.image.slice(22),'base64');if(png.length<24||png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||png.readUInt32BE(16)>720||png.readUInt32BE(20)>400)return json({error:'图片格式有误，请重新画鱼'},400);
const name=String(body.name||'无名小鱼').trim().slice(0,16)||'无名小鱼',author=String(body.author||'匿名画家').trim().slice(0,16)||'匿名画家';
const client=String(req.headers.cookie||'').match(/(?:^|;\s*)pond_artist=([a-f0-9-]{36})(?:;|$)/)?.[1]||randomUUID(),now=Date.now();
if(recent.get(client,now-60000).n>=5)return json({error:'先陪小鱼游一会儿，一分钟后再画吧'},429);
const item={id:randomUUID(),name,author,image:body.image,created:now};insert.run(item.id,name,author,item.image,now,client);
return json({fish:item},201,{'Set-Cookie':`pond_artist=${client}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000`});
}
if(!['GET','HEAD'].includes(req.method||''))return json({error:'不支持的请求'},405);
let pathname;try{pathname=decodeURIComponent(url.pathname);}catch{return json({error:'地址有误'},400);}
const file=path.resolve(publicRoot,'.'+(pathname==='/'?'/index.html':pathname));if(!file.startsWith(publicRoot+path.sep))return json({error:'页面不存在'},404);
try{const s=await stat(file);if(!s.isFile())return json({error:'页面不存在'},404);const data=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Content-Length':data.length,'X-Content-Type-Options':'nosniff','Cache-Control':pathname.startsWith('/assets/')?'public, max-age=31536000, immutable':'no-cache'});res.end(req.method==='HEAD'?undefined:data);}catch{return json({error:'页面不存在'},404);}
}catch(e){console.error(new Date().toISOString(),e.message);if(!res.headersSent)json({error:'暂时连接不上，画作保留在画板中，请重试'},500);else res.end();}
});
const port=Number(process.env.PORT||8838);server.requestTimeout=15000;server.headersTimeout=10000;server.listen(port,'0.0.0.0',()=>console.log(new Date().toISOString(),`鱼游已启动，端口 ${port}`));
function shutdown(){server.close(()=>{db.close();process.exit(0);});}process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);

