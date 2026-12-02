import {describe,it,expect} from 'vitest';import {editorialInput} from '../content/editor';
const draft={slug:'test-show',title:'Synthetic show',summary:'Test summary',blocks:[],presenterIds:[]};
describe('trusted editorial writes',()=>{
 it('accepts structured input but rejects caller audit/status and arbitrary collection fields',()=>{expect(editorialInput('shows',draft).title).toBe('Synthetic show');for(const extra of [{status:'published'},{revision:7},{updatedBy:'forged'},{slug:'../unsafe'},{blocks:[{type:'html',text:'<script>bad</script>'}]}])expect(()=>editorialInput('shows',{...draft,...extra})).toThrow()});
});
