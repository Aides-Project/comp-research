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
    const rows = op.output.properties.items
    assert.equal(rows.maxItems,5)
    assert.equal(rows.items.additionalProperties,false)
    assert.deepEqual(rows.items.required,['id','provider','url','title','record','citation'])
    assert.ok(!Object.hasOwn(rows.items.properties,'abstract'))
  }
})
