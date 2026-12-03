import {test,expect} from '@playwright/test';

test.beforeEach(async({page})=>{
 await page.addInitScript(()=>{
  const media=HTMLMediaElement.prototype;
  Object.defineProperty(window,'__audioCount',{value:0,writable:true});
  const AudioOriginal=window.Audio;
  window.Audio=function(...args:ConstructorParameters<typeof AudioOriginal>){(window as any).__audioCount++;return new AudioOriginal(...args)} as typeof Audio;
  media.load=function(){};
  media.play=function(){this.dispatchEvent(new Event('playing'));return Promise.resolve()};
  media.pause=function(){this.dispatchEvent(new Event('pause'))};
 });
 await page.route('**/api/v1/live',route=>route.fulfill({json:{data:{
 stationId:'balu',rawTitle:'Test Artist - Test Song',artist:'Test Artist',title:'Test Song',
 artwork:{url:'/assets/images/Radio-Balu-Logo.png',source:'station',isFallback:true},
 listeners:0,live:true,streamUrl:'https://listen.radio.primcast.com/c/media2/281/CountryMusic',
 fetchedAt:new Date().toISOString(),lastSuccessAt:new Date().toISOString(),providerUpdatedAt:null,stale:false
 }}}));
});

test('one audio owner survives public navigation and pause',async({page})=>{
 await page.goto('/');
 const player=page.getByRole('region',{name:'Radio player'});
 await expect(player.getByText('Test Song',{exact:true})).toBeVisible();
 await expect(player.getByText('0 station listeners')).toBeVisible();
 await player.getByRole('button',{name:'Play live radio'}).click();
 await expect(player.getByText('Playing live',{exact:true})).toBeVisible();
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Shows',exact:true}).click();
 await expect(page).toHaveURL(/\/shows$/);
 await expect(player.getByText('Playing live',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>(window as any).__audioCount)).toBe(1);
 await player.getByRole('button',{name:'Pause live radio'}).click();
 await expect(player.getByText('Paused',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>localStorage.getItem('balu.measurement'))).toBeNull();
});

test('mobile player fits viewport and exposes usable controls',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 const player=page.getByRole('region',{name:'Radio player'});
 await expect(player.getByRole('button',{name:'Play live radio'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 const bounds=await player.boundingBox();
 expect(bounds?.width).toBe(390);
 await page.screenshot({path:'test-results/player-mobile.png',fullPage:true});
});

test('rejected playback offers a working retry',async({page})=>{
 await page.addInitScript(()=>{
  let attempts=0;
  HTMLMediaElement.prototype.play=function(){if(++attempts===1)return Promise.reject(new Error('blocked'));this.dispatchEvent(new Event('playing'));return Promise.resolve()};
 });
 await page.goto('/');
 const player=page.getByRole('region',{name:'Radio player'});
 await player.getByRole('button',{name:'Play live radio'}).click();
 await expect(player.getByText('Unable to play — try again')).toBeVisible();
 await player.getByRole('button',{name:'Play live radio'}).click();
 await expect(player.getByText('Playing live',{exact:true})).toBeVisible();
});

test('metadata outage leaves playback controls available and network recovery respects pause',async({page})=>{
 await page.unroute('**/api/v1/live');
 await page.route('**/api/v1/live',route=>route.fulfill({status:503,json:{error:{code:'METADATA_UNAVAILABLE'}}}));
 await page.goto('/');
 const player=page.getByRole('region',{name:'Radio player'});
 await player.getByRole('button',{name:'Play live radio'}).click();
 await expect(player.getByText('Playing live',{exact:true})).toBeVisible();
 await expect(player.getByText('Audience unavailable')).toBeVisible();
 await page.evaluate(()=>window.dispatchEvent(new Event('offline')));
 await expect(player.getByText('Offline — waiting for connection')).toBeVisible();
 await page.evaluate(()=>window.dispatchEvent(new Event('online')));
 await expect(player.getByText('Playing live',{exact:true})).toBeVisible();
 await player.getByRole('button',{name:'Pause live radio'}).click();
 await page.evaluate(()=>window.dispatchEvent(new Event('online')));
 await expect(player.getByText('Paused',{exact:true})).toBeVisible();
});

test('foreground polling suspends in a hidden page without pausing audio',async({page})=>{
 await page.goto('/');
 const player=page.getByRole('region',{name:'Radio player'});
 await expect(player.getByText('Test Song',{exact:true})).toBeVisible();
 await player.getByRole('button',{name:'Play live radio'}).click();
 await page.clock.install();
 await page.evaluate(()=>{
 Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
 document.dispatchEvent(new Event('visibilitychange'));
 });
 let requests=0;page.on('request',req=>{if(req.url().includes('/api/v1/live'))requests++});
 await page.clock.fastForward(15000);
 expect(requests).toBe(0);
 await expect(player.getByText('Playing live',{exact:true})).toBeVisible();
 await page.evaluate(()=>{
 Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});
 document.dispatchEvent(new Event('visibilitychange'));
 });
 await expect.poll(()=>requests).toBe(1);
});

test('sticky initial media errors reload automatically and recover without a page refresh',async({page})=>{
 await page.addInitScript(()=>{
  let failed=false,attempts=0,reloads=0;
  Object.defineProperty(HTMLMediaElement.prototype,'error',{configurable:true,get(){return failed?{code:4}:null}});
  HTMLMediaElement.prototype.load=function(){reloads++;if(!this.paused)this.dispatchEvent(new Event('pause'));failed=false};
  HTMLMediaElement.prototype.play=function(){if(++attempts===1){failed=true;this.dispatchEvent(new Event('error'));return Promise.reject(new DOMException('Temporary HTTP failure','NotSupportedError'))}this.dispatchEvent(new Event('playing'));return Promise.resolve()};
  Object.defineProperty(window,'__mediaReloads',{get:()=>reloads});
 });
 await page.goto('/');await page.clock.install();
 const player=page.getByRole('region',{name:'Radio player'});
 await player.getByRole('button',{name:'Play live radio'}).click();
 await expect(player.getByText('Unable to play — try again')).toBeVisible();
 await page.clock.runFor(5000);
 await expect(player.getByText('Playing live',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>(window as any).__mediaReloads)).toBe(1);
 await player.getByRole('button',{name:'Pause live radio'}).click();await page.clock.runFor(6000);
 await expect(player.getByText('Paused',{exact:true})).toBeVisible();
});
