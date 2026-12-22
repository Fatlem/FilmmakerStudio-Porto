import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import content from '../api/content.js';
import upload from '../api/upload.js';
import { initial } from '../server/core.js';

const token = 'a'.repeat(32);
process.env.STUDIO_HASH = createHash('sha256').update(token).digest('hex');
process.env.SUPABASE_URL = 'https://test.supabase.co';
process.env.FILMMAKER_TOKEN = 'sb_secret_test';
async function call(handler, body, admin = true) {
  const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(value) { this.value = value; } };
  await handler({method: body ? 'POST' : 'GET', headers: admin ? {authorization:'Bearer '+token} : {}, body}, res);
  assert.ok(!JSON.stringify(res.value).includes(process.env.FILMMAKER_TOKEN));
  return res;
}

test('no requests for unauthorized changes or invalid uploads', async t => {
  const fetch = t.mock.method(globalThis,'fetch',()=>{throw Error('unexpected')});
  for (const handler of [content,upload]) assert.equal((await call(handler,{},false)).code,401);
  for (const body of [{type:'video/mp4',size:52428801},{type:'image/svg+xml',size:4}])
    assert.equal((await call(upload,body)).code,400);
  assert.equal(fetch.mock.callCount(),0);
});

test('empty database, login, publication and concurrent edits',async t=>{
  let saved, race = false;
  t.mock.method(globalThis,'fetch',async (url, opts)=>{
    assert.equal(opts.headers['x-filmmaker-token'],process.env.FILMMAKER_TOKEN);
    if(opts.method==='GET') return Response.json(saved ? [saved] : []);
    if(saved) {
      assert.equal(opts.method,'PATCH');
      assert.ok(url.endsWith('&revision=eq.'+saved.revision));
      if(race) return Response.json([]);
    } else assert.equal(opts.method,'POST');
    saved=JSON.parse(opts.body);
    return Response.json([saved]);
  });
  const data=initial();
  assert.deepEqual((await call(content,{login:true})).value,data);
  for(const film of data.films) for(const src of [film.poster.src,film.preview,film.trailerFile])
    if(src?.startsWith('/')) assert.ok(existsSync('public'+src),src);
  const published=await call(content,data);
  assert.equal(published.code,200);
  assert.notEqual(published.value.revision,data.revision);
  assert.equal((await call(content,data)).code,409);
  assert.deepEqual((await call(content)).value,published.value);
  race=true;
  assert.equal((await call(content,published.value)).code,409);
  race=false;
  assert.equal((await call(content,published.value)).code,200);
});

test('storage signs a unique path for the browser',async t=>{
  t.mock.method(globalThis,'fetch',async url=>{
    const path = new URL(url).pathname.replace('/functions/v1/filmmaker-api/storage/v1','');
    return Response.json({url:path+'?token=temporary'});
  });
  const res=await call(upload,{type:'video/mp4',size:100});
  assert.equal(res.code,200);
  assert.match(res.value.signedUrl,/upload\/sign\/filmmaker-media\/media\/[a-f0-9-]+\.mp4\?token=temporary$/);
  assert.match(res.value.url,/public\/filmmaker-media\/media\/[a-f0-9-]+\.mp4$/);
});
