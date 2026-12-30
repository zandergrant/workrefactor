// Browser smoke checks for the public static site; never submits inquiry data.
import { chromium } from 'playwright';

const origin = 'http://127.0.0.1:4173';
const paths = [
  '/', '/contact/', '/contact/thanks/', '/resources/',
  '/friction-atlas/', '/friction-atlas/duplicate-data-entry/',
  '/workflow-automation-consulting/', '/business-systems/', '/merchant-center-audit/',
  '/resources/guides/spreadsheet-to-app/',
  '/work/operations-hub/', '/work/global-event-operations/',
  '/work/support-operations/', '/work-with-us/'
];
const viewportWidths = [390, 768, 1440];
const failures = [];
// Verify painterly raster artwork is installed before testing page appearance.
const { readFileSync, existsSync } = await import('node:fs');
for (const name of ['factory','tools','gears','plans','exterior']) {
  const path = 'assets/industrial-' + name + '.webp';
  if (!existsSync(path)) {
    failures.push('Missing painted artwork: ' + path);
    continue;
  }
  const header = readFileSync(path).subarray(0,12);
  if (header.toString('ascii',0,4) !== 'RIFF' || header.toString('ascii',8,12) !== 'WEBP') {
    failures.push('Invalid WebP artwork: ' + path);
  }
}

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });

function check(condition, message) { if (!condition) failures.push(message); }

for (const width of viewportWidths) {
  let baselineShell = null;
  const context = await browser.newContext({
    viewport: { width, height: 850 },
    isMobile: width === 390,
    hasTouch: width === 390,
    deviceScaleFactor: 1
  });
  for (const path of paths) {
    const page = await context.newPage();
    const response = await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
    check(response?.status() === 200, `${width}px ${path}: HTTP ${response?.status()}`);
    await page.evaluate(() => document.fonts.ready);
    const result = await page.evaluate(() => {
      const root = document.documentElement;
      return {
        viewport: root.clientWidth,
        scroll: root.scrollWidth,
        h1: document.querySelectorAll('main h1').length,
        css: [...document.styleSheets].some(sheet => sheet.href?.includes('/site-system.css')),
        primary: (() => {
          const selector = 'main .hero .button-primary, main .atlas-hero .atlas-main-link, main .consult-hero .button-primary';
          const button = document.querySelector(selector);
          return button ? getComputedStyle(button).backgroundColor : null;
        })(),
        title: document.title
      };
    });
    const shell = await page.evaluate(() => {
      const header = document.querySelector('header.site-header');
      const brand = header?.querySelector('.brand-name');
      const nav = header?.querySelector('.desktop-nav');
      const footer = document.querySelector('footer.site-footer');
      if (!header || !brand || !nav || !footer) return null;
      const box = el => { const r=el.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}; };
      return {header:box(header),brand:box(brand),nav:box(nav),
        footerLinks:footer.querySelectorAll('a').length,
        brandText:brand.textContent.trim().replace(/\\s+/g,'').toLowerCase(),
        links:[...nav.querySelectorAll('a')].map(a=>a.getAttribute('href'))};
    });
    check(!!shell, `${width}px ${path}: shared header/footer missing`);
    if (shell) {
      check(shell.brandText === 'howworkruns', `${width}px ${path}: inconsistent brand`);
      check(shell.footerLinks >= 5, `${width}px ${path}: footer incomplete`);
      if (!baselineShell) baselineShell = shell;
      else {
        for (const key of ['header','brand','nav']) {
          for (const field of ['x','y','width','height']) {
            check(Math.abs(shell[key][field]-baselineShell[key][field])<=1.5,
              `${width}px ${path}: ${key} ${field} shifted from homepage`);
          }
        }
        check(JSON.stringify(shell.links) === JSON.stringify(baselineShell.links),
          `${width}px ${path}: navigation destinations differ`);
      }
    }
    const decorativeArrows = await page.evaluate(() => [...document.querySelectorAll('a, button')].filter(el => /[↗→➜➝➔➡↪←⟶↓↑⇢➞]\s*$/u.test(el.textContent.trim()) && el.textContent.trim().length > 1).map(el => el.textContent.trim()));
    check(decorativeArrows.length===0, `${width}px ${path}: decorative arrows in links/buttons: ${decorativeArrows.join(', ')}`);
    const overflow = result.scroll - result.viewport;
    console.log(`${width}px ${path} | H1 ${result.h1} | overflow ${overflow}px | bannerButton ${result.primary || 'n/a'}`);
    check(result.css, `${width}px ${path}: shared CSS not loaded`);
    check(result.h1 === 1, `${width}px ${path}: expected one main H1, got ${result.h1}`);
    check(overflow <= 5, `${width}px ${path}: horizontal overflow by ${overflow}px`);
    if (result.primary) check(result.primary === 'rgb(41, 43, 42)', `${width}px ${path}: primary action is not charcoal (${result.primary})`);

    if (path === '/') {
      const narrative = await page.evaluate(() => ({
        sections:[...document.querySelectorAll('main > section')].map(el=>el.id || el.className),
        demos:document.querySelectorAll('main .hero-system, main .request-walkthrough').length,
        caseLinks:document.querySelectorAll('#work .editorial-case').length,
        guideLinks:document.querySelectorAll('#guides .editorial-guide-list a').length
      }));
      check(narrative.sections.length===6 && narrative.sections.slice(1,5).join(',')==='services,work,method,guides', `${width}px homepage: incorrect editorial section order`);
      check(narrative.demos===0 && narrative.caseLinks===3 && narrative.guideLinks===6, `${width}px homepage: unexpected demos or missing links`);
    }
    if (path === '/' || path === '/resources/' || path === '/contact/') {
      const headerState = await page.evaluate(() => {
        const h=document.querySelector('.site-header');
        return {atTop:getComputedStyle(h).backgroundColor,scrolled:h.classList.contains('is-scrolled')};
      });
      check(headerState.atTop === 'rgba(250, 247, 241, 0.98)' && !headerState.scrolled,
        `${width}px ${path}: header should be ivory at top (${headerState.atTop})`);
      await page.evaluate(()=>window.scrollTo(0,400));
      await page.waitForTimeout(300);
      const scrolled = await page.evaluate(()=>({active:document.querySelector('.site-header').classList.contains('is-scrolled'),color:getComputedStyle(document.querySelector('.site-header')).backgroundColor}));
      check(scrolled.active && scrolled.color !== 'rgba(0, 0, 0, 0)',
        `${width}px ${path}: header should become opaque on scroll`);
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.waitForTimeout(300);
    }
    if (path === '/merchant-center-audit/') {
      const audit = await page.evaluate(() => ({
        canonical:document.querySelector('link[rel="canonical"]')?.href,
        schema:[...document.querySelectorAll('script[type="application/ld+json"]')].some(s=>{try{return JSON.parse(s.textContent)['@type']==='Service'}catch{return false}}),
        sections:['scope','issues','self-check','audit-vs-fix','prepare','process','deliverables','faq'].every(id=>!!document.getElementById(id)),
        ctas:[...document.querySelectorAll('main a')].filter(a=>a.textContent.includes('Request an audit')).map(a=>a.getAttribute('href')),
        disclaimers:document.body.textContent.includes('does not guarantee') && document.body.textContent.includes('not affiliated with'),
        faq:document.querySelectorAll('.merchant-faq details').length,
        overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth
      }));
      check(audit.canonical==='https://howworkruns.com/merchant-center-audit/',`${width}px merchant audit: incorrect canonical`);
      check(audit.schema && audit.sections && audit.faq>=10,`${width}px merchant audit: missing service content or schema`);
      check(audit.ctas.length===2 && audit.ctas.every(x=>x==='/contact/'),`${width}px merchant audit: CTAs must use existing contact form`);
      check(audit.disclaimers,`${width}px merchant audit: missing independence/approval disclosures`);
      check(audit.overflow<=1,`${width}px merchant audit: horizontal overflow ${audit.overflow}px`);
    }
    if (path === '/') {
      const visual=await page.evaluate(()=>{
        const hero=document.querySelector('.editorial-hero');
        const heading=hero.querySelector('h1');
        const rect=hero.getBoundingClientRect();
        return {height:rect.height,background:getComputedStyle(hero).backgroundImage,grain:getComputedStyle(hero,'::before').backgroundImage,grainOpacity:getComputedStyle(hero,'::before').opacity,align:getComputedStyle(heading).textAlign,headlineWidth:heading.getBoundingClientRect().width};
      });
      check(visual.background==='none' && visual.align==='left' && visual.headlineWidth>200, `${width}px homepage: expected flat ivory editorial hero rather than old blue gradient`);
      const colors=await page.evaluate(()=>({hero:getComputedStyle(document.querySelector('.editorial-hero')).backgroundColor,heading:getComputedStyle(document.querySelector('.editorial-hero h1')).color,header:getComputedStyle(document.querySelector('.site-header')).backgroundColor,art:getComputedStyle(document.querySelector('.editorial-hero'),'::after').backgroundImage}));
      check(colors.hero==='rgb(250, 247, 241)',`${width}px homepage: hero must be ivory (${colors.hero})`);
      check(colors.heading==='rgb(41, 43, 42)',`${width}px homepage: heading must be charcoal (${colors.heading})`);
      check(colors.art.includes('industrial-factory.svg'),`${width}px homepage: factory illustration missing`);
      check(visual.height<=850, `${width}px homepage: hero unnecessarily tall`);
    }

    if (['/contact/','/resources/','/workflow-automation-consulting/','/business-systems/'].includes(path)) {
      const hero = await page.evaluate(() => {
        const el=document.querySelector('main > :is(.hero,.contact-hero,.service-hero,.consult-hero,.atlas-hero,.rl-hero,.rl-guide-hero,.hwr-detail-hero,.privacy-hero,.guide-hero,.resource-hero,.page-hero,.thanks-hero)');
        if (!el) return null;
        const rect=el.getBoundingClientRect();
        const h1=el.querySelector('h1');
        return {height:rect.height,headingVisible:!!h1 && h1.getBoundingClientRect().width>0,
          background:getComputedStyle(el).backgroundImage};
      });
      check(!!hero && hero.headingVisible, `${width}px ${path}: interior banner or heading missing`);
      if (hero) {
        check(hero.height>180 && (width<768 || hero.height<814), `${width}px ${path}: interior banner height is not content-led (${hero.height})`);
        check(hero.background==='none', `${width}px ${path}: interior banner should have no legacy gradient`);
      }
    }
    if (path === '/') {
      const conversion=await page.evaluate(()=>({
        primary:document.querySelector('.editorial-hero .button-primary')?.getAttribute('href'),
        secondary:document.querySelector('.editorial-list-end a')?.getAttribute('href'),
        end:document.querySelector('.editorial-close a.button-primary')?.getAttribute('href'),
        grid:getComputedStyle(document.querySelector('.editorial-layout')).gridTemplateColumns.split(' ').length
      }));
      check(conversion.primary==='/contact/' && conversion.secondary==='/work-with-us/' && conversion.end==='/contact/', `${width}px homepage: conversion path links missing`);
      check(conversion.grid===(width<=740?1:2), `${width}px homepage: editorial grid does not adapt`);
    }

    if (path === '/contact/') {
      const contact = await page.evaluate(() => {
        const form = document.querySelector('form.project-form-simple');
        if (!form) return null;
        return {
          required: [...form.querySelectorAll('input[required],textarea[required]')].map(el => el.name).sort(),
          inputNames: [...form.querySelectorAll('input:not([type=hidden]),textarea')].map(el => el.name),
          action: form.action,
          redirect: form.querySelector('[name=_next]')?.value,
          submit: form.querySelector('button[type=submit]')?.textContent.trim(),
          labelsOk: [...form.querySelectorAll('input[required],textarea[required]')].every(el => !!form.querySelector('label[for="' + el.id + '"]')),
          submitBackground: getComputedStyle(form.querySelector('button[type=submit]')).backgroundColor
        };
      });
      check(!!contact, 'Contact form missing');
      if (contact) {
        check(contact.required.join(',') === 'email,message,name', 'Contact required fields changed: ' + contact.required.join(','));
        check(contact.action.startsWith('https://formsubmit.co/'), 'Contact form destination incorrect');
        check(contact.redirect === 'https://howworkruns.com/contact/thanks/', 'Contact confirmation redirect incorrect');
        check(contact.labelsOk, 'Some required contact fields are missing labels');
        check(contact.submitBackground === 'rgb(41, 43, 42)', 'Contact submit button should be charcoal on ivory background');
        console.log('Contact form: ' + JSON.stringify(contact));
      }
    }

    if (width === 390 && path === '/') {
      const menu = page.locator('details.mobile-menu');
      if (await menu.count()) {
        await menu.locator('summary').click();
        check(await menu.evaluate(el => el.open), 'Mobile menu did not open');
        await menu.locator('summary').click();
      }
      const prose=page.locator('#method .editorial-prose');
      await prose.scrollIntoViewIfNeeded();
      check(await prose.evaluate(el=>Number(getComputedStyle(el).opacity)>0.98),'Homepage content must remain visible without motion');
    }
    await page.close();
  }
  await context.close();
}
await browser.close();

if (failures.length) {
  console.error('\nSITE QA FAILURES (' + failures.length + ')\n' + failures.map(x => '- ' + x).join('\n'));
  process.exitCode = 1;
} else {
  console.log('\nSite QA passed across ' + paths.length + ' pages and ' + viewportWidths.length + ' viewport widths.');
}
