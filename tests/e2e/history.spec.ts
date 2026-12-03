import {test,expect} from '@playwright/test';
test('direct history HTML contains archive entries before JavaScript',async({request})=>{
 const response=await request.get('/recently-played');expect(response.status()).toBe(200);
 const html=await response.text();expect(html).toContain('Fixture Smoke');expect(html).toContain('History is kept for 90 days');
});
test('AND search continues after an empty candidate page',async({page})=>{
 await page.goto('/recently-played');
 await page.getByRole('textbox',{name:'Song or artist'}).fill('fixture rock');
 await page.getByRole('button',{name:'Find songs'}).click();
 await expect(page.getByText('No matches in this part of the archive.',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Continue searching'}).click();
 await expect(page.getByRole('link',{name:'Fixture Rock',exact:true})).toBeVisible();
});
test('expired and invalid shares return real HTTP statuses without old song details',async({page,request})=>{
 const fixtures=await (await request.get('http://127.0.0.1:8787/api/v1/test-fixtures')).json();
 const expired=await page.goto('/tracks/'+fixtures.expired);
 expect(expired?.status()).toBe(410);
 await expect(page.getByRole('heading',{name:'This airplay link has expired'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Listen live',exact:true})).toBeVisible();
 expect(await page.content()).not.toContain('Fixture Smoke');
 const missing=await page.goto('/tracks/forged-reference');
 expect(missing?.status()).toBe(404);
 await expect(page.getByRole('heading',{name:'Airplay not found'})).toBeVisible();
});
