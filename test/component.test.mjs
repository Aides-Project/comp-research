import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const file = path => readFileSync(new URL('../component/'+path,import.meta.url),'utf8')
const load = path => JSON.parse(file(path))
const manifest = load('component.json')
const connector = load('connectors/openalex.json')

test('OpenAlex cursor alone uses a credential. All remote searches are read-only.',()=>{
  assert.equal(manifest.id,'research')
  assert.equal(manifest.minAidesVersion,'0.8.6')
  for(const op of connector.operations) {
    assert.equal(op.execution.profile.id,'openalex')
    assert.deepEqual(op.effects,['read','outbound'])
    assert.equal(op.connection, op.id==='cursor'?'openalex':undefined)
    assert.equal(op.availability.includes('widget'), op.id==='latest')
    assert.equal(op.availability.includes('automation'),false)
    assert.equal(op.input.additionalProperties,false)
    assert.ok(!('api_key' in op.input.properties))
  }
  assert.deepEqual(load('views/openalex.json').dataSources,[])
  assert.deepEqual(load('widgets/latest.json').dataSources.map(x=>x.operation),['latest'])
})
test('Native labels have English and Simplified Chinese, with the same search language',()=>{
  const en=load('locales/en.json'), zh=load('locales/zh-Hans.json')
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  for(const page of [...manifest.views,...manifest.widgets]) {
    const body=load(page.entry)
    assert.equal(body.presentationVersion,4)
    for(const [,key] of file(page.entry).matchAll(/@l10n:([A-Za-z0-9_.-]+)/g)) {
      assert.ok(en[key],key)
      assert.ok(zh[key],key)
    }
  }
})
test('Skill distinguishes citation direction and coverage and defers writes',()=>{
  const skill=file(manifest.skills[0].entry)
  for (const phrase of ['mode=cites','citation relationship','partial','retractions','approval','Zotero','https://www.ncbi.nlm.nih.gov/home/about/policies/']) assert.ok(skill.includes(phrase),phrase)
})

test('Saved searches belong to one local dataset and use both revision and observed version',()=>{
  const {operations,datasets}=load('connectors/desk.json')
  assert.deepEqual(datasets[0].collections.map(entry=>entry.id),['queries'])
  for(const op of operations){
    assert.deepEqual(op.availability,['view'])
    assert.equal(op.effects.includes('outbound'),false)
    if(op.id==='compare') assert.deepEqual(op.execution.reads,[])
    else assert.equal(op.execution.slot,'desk')
  }
  const [save,edit,remove]=load('views/saved.json').actions.map(x=>x.input)
  assert.equal(save.records[0].id,'$new.id')
  assert.equal(edit.records[0].version,'$row.version')
  assert.equal(remove.id,'$row.id')
  assert.equal(remove.version,'$row.version')
  for (const input of [save,edit,remove]) assert.equal(input.revision,'$data.saved.revision')
})
