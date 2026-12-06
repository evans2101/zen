import { products, collections, guides, materials } from './catalog.mjs';

export const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const json = data => JSON.stringify(data).replaceAll('<','\\u003c');
const pathProduct = p => '/katalog/' + p.slug;
const pathGuide = g => '/panduan/' + g.slug;
const list = items => ({'@type':'ItemList', itemListElement:items.map(([url,name],i)=>({'@type':'ListItem',position:i+1,url,name}))});
export const partnerPaths = {reseller:'/join-reseller-hijab',dropshipper:'/join-dropshipper-hijab'};
const homeTitle = 'ALAN — Katalog Hijab & Jilbab Indonesia';
const homeDescription = 'Kenali ALAN, brand hijab Indonesia. Jelajahi segi empat, pashmina, hijab instan dan olahraga, serta program reseller dan dropshipper hijab.';
const button = (label, href, cls='') => `<a class="button ${cls}" href="${href}">${label}<span aria-hidden="true">↗</span></a>`;
const arrow = (label, href) => `<a class="text-link" href="${href}">${label}<span aria-hidden="true">↗</span></a>`;
const logo = `<img src="/logo.svg" width="91" height="30" alt="ALAN">`;
const nav = `<a href="/katalog">Koleksi</a><a href="/panduan">Panduan</a><a href="${partnerPaths.reseller}">Reseller</a><a href="${partnerPaths.dropshipper}">Dropshipper</a>`;

export function layout(page, origin) {
  const {title, description, body, path, crumbs=[], image='/images/hero.webp', schema=[], noindex=false} = page;
  const abs = url => origin ? new URL(url, origin).href : url;
  const canonical = origin && !noindex ? abs(path) : null;
  const graph = [
    {'@type':'Organization','@id':origin+'/#alan',name:'ALAN',url:abs('/'),logo:abs('/icon.svg')},
    {'@type':'WebSite','@id':origin+'/#site',name:'ALAN',url:abs('/'),inLanguage:'id-ID'},
    ...schema.map(item => item['@type']==='ItemList' ? {...item,itemListElement:item.itemListElement.map(i=>({...i,url:abs(i.url)}))} : item),
    ...(crumbs.length ? [{'@type':'BreadcrumbList',itemListElement:[['/','Beranda'],...crumbs].map(([url,name],i)=>({'@type':'ListItem',position:i+1,name,item:abs(url)}))}] : [])
  ];
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title>
<meta name="description" content="${esc(description)}"><meta name="robots" content="${canonical?'index,follow,max-image-preview:large':'noindex,follow'}">
${canonical?`<link rel="canonical" href="${esc(canonical)}"><meta property="og:url" content="${esc(canonical)}">`:''}
<meta property="og:type" content="website"><meta property="og:locale" content="id_ID"><meta property="og:site_name" content="ALAN"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${esc(abs(image))}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/style.css">
${canonical?`<script type="application/ld+json">${json({'@context':'https://schema.org','@graph':graph})}</script>`:''}
</head><body><a class="skip" href="#konten">Ke konten</a>
<header><div class="mast wrap"><a class="brand" href="/" aria-label="ALAN beranda">${logo}</a><nav aria-label="Navigasi utama">${nav}</nav><a class="mast-action" href="/katalog#filter">Cari hijab <span aria-hidden="true">⌕</span></a></div></header>
<main id="konten">${crumbs.length?`<nav class="crumb wrap" aria-label="Breadcrumb"><a href="/">Beranda</a>${crumbs.map(([url,name],i)=>`<span aria-hidden="true">/</span>${i===crumbs.length-1?`<span aria-current="page">${esc(name)}</span>`:`<a href="${url}">${esc(name)}</a>`}`).join('')}</nav>`:''}${body}</main>
<footer><div class="wrap foot"><div><a class="brand" href="/">

${logo}</a><p>Hijab untuk berbagai cara berpakaian.</p></div><nav aria-label="Koleksi dan panduan"><strong>ALAN</strong>${nav}</nav><nav aria-label="Informasi"><strong>Informasi</strong><a href="/tentang">Tentang ALAN</a><a href="/privasi">Privasi pendaftaran</a></nav></div><div class="wrap footline"><span>© ALAN</span><span>Indonesia</span></div></footer></body></html>`;
}

function card(p) {
  return `<article class="product"><a href="${pathProduct(p)}"><div class="product-image"><img src="/images/${p.image}.webp" alt="${esc(p.type+' '+p.fabric+' '+p.color+' — ilustrasi '+p.name)}" width="512" height="512" loading="lazy" decoding="async"></div><div class="product-meta"><span>${p.type} / ${p.fabric}</span><span aria-hidden="true">↗</span></div><h3>${p.name}</h3></a><p><span class="swatch" style="--swatch:${p.swatch}"></span>${p.color}</p></article>`;
}
const grid = (items, cls='') => `<div class="product-grid ${cls}">${items.map(card).join('')}</div>`;
const sectionHead = (label, title, link='') => `<div class="section-head"><div><p class="eyebrow">${label}</p><h2>${title}</h2></div>${link}</div>`;
const intro = (label,title,description) => `<div class="intro"><p class="eyebrow">${label}</p><h1>${title}</h1><p>${description}</p></div>`;
const landing = c => '/' + c.slug;
const materialLinks = () => `<div class="chips" aria-label="Koleksi berdasarkan bahan">${materials.map(m=>`<a href="${landing(m)}">${m.title}</a>`).join('')}</div>`;
const collectionLinks = () => `<div class="chips">${collections.map(c=>`<a href="${landing(c)}">${c.title}</a>`).join('')}</div>`;
const guideCards = () => `<div class="guide-grid">${guides.map(g=>`<article><h3><a href="${pathGuide(g)}">${g.title} <span aria-hidden="true">↗</span></a></h3><p>${g.description}</p></article>`).join('')}</div>`;
const partners = () => `<section class="partner-band"><div class="wrap band-grid"><div><p class="eyebrow">Kemitraan ALAN</p><h2>Tumbuh bersama ALAN.</h2></div><div><p>Ingin mulai jualan hijab? Pilih jalur yang sesuai dengan cara kamu mengelola stok dan pesanan.</p><div class="actions">${button('Jadi reseller',partnerPaths.reseller,'light')}${button('Jadi dropshipper',partnerPaths.dropshipper,'outline-light')}</div></div></div></section>`;

export function home() {
  return {title:homeTitle,description:homeDescription,path:'/',body:`
<section class="wrap hero"><div class="hero-copy"><p class="eyebrow"><span></span> Label hijab Indonesia</p><h1>Hijab untuk<br>setiap <em>gaya.</em></h1><p>Dari voal yang ringan hingga satin yang jatuh lembut. Temukan model dan bahan hijab yang sesuai dengan caramu berpakaian.</p><div class="actions">${button('Jelajahi koleksi','/katalog')} ${arrow('Kemitraan ALAN','#kemitraan')}</div></div>
<div class="hero-media"><picture><source media="(max-width: 700px)" srcset="/images/hero-small.webp"><img src="/images/hero.webp" width="1200" height="800" alt="Dua perempuan mengenakan hijab warna gelap dan gading dalam visual editorial ALAN" fetchpriority="high"></picture><span>ALAN / Koleksi hijab</span></div></section>
<div class="category-strip wrap"><p class="eyebrow">Cari berdasarkan model</p>${collectionLinks()}</div>
<section class="wrap section">${sectionHead('Koleksi ALAN','Temukan hijabmu.',arrow('Lihat semua koleksi','/katalog'))}${grid(products.slice(0,3))}<div class="material-row"><p class="eyebrow">Cari berdasarkan bahan</p>${materialLinks()}</div></section>
<div id="kemitraan">${partners()}</div>
<section class="wrap section">${sectionHead('Panduan ALAN','Kenali model dan kainnya.',arrow('Semua panduan','/panduan'))}${guideCards()}</section>`};
}

export function catalog(query) {
  const q=(query.get('q') || '').trim().slice(0,80), type=query.get('model') || '', fabric=query.get('bahan') || '';
  const models=[...new Set(products.map(p=>p.type))], fabrics=[...new Set(products.map(p=>p.fabric))];
  const terms=q.toLowerCase().split(/\s+/).filter(Boolean);
  const items=products.filter(p=>(!type||p.type===type)&&(!fabric||p.fabric===fabric)&&terms.every(term=>`hijab jilbab ${p.name} ${p.type} ${p.fabric} ${p.color} ${p.note}`.toLowerCase().includes(term)));
  const select=(key,label,values,selected)=>`<label>${label}<select name="${key}"><option value="">Semua</option>${values.map(v=>`<option${v===selected?' selected':''}>${v}</option>`).join('')}</select></label>`;
  return {title:'Katalog Hijab & Jilbab | ALAN',description:'Lihat katalog hijab ALAN. Cari model segi empat, pashmina, instan dan sport berdasarkan bahan seperti voal, ceruty, jersey dan satin.',path:'/katalog',crumbs:[['/katalog','Katalog']],schema:[list(items.map(p=>[pathProduct(p),p.name]))],body:`<section class="wrap section top">${intro('Koleksi ALAN','Katalog Hijab','Pilih model, bahan, atau warna yang kamu cari.')}${collectionLinks()}
<form class="filters" id="filter" action="/katalog" role="search"><label>Cari hijab<input name="q" value="${esc(q)}" type="search" placeholder="Contoh: voal kakao" maxlength="80"></label>${select('model','Model',models,type)}${select('bahan','Bahan',fabrics,fabric)}<button class="button">Tampilkan <span aria-hidden="true">→</span></button></form>
<div class="count"><span>${items.length} produk dalam katalog konsep</span>${q||type||fabric?'<a href="/katalog#filter">Reset filter</a>':''}</div>
${items.length?grid(items):'<p class="empty">Belum ada hasil untuk pilihanmu. Coba kata kunci atau bahan lain.</p>'}<div class="material-row"><p class="eyebrow">Cari berdasarkan bahan</p>${materialLinks()}</div></section>`};
}

export function collection(c) {
  const path=landing(c), items=products.filter(p=>c.fabric ? p.fabric===c.fabric : p.type===c.type);
  return {title:c.title+' | Koleksi ALAN',description:c.description,path,crumbs:[['/katalog','Katalog'],[path,c.title]],schema:[list(items.map(p=>[pathProduct(p),p.name]))],body:`<section class="wrap section top">${intro(c.fabric?'Bahan hijab':'Model hijab',c.title,c.description)}${grid(items)}<div class="reading tip"><h2>${c.fabric?'Karakter dan cara menata kain':'Cara memakai'}</h2><p>${c.tip}</p>${arrow('Baca panduan hijab','/panduan')}</div></section>`};
}

export function product(p) {
  const path=pathProduct(p), c=collections.find(x=>x.type===p.type);
  return {title:`${p.name} — Hijab ${p.type} ${p.fabric} | ALAN`,description:p.note,path,image:`/images/${p.image}.webp`,crumbs:[['/katalog','Katalog'],[landing(c),c.title],[path,p.name]],body:`<section class="wrap section top detail"><div><img src="/images/${p.image}.webp" width="512" height="512" alt="${p.name} warna ${p.color}, visual konsep" fetchpriority="high"></div><div>
${intro(`${p.type} / ${p.fabric}`,p.name,p.note)}
<dl><div><dt>Bahan</dt><dd>${p.fabric}</dd></div><div><dt>Warna</dt><dd><span class="swatch" style="--swatch:${p.swatch}"></span>${p.color}</dd></div><div><dt>Ukuran konsep</dt><dd>${p.size}</dd></div></dl>
<details><summary>Perawatan kain</summary><p>${p.care}</p></details><p class="muted">Produk dan foto merupakan konsep. Detail produksi, harga, dan stok belum diumumkan.</p>${arrow('Kembali ke katalog','/katalog')}</div></section>
<section class="wrap section">${sectionHead('Katalog ALAN','Model lain dari ALAN')}${grid(products.filter(item=>item!==p).slice(0,3))}</section>`};
}

export function journal(g) {
  const path=g?pathGuide(g):'/panduan';
  return {title:g?g.title+' | Panduan Hijab ALAN':'Panduan Hijab, Jilbab & Kemitraan | ALAN',description:g?.description||'Panduan ALAN tentang bahan hijab, model jilbab, dan perbedaan reseller serta dropshipper hijab.',path,crumbs:[['/panduan','Panduan'],...(g?[[path,g.title]]:[])],body:`<section class="wrap section top">${g?`<article class="reading">${intro('Panduan ALAN',g.title,g.description)}${g.sections.map(([heading,copy])=>`<section><h2>${heading}</h2><p>${copy}</p></section>`).join('')}<div class="actions">${g===guides[2]?`${arrow('Program reseller',partnerPaths.reseller)}${arrow('Program dropshipper',partnerPaths.dropshipper)}`:arrow('Jelajahi koleksi','/katalog')}</div></article>`:`${intro('Panduan ALAN','Panduan Hijab','Kenali pilihan bahan, bentuk jilbab, dan cara bergabung dengan ALAN.')}${guideCards()}`}</section>`};
}

const partnerContent={
  reseller:{label:'Reseller',title:'Join Reseller Hijab ALAN',description:'Daftar minat menjadi reseller hijab dan jilbab ALAN untuk menjual koleksi melalui toko online, butik, atau komunitas.',copy:'Jalur reseller dirancang untuk kamu yang ingin menjual koleksi ALAN sambil mengelola stok sendiri, dari toko online hingga butik.',steps:['Isi profil dan kanal penjualan.','ALAN meninjau kecocokan profil dan cara kamu berjualan.','Ketentuan stok awal dan pemesanan dibahas saat program tersedia.'],faq:[['Berapa minimum stok awal?','Jumlah pembelian awal dan harga mitra akan diinformasikan saat ketentuan program tersedia.'],['Boleh mendaftar jika belum punya toko fisik?','Kamu bisa menyampaikan kanal penjualan yang sedang digunakan atau direncanakan, termasuk toko online dan komunitas.']]},
  dropshipper:{label:'Dropshipper',title:'Join Dropshipper Hijab ALAN',description:'Daftar minat menjadi dropshipper hijab ALAN dan pelajari cara berjualan jilbab tanpa menyimpan persediaan sendiri.',copy:'Jalur dropshipper dirancang untuk kamu yang ingin fokus pada promosi dan menerima pesanan tanpa perlu menyimpan stok sendiri.',steps:['Isi profil dan kanal yang akan kamu gunakan.','ALAN meninjau kesiapan kanal dan alur pesanan.','Detail pengiriman, penanganan retur, dan pemenuhan dibahas saat program tersedia.'],faq:[['Apakah saya perlu menyiapkan stok?','Dropshipper umumnya meneruskan pesanan untuk dipenuhi oleh penyedia produk. Ketentuan pemenuhan pesanan ALAN akan ditetapkan saat program tersedia.'],['Berapa biaya bergabung?','Biaya dan ketentuan program belum diumumkan. Form ini mencatat minat kamu.']]}
};
export function partner(kind,{errors=[], values={}, success=false}={}) {
  const p=partnerContent[kind], path=partnerPaths[kind], other=kind==='reseller'?'dropshipper':'reseller';
  const input=(name,label,type,max,required)=>`<label>${label}<input name="${name}" type="${type}" maxlength="${max}" value="${esc(values[name])}" ${required?'required':''} autocomplete="${({name:'name',email:'email',phone:'tel',city:'address-level2',channel:'off'})[name]}"></label>`;
  return {title:p.title+' | Pendaftaran '+p.label+' Jilbab',description:p.description,path,noindex:success||errors.length>0,crumbs:[[path,p.label]],body:`<section class="wrap section top partner-layout"><div>${intro('Kemitraan ALAN',p.title,p.copy)}<h2>Alur pendaftaran</h2><ol>${p.steps.map(s=>`<li>${s}</li>`).join('')}</ol><h2>Pertanyaan umum</h2>${p.faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}<p>${arrow('Lihat program '+other,partnerPaths[other])}</p></div>
<div class="form-panel">${success?`<h2>Pendaftaran diterima</h2><p>Minat kamu untuk program ${kind} ALAN sudah tercatat.</p>${arrow('Kembali ke katalog','/katalog')}`:`<h2>Daftar minat</h2><p>Isi kontak dan cara kamu berjualan.</p>${errors.length?`<div class="form-error" role="alert"><strong>Periksa pendaftaranmu</strong><ul>${errors.map(e=>`<li>${esc(e)}</li>`).join('')}</ul></div>`:''}<form action="${path}" method="post">
${input('name','Nama lengkap','text',100,true)}${input('email','Email','email',160,true)}${input('phone','Nomor WhatsApp','tel',24,true)}${input('city','Kota / kabupaten','text',100,true)}${input('channel','Kanal penjualan (opsional)','text',200,false)}
<div class="trap" aria-hidden="true"><label>Situs web<input name="website" tabindex="-1" autocomplete="off"></label></div>
<label class="consent"><input type="checkbox" name="consent" value="yes" ${values.consent==='yes'?'checked':''} required><span>Saya setuju data digunakan untuk menindaklanjuti pendaftaran sesuai <a href="/privasi">informasi privasi</a>.</span></label><button class="button">Kirim pendaftaran <span aria-hidden="true">→</span></button></form>`}</div></section>`};
}

export const info={
  '/tentang':{title:'Tentang ALAN',description:'ALAN adalah konsep label hijab Indonesia dengan pilihan model dan bahan untuk berbagai gaya berpakaian.',body:'ALAN merancang pilihan hijab berdasarkan dua hal yang bisa kamu rasakan saat memakai, yaitu bentuk dan bahan. Katalog ini memperkenalkan arah koleksi melalui segi empat, pashmina, hijab instan, dan hijab olahraga.'},
  '/privasi':{title:'Privasi Pendaftaran',description:'Informasi penggunaan data pendaftaran reseller dan dropshipper ALAN.',body:'Form kemitraan meminta nama, email, nomor WhatsApp, kota, dan kanal penjualan bila diisi. Informasi ini dicatat untuk meninjau minat dan menindaklanjuti pendaftaran. Pada versi lokal ini, pendaftaran disimpan di komputer yang menjalankan situs.'}
};
export function infoPage(path) {
  const i=info[path];
  return {title:i.title+' | ALAN',description:i.description,path,crumbs:[[path,i.title]],noindex:path==='/privasi',body:`<section class="wrap section top"><div class="reading">${intro('ALAN',i.title,i.description)}<p>${i.body}</p></div></section>`};
}
export const notFound={title:'Halaman tidak ditemukan | ALAN',description:'Halaman tidak ditemukan.',path:'/404',noindex:true,body:`<section class="wrap section">${intro('404','Halaman tidak ditemukan','Jelajahi katalog untuk menemukan model dan bahan hijab ALAN.')}${button('Lihat katalog','/katalog')}</section>`};
