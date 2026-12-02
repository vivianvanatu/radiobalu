import {describe,it,expect} from 'vitest';
import {projectContent} from './public';
import {showSchema} from '../../../../libs/contracts/src/content';
const show={slug:'real-show',title:'Real show',summary:'Published summary',blocks:[{type:'paragraph',text:'Approved words'}],presenterIds:['one','two'],status:'published',revision:1,updatedBy:'private-admin'};
describe('published editorial projections',()=>{
 it('excludes drafts, archived records and private audit fields',async()=>{const refs={presenter:async(id:string)=>id==='one'?{slug:'real-person',displayName:'Published person',status:'published'}:{displayName:'Private person',status:'draft'},media:async()=>null};const value=await projectContent('shows','show-id',show,refs);expect(value?.title).toBe('Real show');expect(value?.presenters).toHaveLength(1);expect(JSON.stringify(value)).not.toContain('private-admin');expect(JSON.stringify(value)).not.toContain('Private person');expect(value?.presenterIds).toBeUndefined();expect(await projectContent('shows','show-id',{...show,status:'draft'},refs)).toBeNull()});
 it('rejects unsafe slugs, unknown fields, raw HTML blocks and arbitrary image URLs',()=>{const {updatedBy,...editable}=show;expect(showSchema.safeParse(editable).success).toBe(true);for(const changed of [{slug:'../admin'},{unexpected:true},{blocks:[{type:'html',html:'<script>bad</script>'}]},{image:{url:'https://example.test/x'}}])expect(()=>showSchema.parse({...editable,...changed})).toThrow()});
});
