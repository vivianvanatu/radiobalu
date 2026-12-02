import {test,expect} from '@playwright/test';
test('published show and story are rendered with metadata and no private fields',async({request})=>{
 const show=await request.get('/shows/fixture-show');expect(show.status()).toBe(200);
 const html=await show.text();expect(html).toContain('Approved synthetic show body.');expect(html).toContain('Synthetic presenter');expect(html).not.toContain('E2E_PRIVATE');expect(html).toContain('https://radiobalu.com/shows/fixture-show');expect(html).toContain('property="og:title"');expect(html).toContain('noindex,nofollow');
 const story=await request.get('/discover/fixture-story');expect(story.status()).toBe(200);expect(await story.text()).toContain('Synthetic music story body.');
 const missing=await request.get('/shows/not-published');expect(missing.status()).toBe(404);
});
test('unpublishing denies direct HTML and removes upcoming references immediately',async({request})=>{
 await request.post('http://127.0.0.1:8787/api/v1/test-publication',{data:{published:false}});
 try{const response=await request.get('/shows/fixture-show');expect(response.status()).toBe(404);expect(await response.text()).not.toContain('Approved synthetic show body.');const schedule=await request.get('http://127.0.0.1:8787/api/v1/schedule');expect((await schedule.json()).data).toEqual([])}finally{await request.post('http://127.0.0.1:8787/api/v1/test-publication',{data:{published:true}})}
});
test('published station information and homepage discoveries are available',async({page})=>{
 await page.goto('/about');await expect(page.getByRole('heading',{name:'About fixture station'})).toBeVisible();
 await page.getByRole('link',{name:/Radio Balu.*home/}).click();await expect(page.getByRole('heading',{name:'Synthetic discovery fixture'})).toBeVisible();
});

test('ambiguous local programming displays the chosen UTC instant and source zone',async({page,request})=>{
 await request.post('http://127.0.0.1:8787/api/v1/test-schedule-mode',{data:{dst:true}});
 try{await page.goto('/shows');await expect(page.getByText('Sun 25 Oct, 01:30 UTC',{exact:true})).toBeVisible();await expect(page.getByText('Source zone: Europe/Bucharest',{exact:true})).toBeVisible()}finally{await request.post('http://127.0.0.1:8787/api/v1/test-schedule-mode',{data:{dst:false}})}
});
