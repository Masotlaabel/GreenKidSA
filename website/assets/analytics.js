// Shared by the corporate website and the Next.js app. No tag on preview hosts.
(() => {
  'use strict';
  const site = 'https://greenkidsa.com';
  const app = 'https://app.greenkidsa.com';
  const isApp = location.origin === app;
  if ((!isApp && location.origin !== site) || window.top !== window ||
      document.documentElement.hasAttribute('data-gk-analytics')) return;

  const id = 'G-EFEJDV5N13';
  const consentName = 'gksa_statistics_v1';
  const cookieScope = '; Domain=greenkidsa.com; Path=/; Secure; SameSite=Lax';
  const websitePages = {
    '/': 'Home', '/about.html': 'About', '/services.html': 'Services',
    '/pricing.html': 'Pricing', '/impact.html': 'Our Impact',
    '/projects.html': 'Communities', '/team.html': 'Team', '/contact.html': 'Contact'
  };
  const appPages = {
    '/': 'App Overview', '/about': 'About the App', '/request-collection': 'Request a collection',
    '/my-requests': 'My requests', '/settings': 'Settings', '/workspace': 'Workspace',
    '/collect': 'Collect waste', '/verify': 'Verify collection', '/services': 'App services',
    '/rewards': 'Rewards', '/leaderboard': 'Leaderboard', '/report': 'Waste reports', '/messages': 'Messages'
  };
  // Never take a title, parameter, fragment, dynamic path or form value from the page.
  function safePage(url) {
    if (!url) return null;
    const {origin, pathname} = new URL(url);
    if (origin !== app && origin !== site) return null;
    const pages = origin === app ? appPages : websitePages;
    let path = pathname === '/index.html' ? '/' : pathname;
    if (origin === app) {
      path = path.replace(/\.html$/, '').replace(/\/$/, '') || '/';
      if (['/admin','/driver','/dashboard','/sorter'].includes(path)) path = '/workspace';
    }
    if (!Object.hasOwn(pages, path)) return null;
    return {page_location:origin+path, page_title:pages[path]+' | GreenKidSA'};
  }
  if (!safePage(location.href)) return;
  const getChoice = () => {
    try { return document.cookie.split(/;\s*/).find(v => v.startsWith(consentName+'='))?.split('=')[1]; }
    catch { return undefined; }
  };
  const readReferrer = () => {
    try {
      const ref = safePage(document.referrer);
      if (ref) return ref.page_location;
      if (!document.referrer) return '';
      const u = new URL(document.referrer);
      return u.protocol === 'https:' && /(^|\.)(google\.com|google\.co\.za|bing\.com|facebook\.com|instagram\.com|linkedin\.com|youtube\.com|duckduckgo\.com)$/.test(u.hostname) ? u.origin+'/' : '';
    } catch { return ''; }
  };
  let active = false, started = false, previousPage = '', context = null;
  const blockedAds = {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
  function gtag() { window.dataLayer.push(arguments); }
  function trackPage() {
    if (!active || getChoice() !== 'yes') return;
    const page = safePage(location.href);
    if (!page || previousPage === page.page_location) return;
    context = {...page, page_referrer:previousPage || readReferrer(), site_area:isApp ? 'web_app' : 'website'};
    previousPage = page.page_location;
    gtag('set', context);
    gtag('event','page_view',{...context, send_to:id});
  }
  function track(name) {
    if (!active || getChoice() !== 'yes' || !safePage(location.href)) return;
    trackPage();
    if (context) gtag('event',name,{...context,send_to:id});
  }
  function start() {
    if (active || getChoice() !== 'yes' || !safePage(location.href)) return;
    window['ga-disable-'+id] = false;
    active = true;
    const firstLoad = !started;
    if (!started) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = gtag;
      // The Google library is requested only once the user has already agreed.
      gtag('consent','default',{...blockedAds,analytics_storage:'granted'});
      const settings = {
        send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false,
        cookie_domain:'greenkidsa.com', cookie_prefix:'gksa', cookie_expires:15552000,
        cookie_flags:'SameSite=Lax;Secure', cookie_update:false, transport_type:'beacon'
      };
      gtag('set',{...settings,...safePage(location.href),page_referrer:readReferrer()});
      gtag('js',new Date());
      gtag('config',id,settings);
      const tag = document.createElement('script');
      tag.async = true;
      tag.referrerPolicy = 'no-referrer';
      tag.src = 'https://www.googletagmanager.com/gtag/js?id='+id;
      document.head.append(tag);
      started = true;
    } else {
      gtag('consent','update',{...blockedAds,analytics_storage:'granted'});
    }
    trackPage();
    // Count completed handoffs once on arrival. Never delay or intercept navigation.
    if (firstLoad && isApp && location.pathname === '/' && readReferrer().startsWith(site+'/') &&
        performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
      track('open_web_app');
    }
  }
  function stop() {
    window['ga-disable-'+id] = true;
    if (active && started) gtag('consent','update',{...blockedAds,analytics_storage:'denied'});
    active = false;
    previousPage = '';
    context = null;
    try {
      const names = document.cookie.split(/;\s*/).map(v=>v.split('=')[0]);
      const session = '_ga_'+id.slice(2);
      const ownDefault = names.includes(session) && !names.some(k=>k.startsWith('_ga_') && k!==session);
      for (const name of names) {
        if (/^gksa_+ga(?:_[\w]+)?$/.test(name) || name===session || (name==='_ga' && ownDefault)) {
          document.cookie = name+'=; Max-Age=0'+cookieScope;
          document.cookie = name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax';
        }
      }
    } catch { /* Cookie access disabled */ }
  }

  const prompt = document.createElement('aside');
  prompt.className = 'gksa-consent';
  prompt.setAttribute('aria-label','Optional analytics');
  prompt.hidden = true;
  prompt.innerHTML = '<div><strong>Help improve GreenKidSA</strong><p>Allow Google Analytics cookies to count visits and actions across our website and app? You can change this in the footer.</p></div><div class="gksa-actions"><button type="button" data-choice="no">Decline</button><button type="button" data-choice="yes">Allow analytics</button></div>';
  document.body.append(prompt);
  document.documentElement.setAttribute('data-gk-analytics','');
  let opener;
  function sync() {
    const choice = getChoice();
    if (choice === 'yes') start();
    else if (active || choice === 'no') stop();
    prompt.hidden = choice === 'yes' || choice === 'no';
  }
  prompt.addEventListener('click',event=>{
    const choice = event.target.closest('button[data-choice]')?.dataset.choice;
    if (!['yes','no'].includes(choice)) return;
    try { document.cookie = consentName+'='+choice+'; Max-Age=15552000'+cookieScope; } catch {}
    if (choice === 'yes') start(); else stop();
    prompt.hidden = true;
    if (opener?.isConnected) opener.focus({preventScroll:true});
  });
  document.addEventListener('click',event=>{
    const target = event.target;
    if (!(target instanceof Element)) return;
    const manage = target.closest('[data-gk-preferences]');
    if (manage) {
      opener = manage;
      prompt.hidden = false;
      prompt.querySelector('button').focus({preventScroll:true});
      return;
    }
    if (!active) return;
    const link = target.closest('a[href]');
    if (link) {
      if (link.protocol === 'mailto:') track('contact_email_click');
      else if (!isApp && link.protocol === 'tel:' && !link.closest('.prototype-footer')) track('contact_phone_click');
      else if (!isApp && location.pathname === '/pricing.html' && link.pathname === '/contact.html' && link.classList.contains('btn')) track('pricing_enquiry_click');
      else if (isApp && link.origin === site) track('return_to_website');
    }
    if (target.closest('[data-impact-calculator] [data-weight]')) track('impact_calculator_used');
  },true);
  document.addEventListener('change',e=>{
    if (e.target instanceof Element && e.target.closest('[data-impact-calculator]')) track('impact_calculator_used');
  });
  if (isApp) {
    window.addEventListener('gksa:page',trackPage);
    for (const action of ['login','sign_up','collection_requested']) {
      window.addEventListener('gksa:'+action,()=>track(action));
    }
  }
  window.addEventListener('pageshow',event=>{
    if (event.persisted) previousPage = '';
    sync();
    trackPage();
  });
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden) sync();
    else if (active && getChoice() !== 'yes') stop();
  });
  window.cookieStore?.addEventListener('change',e=>{
    if ([...e.changed,...e.deleted].some(c=>c.name === consentName)) sync();
  });
  sync();
})();
