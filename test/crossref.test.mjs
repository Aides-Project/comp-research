import { test } from 'node:test'
import assert from 'node:assert/strict'
import connector from '../component/connectors/crossref.json' with { type: 'json' }

test('Crossref sends one DOI only on the reviewed public read route', () => {
  assert.deepEqual(Object.keys(connector), ['operations'])
  assert.equal(connector.operations.length, 1)
  const [op] = connector.operations
  assert.equal(op.id, 'verifydoi')
  assert.deepEqual(op.execution, {adapter:'host', version:1, capability:'service', action:'read', profile:{id:'crossref'}})
  assert.deepEqual(op.availability, ['view', 'agent'])
  assert.deepEqual(op.effects, ['read', 'outbound'])
  assert.equal(op.input.additionalProperties, false)
  assert.deepEqual(op.input.required, ['doi'])
  assert.deepEqual(op.input.properties, {doi:{type:'string', minLength:9, maxLength:256}})
})

test('One public record, no abstracts, directional updates and no implied negative retraction status', () => {
  const {output} = connector.operations[0]
  const {items, summary} = output.properties
  const {status} = summary.items.properties
  assert.equal(items.maxItems, 1)
  assert.equal(output.additionalProperties, false)
  assert.equal(items.items.additionalProperties, false)
  assert.deepEqual(Object.keys(items.items.properties).sort(), [
    'authors', 'citation', 'doi', 'id', 'journal', 'provider', 'published', 'record',
    'retracted', 'title', 'updated', 'updatedBy', 'updates', 'url'
  ])
  assert(!items.items.required.includes('retracted'))
  assert.deepEqual(status.enum, ['ok', 'partial', 'empty', 'rateLimited', 'unavailable'])
})

test('Only an explicit lookup sends a DOI and exposes a comparison line', async () => {
  const {default: view} = await import('../component/views/crossref.json', {with: {type:'json'}})
  assert.deepEqual(view.dataSources, [])
  assert.equal(view.actions.length, 1)
  assert.equal(view.actions[0].operation, connector.operations[0].id)
  assert.deepEqual(view.actions[0].input, {doi:'$state.doi'})
  for (const kind of ['search', 'button']) {
    assert.equal(view.layout.find(node => node.type === kind).action, view.actions[0].id)
  }
  const row = view.layout.find(node => node.itemsKey === 'items')
  for (const field of ['record', 'citation', 'url', 'retracted', 'updatedBy', 'updates']) {
    assert(row.fields.includes(field))
    assert.equal(row.columns[field].label, '@l10n:crossref.' + field)
  }
})
