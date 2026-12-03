import {test,expect} from '@playwright/test';import AxeBuilder from '@axe-core/playwright';import {setup,login} from './admin.helpers';
const routes=['/','/recently-played','/shows','/shows/fixture-show','/discover','/discover/fixture-story','/requests','/about','/contact','/listen','/privacy','/admin','/tracks/invalid-reference'];
for(const width of [320,768,1440])test('public accessibility at '+width+'px',async({page})=>{
 test.setTimeout(90000);await page.setViewportSize({width,height:900});await page.route('https://listen.radio.primcast.com/**',route=>route.abort());await page.route('**/api/v1/live',route=>route.fulfill({status:503,json:{error:{code:'METADATA_UNAVAILABLE'}}}));
 for(const path of routes){await page.goto(path);await expect(page.locator('h1')).toBeVisible();const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();expect(results.violations.map(value=>({id:value.id,nodes:value.nodes.map(node=>node.target)})),path).toEqual([]);expect(await page.evaluate(()=>document.documentElement.scrollWidth),path).toBeLessThanOrEqual(width)}
});
test('private admin screens have labeled controls',async({page})=>{
 await setup(page);await login(page);
 for(const path of ['content','schedule','media','requests']){if(path!=='content')await page.getByRole('navigation',{name:'Administration'}).getByRole('link',{name:path==='media'?'Images':path[0]!.toUpperCase()+path.slice(1),exact:true}).click();const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();expect(results.violations.map(value=>({id:value.id,nodes:value.nodes.map(node=>node.target)})),path).toEqual([])}
});
test('keyboard skip link and reduced-motion behavior remain available',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('#main-content')).toBeFocused();
 expect(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
});
