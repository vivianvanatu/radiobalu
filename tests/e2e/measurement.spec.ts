import {test,expect} from '@playwright/test';
test('consent is optional, reversible and does not activate disabled analytics',async({page})=>{
 await page.route('**/api/v1/live',route=>route.fulfill({status:503,json:{error:{code:'METADATA_UNAVAILABLE'}}}));
 await page.goto('/');
 await page.getByText('Privacy preferences',{exact:true}).click();
 const preference=page.getByRole('checkbox',{name:'Allow optional listening measurement on this device'});
 await expect(preference).not.toBeChecked();
 await preference.check();
 expect(await page.evaluate(()=>localStorage.getItem('balu.consent'))).toBe('yes');
 expect(await page.evaluate(()=>localStorage.getItem('balu.measurement'))).toBeNull();
 await preference.uncheck();
 expect(await page.evaluate(()=>localStorage.getItem('balu.consent'))).toBe('no');
 expect(await page.evaluate(()=>localStorage.getItem('balu.measurement'))).toBeNull();
});