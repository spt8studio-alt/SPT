import { getDb } from '../../../db';
import { fish } from '../../../db/schema';
import { desc, gte, eq, and } from 'drizzle-orm';
export const dynamic = 'force-dynamic';
const json = (data: unknown, status=200, headers={}) => Response.json(data,{status,headers:{'Cache-Control':'no-store',...headers}});
export async function GET(request: Request) {
 try {
  const after = Math.max(0, Number(new URL(request.url).searchParams.get('after')) || 0);
  const db = getDb();
  const rows = await db.select({id:fish.id,name:fish.name,author:fish.author,image:fish.image,created:fish.created}).from(fish).where(gte(fish.created,after)).orderBy(desc(fish.created)).limit(100);
  return json({fish:rows,now:Date.now()});
 } catch {return json({error:'鱼缸暂时连接不上，请稍后重试'},503);}
}
export async function POST(request: Request) {
 try {
  if(Number(request.headers.get('content-length')||0)>180000) return json({error:'画作太大，请减少笔画后重试'},413);
  const raw = await request.text();
  if(raw.length>180000) return json({error:'画作太大，请重试'},413);
  const body=JSON.parse(raw);
  if(typeof body.image!=='string'||body.image.length>170000||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(body.image)) return json({error:'请先画一条小鱼'},400);
  const name=String(body.name||'无名小鱼').trim().slice(0,16)||'无名小鱼';
  const author=String(body.author||'匿名画家').trim().slice(0,16)||'匿名画家';
  const cookie=request.headers.get('cookie')||'';
  const existing=cookie.match(/(?:^|;\s*)pond_artist=([a-f0-9-]{36})(?:;|$)/)?.[1];
  const client=existing||crypto.randomUUID();
  const db=getDb(); const now=Date.now();
  const recent=await db.select({created:fish.created}).from(fish).where(and(eq(fish.client,client),gte(fish.created,now-60000))).limit(6);
  if(recent.length>=5) return json({error:'先陪小鱼游一会儿，一分钟后再画吧'},429);
  const item={id:crypto.randomUUID(),name,author,image:body.image,created:now,client};
  await db.insert(fish).values(item);
  const {client:_,...publicFish}=item;
  return json({fish:publicFish},201,{'Set-Cookie':`pond_artist=${client}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${new URL(request.url).protocol==='https:'?'; Secure':''}`});
 }catch {return json({error:'暂时没能放入鱼缸，画作已保留，请再试一次'},503);}
}
