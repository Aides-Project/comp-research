import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const file = path => readFileSync(new URL('../component/'+path,import.meta.url),'utf8')
const load = path => JSON.parse(file(path))
const manifest = load('component.json')
const connector = load('connector/openalex.json')

test('OpenAlex cursor alone uses a credential. All remote searches are read-only.',()=>{
  assert.equal(manifest.id,'research')
  assert.equal(manifest.minAidesVersion,'0.8.3')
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
