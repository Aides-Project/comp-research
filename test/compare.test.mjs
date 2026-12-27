import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const main=runInNewContext(readFileSync(new URL('../component/connectors/scripts/compare.js',import.meta.url),'utf8')+'\nmain')
const open={provider:'OpenAlex',id:'W1',title:'An article about marine ecology',doi:'https://doi.org/10.5555/Test',published:'2026-01-05',url:'https://example.invalid/trap'}
const cr={provider:'Crossref',id:'10.5555/test',doi:' DOI: 10.5555/test ',title:'An article about marine ecology',published:'2026-01-03',retracted:true}
const pm={provider:'PubMed',id:'12',title:'An article about marine ecology.'}
const compare=(...rows)=>main({lines:rows.map(row=>JSON.stringify(row)).join('\n')}).items

test('Normalize DOI, retain conflicts with provenance, flag retraction without copying disputed dates into RIS',()=>{
 const [result]=compare(open,cr)
 assert.equal(result.doi,'10.5555/test')
 assert.match(result.sources,/Crossref · 10\.5555\/test/)
 assert.match(result.values,/2026-01-05/)
 assert.match(result.values,/2026-01-03/)
 assert.equal(result.conflicts,'published')
 assert.equal(result.retracted,true)
 assert.match(result.ris,/RETRACTION/)
 assert.doesNotMatch(result.ris,/example.invalid|DA  -/)
 assert.match(result.ris,/https:\/\/openalex.org\/W1/)
})
test('Similar titles without identical DOI never merge, even if both are missing DOIs',()=>{
 const items=compare(open,pm,{...pm,id:'13'}, {...open,id:'W2',doi:'10.5555/different'})
 assert.equal(items.length,4)
 assert.match(items[0].similar,/PubMed · 12/)
 assert.equal(items[1].doi,undefined)
 assert.equal(items[1].retracted,undefined)
})
test('Reject RIS line injection, forged provider, mismatched Crossref ID, copied abstracts and oversize inputs',()=>{
 for(const entry of [{...pm,title:'Title\nUR  - malicious'},{...cr,id:'10.1234/other'}, {...pm,abstract:'private'}, {...pm,provider:'Fake'}, {...pm,id:'01'}, {...pm,title:'Z'.repeat(7600)}]) assert.throws(()=>compare(entry))
 assert.throws(()=>compare(...Array(9).fill(pm)))
 assert.throws(()=>main({lines:'{'}))
})

test('An unambiguous DOI produces only a reviewed metadata draft, with no destination or write authority',()=>{
 const [result]=compare({...open,authors:'Smith, A. and Doe, B.'})
 assert.deepEqual(JSON.parse(result.candidate),{doi:'10.5555/test',title:open.title,date:open.published})
 for(const rows of [[pm],[cr],[open,{...cr,retracted:false}],[{...open,title:'Truncated…'}]]) assert.equal(compare(...rows)[0].candidate,undefined)
 assert.throws(()=>compare({...open,doi:'10.5555/../bad'}))
})
