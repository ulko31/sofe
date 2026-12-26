import test from 'node:test'
import assert from 'node:assert/strict'
import {datesFor,activity,compare,appearances} from '../src/report.js'
test('local dates cross a year boundary and two sessions can share one active day',()=>{
 const dates=datesFor(7,new Date(2027,0,3))
 assert.equal(dates[0],'2026-12-28')
 const a=activity(['2026-12-27','2026-12-28','2026-12-28','2027-01-03'].map(date=>({date,sport:'Бокс'})),dates)
 assert.equal(a.activeDays,2)
 assert.equal(a.sessions.length,3)
})
test('reference comparison accepts comma and rejects invalid intervals',()=>{
 assert.equal(compare('1,5','1.5','2'),'В пределах диапазона бланка')
 assert.equal(compare('1','2','1'),null)
 assert.equal(compare('','1','2'),null)
 assert.equal(appearances('Ферритин',[{names:['Чечевица','суп с чечевицей']},{names:[]}])[0][1],1)
})
