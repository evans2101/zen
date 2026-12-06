import { createServer } from 'node:http';
import { createHash, randomUUID } from 'node:crypto';
import { access, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { collections, guides, materials, products } from './src/catalog.mjs';
import { catalog, collection, directory, home, info, infoPage, journal, layout, notFound, partner, partnerPaths, product } from './src/views.mjs';

const root=fileURLToPath(new URL('.',import.meta.url));
const dataDirectory=resolve(root,process.env.DATA_DIR||'data');
const assets=new Map();
const liveReload=process.argv.includes('--live-reload');
const workerId=liveReload?randomUUID():null;
function siteOrigin(value) {
  if(!value) return undefined;
  try {
    const origin=new URL(value);
    if(origin.protocol==='https:' && origin.pathname==='/' && !origin.search && !origin.hash && !origin.username && !origin.password) return origin.origin;
  } catch {
    // Public pages can still render without canonical URLs.
  }
  console.warn('SITE_URL diabaikan karena bukan origin HTTPS.');
}

const publicOrigin=siteOrigin(process.env.SITE_URL);
const allowIndex=!liveReload && publicOrigin && process.env.ENABLE_INDEXING==='1';

const descriptions={
  '/style.css':'text/css; charset=utf-8',
  '/logo.svg':'image/svg+xml',
  '/icon.svg':'image/svg+xml',
  ...(liveReload?{'/dev-live.js':'text/javascript; charset=utf-8'}:{}),
  ...Object.fromEntries([...new Set(['hero','hero-small','editorial','editorial-small',...products.map(p=>p.image).filter(Boolean)])].map(name=>['/images/'+name+'.webp','image/webp']))
};
for (const [path,type] of Object.entries(descriptions)) {
  const bytes=await readFile(root+'public'+path);
  assets.set(path,{bytes,type});
}

const stylesheet=assets.get('/style.css');
const stylesheetHash=createHash('sha256').update(stylesheet.bytes).digest('hex').slice(0,16);
const stylesheetPath='/style.'+stylesheetHash+'.css';
assets.set(stylesheetPath,stylesheet);

const pages=new Map([
  ['/',home],['/katalog',catalog],['/model-hijab',()=>directory('model')],['/bahan-hijab',()=>directory('bahan')],['/panduan',()=>journal()],
  ...Object.keys(info).map(path=>[path,()=>infoPage(path)]),
  ...[...collections,...materials].map(c=>['/'+c.slug,()=>collection(c)]),
  ...products.map(p=>['/katalog/'+p.slug,()=>product(p)]),
  ...guides.map(g=>['/panduan/'+g.slug,()=>journal(g)])
]);
const partnerKinds=new Map(Object.entries(partnerPaths).map(([kind,path])=>[path,kind]));
const sitemapPaths=[...pages.keys(),...partnerKinds.keys()].filter(path=>path!=='/privasi');
const xml=String.raw;
const sitemap=xml`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapPaths.map(path=>`<url><loc>${publicOrigin||'http://localhost:'+ (process.env.PORT||3000)}${path}</loc></url>`).join('')}</urlset>`;

function response(req,res,status,content,type='text/html; charset=utf-8',headers={}) {
  let bytes=Buffer.isBuffer(content)?content:Buffer.from(content);
  if (bytes.length>1024 && /^(text|application\/xml|image\/svg)/.test(type)) {
    const encodings=String(req.headers['accept-encoding']||'').split(',').map(entry=>entry.trim()).filter(entry=>!/(?:^|;)\s*q=0(?:\.0*)?$/.test(entry)).map(entry=>entry.split(';')[0].trim());
    headers.Vary='Accept-Encoding';
    if(encodings.includes('br')) {
      bytes=brotliCompressSync(bytes,{params:{[constants.BROTLI_PARAM_QUALITY]:4}});
      headers['Content-Encoding']='br';
    } else if(encodings.includes('gzip')) {
      bytes=gzipSync(bytes);
      headers['Content-Encoding']='gzip';
    }
  }
  res.writeHead(status,{'Content-Type':type,'Content-Length':bytes.length,
    'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin',
    'Content-Security-Policy':`default-src 'self'; script-src ${liveReload?"'self'":"'none'"}; style-src 'self' 'unsafe-inline'; img-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'`,
    ...headers});
  res.end(req.method==='HEAD'?undefined:bytes);
}

function render(req,res,status,page,privatePage=false) {
  const headers={'Cache-Control':privatePage?'no-store':'no-cache'};
  if(!allowIndex || page.noindex) headers['X-Robots-Tag']='noindex, follow';
  response(req,res,status,layout({...page,noindex:!allowIndex || page.noindex},{origin:publicOrigin,liveReload,stylesheetPath}),undefined,headers);
}

async function apply(req,res,path,kind) {
  const originHeader=req.headers.origin;
  const allowedOrigins=new Set([publicOrigin,'http://'+req.headers.host]);
  if(req.headers['sec-fetch-site']==='cross-site'||(originHeader&&!allowedOrigins.has(originHeader))) {
    return response(req,res,403,'Permintaan ditolak.','text/plain; charset=utf-8',{'Cache-Control':'no-store'});
  }
  if(!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers['content-type']||'')) {
    return response(req,res,415,'Format formulir tidak didukung.','text/plain; charset=utf-8');
  }

  const chunks=[];
  let length=0;
  for await(const chunk of req.iterator({destroyOnReturn:false})) {
    length+=chunk.length;
    if(length>8192) {
      req.resume();
      return response(req,res,413,'Data formulir terlalu besar.','text/plain; charset=utf-8',{'Connection':'close'});
    }
    chunks.push(chunk);
  }
  const form=new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
  const values=Object.fromEntries(['name','email','phone','city','channel','consent'].map(key=>[key,(form.get(key)||'').trim()]));
  const errors=[];
  if(form.get('website')) errors.push('Pendaftaran tidak dapat diproses.');
  if(values.name.length<2||values.name.length>100) errors.push('Isi nama lengkap antara 2 dan 100 karakter.');
  if(values.email.length>160||!/^\S+@[^\s@]+\.[^\s@]+$/.test(values.email)||values.email.split('@').length!==2) errors.push('Isi alamat email yang valid.');
  if(!/^\+?[\d ().-]{8,24}$/.test(values.phone)||!/^\d{8,15}$/.test(values.phone.replace(/\D/g,''))) errors.push('Isi nomor WhatsApp dengan 8 sampai 15 digit.');
  if(values.city.length<2||values.city.length>100) errors.push('Isi kota atau kabupaten antara 2 dan 100 karakter.');
  if(values.channel.length>200) errors.push('Kanal penjualan maksimal 200 karakter.');
  if(values.consent!=='yes') errors.push('Persetujuan pemrosesan data diperlukan.');
  if(errors.length) return render(req,res,422,partner(kind,{errors,values}),true);

  const id=randomUUID();
  const record={id,program:kind,...values,submittedAt:new Date().toISOString()};
  try {
    await mkdir(dataDirectory,{recursive:true,mode:0o700});
    const temporary=resolve(dataDirectory,id+'.tmp');
    await writeFile(temporary,JSON.stringify(record)+'\n',{flag:'wx',mode:0o600});
    await rename(temporary,resolve(dataDirectory,kind+'-'+id+'.json'));
  } catch (error) {
    console.error('Pendaftaran gagal disimpan:',error.code||error.name);
    return render(req,res,503,partner(kind,{errors:['Pendaftaran belum tersimpan. Silakan coba kembali.'],values}),true);
  }
  res.writeHead(303,{Location:path+'?diterima='+id,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
  res.end();
}

export async function handleRequest(req,res,{hosted=false,url}={}) {
  try {
    url??=new URL(req.url,'http://localhost');
    const path=url.pathname;
    const kind=partnerKinds.get(path);
    if(req.method==='POST'&&kind) {
      if(hosted) return render(req,res,503,partner(kind,{online:false}),true);
      return await apply(req,res,path,kind);
    }
    if(req.method!=='GET'&&req.method!=='HEAD') return response(req,res,405,'Metode tidak didukung.','text/plain; charset=utf-8',{Allow:kind?'GET, HEAD, POST':'GET, HEAD'});
    if(path.length>1 && path.endsWith('/') && !path.startsWith('//')) {
      const trimmed=path.replace(/\/+$/,'');
      if(pages.has(trimmed)||partnerKinds.has(trimmed)) {
        res.writeHead(308,{Location:trimmed+url.search});return res.end();
      }
    }
    if(!hosted&&liveReload&&path==='/__alan/live') {
      res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store'});
      if(req.method==='HEAD') return res.end();
      res.write(`retry: 750\ndata: ${workerId}\n\n`);
      return;
    }
    const asset=assets.get(path);
    if(asset) {
      const cacheControl=liveReload?'no-store':path===stylesheetPath?'public, max-age=31536000, immutable':path==='/style.css'?'no-cache':'public, max-age=86400';
      return response(req,res,200,asset.bytes,asset.type,{'Cache-Control':cacheControl});
    }
    if(path==='/robots.txt') return response(req,res,200,allowIndex?`User-agent: *\nAllow: /\nSitemap: ${publicOrigin}/sitemap.xml\n`:'User-agent: *\nAllow: /\n','text/plain; charset=utf-8');
    if(path==='/sitemap.xml') return response(req,res,200,sitemap,'application/xml; charset=utf-8',allowIndex?{}:{'X-Robots-Tag':'noindex'});
    if(kind) {
      const id=url.searchParams.get('diterima');
      let success=false;
      if(!hosted&&id&&/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/.test(id)) {
        success=await access(resolve(dataDirectory,kind+'-'+id+'.json')).then(()=>true,()=>false);
      }
      return render(req,res,200,partner(kind,{success,online:!hosted}),Boolean(id));
    }
    const page=pages.get(path);
    if(hosted&&path==='/privasi') return render(req,res,200,infoPage(path,{hosted}),true);
    return page?render(req,res,200,page(url.searchParams)):render(req,res,404,notFound);
  } catch(error) {
    console.error(error);
    if(!res.headersSent) response(req,res,500,'Terjadi kesalahan.','text/plain; charset=utf-8');
    else res.end();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server=createServer(handleRequest);
  server.on('error',error=>{console.error(error.message);process.exitCode=1;});
  server.listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1',()=>{
    console.log(`ALAN tersedia di http://localhost:${server.address().port}`);
  });
}
