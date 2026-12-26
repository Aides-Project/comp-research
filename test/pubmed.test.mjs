import { test } from 'node:test'
import assert from 'node:assert/strict'
import connector from '../component/connector/pubmed.json' with {type:'json'}

test('PubMed separates public reads and explicitly bound reads', () => {
  assert.deepEqual(connector.connections, [{id:'pubmed', origin:'https://eutils.ncbi.nlm.nih.gov'}])
  assert.deepEqual(connector.operations.map(op => [op.id, op.connection]), [
    ['pmids',undefined], ['keyedpmids','pubmed']
  ])
  for (const op of connector.operations) {
    assert.deepEqual(op.execution, {adapter:'host', version:1, capability:'service', action:'read', profile:{id:'pubmed'}})
    assert.deepEqual(op.effects, ['read','outbound'])
    assert.deepEqual(op.availability, ['view','agent'])
    assert.deepEqual(Object.keys(op.input.properties), ['query','offset'])
    assert.deepEqual(op.input.required,['query'])
    assert.equal(op.input.properties.query.minLength, 1)
    assert.equal(op.input.additionalProperties, false)
    assert.equal(op.output.additionalProperties, false)
    const rows = op.output.properties.papers
    assert.equal(rows.maxItems,5)
    assert.equal(rows.items.additionalProperties,false)
    assert.deepEqual(rows.items.required,['id','provider','url','title','record','citation'])
    assert.ok(!Object.hasOwn(rows.items.properties,'abstract'))
  }
})

import page from '../component/views/pubmed.json' with {type:'json'}

test('The native page searches only on request and exposes notices, gaps and comparison metadata', () => {
  assert.deepEqual(page.dataSources, [])
  assert.deepEqual(page.actions.map(a=>a.operation), connector.operations.map(op=>op.id))
  assert.ok(page.layout.some(control=>control.text==='@l10n:pubmed.notice'))
  for (const action of page.actions) {
    assert.deepEqual(action.input, {query:'$state.query',offset:'$state.offset'})
    const results = page.layout.filter(control=>control.type==='result' && control.action===action.id)
    const fields = results.flatMap(control=>control.fields)
    for (const key of ['next','missing','status','fetched','record','citation','retracted','url','article']) {
      assert.ok(fields.includes(key))
    }
  }
})
