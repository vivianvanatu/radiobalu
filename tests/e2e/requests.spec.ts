import {test,expect} from '@playwright/test';
test('request form keeps permission optional and reuses an unchanged retry key',async({page})=>{
 const requests:{key:string;body:any}[]=[];
 await page.route('**/api/v1/submissions',async route=>{
 requests.push({key:route.request().headers()['idempotency-key']!,body:route.request().postDataJSON()});
 if(requests.length===1)await route.abort('failed');else await route.fulfill({status:201,json:{data:{id:'synthetic-receipt',status:'received'}}});
 });
 await page.goto('/requests');
 await expect(page.getByRole('checkbox')).not.toBeChecked();
 await page.getByRole('textbox',{name:'Song and artist'}).fill('Synthetic artist - Song');
 await page.getByRole('textbox',{name:'Your message'}).fill('Private browser fixture');
 await page.getByRole('button',{name:'Send request',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('could not confirm');
 await page.getByRole('button',{name:'Send request',exact:true}).click();
 await expect(page.getByRole('status')).toContainText('synthetic-receipt');
 expect(requests).toHaveLength(2);expect(requests[0]!.key).toBe(requests[1]!.key);expect(requests[0]!.body.permissionToUse).toBe(false);
 expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain('Private browser fixture');
});
test('failed changed requests receive a new idempotency key and limits are clear',async({page})=>{
 const keys:string[]=[];await page.route('**/api/v1/submissions',route=>{keys.push(route.request().headers()['idempotency-key']!);return route.fulfill({status:429,json:{error:{code:'RATE_LIMITED'}}})});
 await page.goto('/requests');await page.getByRole('textbox',{name:'Song and artist'}).fill('First song');await page.getByRole('button',{name:'Send request',exact:true}).click();await expect(page.getByRole('alert')).toContainText('Too many requests');
 await page.getByRole('textbox',{name:'Song and artist'}).fill('Different song');await page.getByRole('button',{name:'Send request',exact:true}).click();await expect.poll(()=>keys.length).toBe(2);expect(keys[0]).not.toBe(keys[1]);
});
