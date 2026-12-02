import {test,expect} from '@playwright/test';
import {setup,login,png} from './admin.helpers';
test('guards private routes and denies a signed-in non-administrator',async({page})=>{
 const state=await setup(page,false);await page.goto('/admin/requests');await expect(page).toHaveURL(/\/admin$/);expect(state.reads()).toBe(0);
 await page.getByRole('button',{name:'Use local test administrator'}).click();await expect(page.getByRole('alert')).toContainText('does not have station administrator access');expect(state.reads()).toBe(0);
});
test('creates structured drafts, publishes, reports conflicts and unpublishes',async({page})=>{
 const state=await setup(page);await login(page);
 await page.getByRole('textbox',{name:'Page address (slug)'}).fill('synthetic-new-show');await page.getByRole('textbox',{name:'Title',exact:true}).fill('Synthetic new show');await page.getByRole('textbox',{name:'Short summary'}).fill('Synthetic summary');
 await page.getByRole('button',{name:'Add content block'}).click();await page.getByRole('textbox',{name:'Text',exact:true}).fill('Synthetic structured body');
 await page.getByRole('button',{name:'Create draft'}).click();await expect(page.getByRole('status')).toContainText('Saved');
 await page.getByRole('textbox',{name:'Title',exact:true}).fill('Unsaved draft');await expect(page.getByRole('button',{name:'Publish',exact:true})).toBeDisabled();await page.getByRole('button',{name:'Reload saved version'}).click();await expect(page.getByRole('textbox',{name:'Title',exact:true})).toHaveValue('Synthetic new show');
 await page.getByRole('button',{name:'Publish',exact:true}).click();await expect(page.getByRole('status')).toContainText('Published');
 const saved=Object.values(state.records['shows']!).find(value=>value['slug']==='synthetic-new-show')!;saved['revision']++;
 await page.getByRole('textbox',{name:'Title',exact:true}).fill('Conflicting change');await page.getByRole('button',{name:'Save changes'}).click();await expect(page.getByRole('alert')).toContainText('changed');
 await page.getByRole('button',{name:'Reload saved version'}).click();await expect(page.getByRole('textbox',{name:'Title',exact:true})).toHaveValue('Synthetic new show');
 await page.getByRole('button',{name:'Unpublish',exact:true}).click();await expect(page.getByRole('status')).toContainText('Unpublished');
 await page.getByRole('button',{name:'Sign out'}).click();await expect(page.getByRole('button',{name:'Use local test administrator'})).toBeVisible();
});
test('reviews and revokes image approval',async({page})=>{
 await setup(page);await login(page);await page.getByRole('link',{name:'Images',exact:true}).click();
 await page.getByLabel('Image (PNG, JPEG or WebP, up to 5 MiB)').setInputFiles({name:'fixture.png',mimeType:'image/png',buffer:png});
 await page.getByRole('textbox',{name:'Source or credit'}).fill('Synthetic credit');await page.getByRole('textbox',{name:'Permission or licence reference'}).fill('Synthetic permission');
 await page.getByRole('button',{name:'Upload for review'}).click();await expect(page.getByRole('status')).toContainText('Upload complete');
 await page.getByRole('button',{name:'Approve image'}).click();await expect(page.getByRole('status')).toContainText('Image approved');
 await page.getByRole('button',{name:'Revoke approval'}).click();await expect(page.getByRole('status')).toContainText('Public approval revoked');
});
test('shows schedule validation feedback and saves corrected input',async({page})=>{
 await setup(page);await login(page);await page.getByRole('link',{name:'Schedule',exact:true}).click();
 await page.getByLabel('Published show').selectOption('published-show');await page.getByRole('textbox',{name:'Source time zone'}).fill('Invalid/Zone');await page.getByRole('button',{name:'Save schedule'}).click();await expect(page.getByRole('alert')).toContainText('valid source time zone');
 await page.getByRole('textbox',{name:'Source time zone'}).fill('Europe/Bucharest');await page.getByRole('button',{name:'Save schedule'}).click();await expect(page.getByRole('status')).toContainText('Schedule saved');
});
test('moderates requests and removes private details at their expiry',async({page})=>{
 await page.clock.install();await setup(page);await login(page);await page.getByRole('link',{name:'Requests',exact:true}).click();
 await page.getByRole('button',{name:'Synthetic private request'}).click();await expect(page.getByText('SYNTHETIC_PRIVATE_UI_BODY',{exact:true})).toBeVisible();await expect(page.getByText('No permission to read name/message on air.')).toBeVisible();
 await page.getByRole('button',{name:'Mark reviewed',exact:true}).click();await page.getByRole('button',{name:'Synthetic private request'}).click();await expect(page.getByText('Status: reviewed',{exact:true})).toBeVisible();
 await page.clock.fastForward(61000);await expect(page.getByText('SYNTHETIC_PRIVATE_UI_BODY',{exact:true})).toHaveCount(0);expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain('SYNTHETIC_PRIVATE_UI_BODY');
});
