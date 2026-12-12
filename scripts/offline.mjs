// Generate a versioned cache manifest from actual production assets. No user data.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const assets = [
  "index.html",
  "iris.svg",
  ...readdirSync("dist/assets").map((file) => "assets/" + file),
];
const hash = createHash("sha256");
for (const path of assets)
  hash.update(path).update(readFileSync("dist/" + path));
const version = hash.digest("hex").slice(0, 16);
writeFileSync(
  "dist/sw.js",
  `
const base=self.registration.scope
const prefix='photo:'+base+':'
const name=prefix+'${version}'
const files=${JSON.stringify(assets)}.map(f=>new URL(f,base).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(cache=>cache.addAll(files.map(url=>new Request(url,{cache:'reload'}))))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url);url.hash=''
 if(url.href===base)url.pathname+='index.html'
 if(!files.includes(url.href))return
 e.respondWith(caches.open(name).then(async c=>(await c.match(url.href))||fetch(e.request)))
})
`,
);
