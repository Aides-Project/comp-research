import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import manifest from '../component/component.json' with {type:'json'}
import page from '../component/views/pubmed.json' with {type:'json'}
import connector from '../component/connectors/pubmed.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import cases from './fixtures/contracts.json' with {type:'json'}

test('Catalog and Skill advertise OpenAlex and Crossref independently of PubMed', () => {
  const skill = readFileSync(new URL('../component/'+manifest.skills[0].entry,import.meta.url),'utf8')
  assert.equal(manifest.description,en['component.description'])
  for (const text of [manifest.description,zh['component.description'],skill.match(/^description: (.+)$/m)[1]]) {
    assert.match(text,/OpenAlex/)
    assert.match(text,/Crossref/)
    assert.doesNotMatch(text,/PubMed|NCBI/i)
  }
  assert.match(skill,/contactRequired, stop/)
  assert.match(skill,/no PubMed search ran/)
  assert.match(skill,/Do not report zero matches/)
  assert.ok(manifest.skills[0].optionalRequires.includes('connector:pubmed'))
  for (const item of [...manifest.views,...manifest.widgets].filter(entry => entry.id !== 'pubmed')) {
    assert.ok(!item.requires.includes('connector:pubmed'))
  }
})

test('Both languages disclose the operator requirement before PubMed inputs and actions', () => {
  const warning = page.layout.findIndex(control => control.text === '@l10n:view.pubmed.description')
  const firstInput = page.layout.findIndex(control => ['search','input','button'].includes(control.type))
  assert.ok(warning >= 0 && warning < firstInput)
  assert.equal(page.title,'@l10n:view.pubmed.name')
  assert.equal(page.accessibility,page.title)
  for (const kind of ['connector','view']) {
    const entry = manifest[kind+'s'].find(item => item.id === 'pubmed')
    const name = kind+'.pubmed.name'
    const info = kind+'.pubmed.description'
    assert.equal(entry.name,en[name])
    assert.equal(entry.description,en[info])
    for (const labels of [en,zh]) {
      assert.match(labels[name],/Off by default|默认关闭/)
      assert.match(labels[info],/AidesResearch/)
      assert.match(labels[info],/NCBI/)
      assert.match(labels[info],/personal key alone cannot|仅绑定个人密钥无法/)
      assert.match(labels['pubmed.empty'],/contactRequired/)
      assert.match(labels['pubmed.states'],/sent no search|未向 PubMed 发送检索请求/)
    }
  }
})

test('An unconfigured operator returns contactRequired and no total on both routes', () => {
  for (const op of connector.operations) {
    assert.match(op.description,/Off by default/)
    assert.match(op.description,/contactRequired/)
    assert.ok(op.output.properties.status.enum.includes('contactRequired'))
    const blocked = cases.find(row => row.connector === 'pubmed' && row.operation === op.id &&
      row.output?.status === 'contactRequired' && row.expect === 'accept')
    assert.deepEqual(blocked.output,{status:'contactRequired',papers:[]})
  }
})
