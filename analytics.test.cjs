// Run with node --test analytics.test.cjs. No network or customer data is needed.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const source = read('website/assets/analytics.js');
const app = 'https://app.greenkidsa.com';
const site = 'https://greenkidsa.com';
const id = 'G-EFEJDV5N13';

test('both deployments use the same files and skip the photo helper',()=>{
  for (const name of ['analytics.js','analytics.css'])
    assert.equal(read('website/assets/'+name),read('web-app/public/assets/'+name));
  const pages = fs.readdirSync(path.join(__dirname,'website')).filter(n=>n.endsWith('.html') && n!=='app-photos.html');
  assert.equal(pages.length,8);
  for (const name of pages) {
    const html=read('website/'+name);
    assert.equal(html.match(/assets\/analytics\.js/g)?.length,1);
    assert.equal(html.match(/data-gk-preferences/g)?.length,1);
    assert.doesNotMatch(html,/googletagmanager\.com/);
  }
  assert.doesNotMatch(read('website/app-photos.html'),/analytics\.js|googletagmanager/);
  assert.match(read('web-app/src/app/layout.tsx'),/gksa:page/);
});

function visit(url,referrer='',choice='') {
  const scripts=[], listeners={}, consent={};
  const location=new URL(url);
  const document={
    referrer, cookie: choice ? 'gksa_statistics_v1='+choice : '',
    documentElement:{hasAttribute:()=>false,setAttribute(){}},
    head:{append(tag){scripts.push(tag.src)}}, body:{append(){}},
    createElement:()=>({setAttribute(){},addEventListener(name,fn){consent[name]=fn}}),
    addEventListener(){}
  };
  const window={addEventListener(name,fn){listeners[name]=fn}};
  window.top=window;
  vm.runInNewContext(source,{URL,location,document,window,performance:{getEntriesByType:()=>[{type:'navigate'}]}});
  return {
    scripts,window,
    choose(value){consent.click({target:{closest:()=>({dataset:{choice:value}})}})},
    page(path){location.href=location.origin+path;listeners['gksa:page']()},
    action(name){listeners['gksa:'+name]()},
    events:()=>Array.from(window.dataLayer||[]).filter(v=>v[0]==='event')
  };
}

test('default off, change of choice, opt-out and previews',()=>{
  for (const url of ['http://localhost:3000/',site+'/app-photos.html',app+'/unknown',app+'/api/auth'])
    assert.deepEqual(visit(url,'','yes').scripts,[]);
  const p=visit(app+'/');
  assert.equal(p.scripts.length,0);
  p.choose('no');p.action('login');
  assert.equal(p.scripts.length,0);
  p.choose('yes');
  assert.deepEqual(p.scripts,['https://www.googletagmanager.com/gtag/js?id='+id]);
  assert.equal(p.events().length,1);
  p.choose('no');p.action('collection_requested');p.page('/settings');
  assert.equal(p.window['ga-disable-'+id],true);
  assert.equal(p.events().length,1);
});

test('one arrival, no duplicate views or sensitive fields',()=>{
  const p=visit(app+'/?test=private-value#hidden',site+'/pricing.html?private-value','yes');
  p.page('/');p.page('/about');p.page('/about?private-value');
  p.action('login');p.page('/admin');p.page('/driver');p.page('/dashboard');p.action('collection_requested');
  assert.deepEqual(p.events().map(e=>e[1]),['page_view','open_web_app','page_view','login','page_view','collection_requested']);
  assert.ok(p.events().every(e=>e[2].send_to===id));
  assert.doesNotMatch(JSON.stringify(p.events()),/private-value|hidden|\/admin|\/driver|\/dashboard/);
  assert.ok(p.events().some(e=>e[2].page_location===app+'/workspace'));
  assert.deepEqual(visit(app+'/','','yes').events().map(e=>e[1]),['page_view']);
});
