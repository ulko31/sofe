import test from 'node:test'
import assert from 'node:assert/strict'
import {names,stages} from '../src/sports.js'
import {course,films,progress,tagged} from '../src/program.js'
import {additions} from '../src/places.js'

test('each sport has a place, its own video and a complete independent course',()=>{
  assert.equal(new Set(Object.values(films).map(([id])=>id)).size,names.length)
  for(const name of names){
    assert.ok(additions.some(p=>p.tags.includes(name)),name)
    assert.match(films[name][0],/^[\w-]{11}$/)
    const list=course(name)
    assert.equal(list.length,6)
    for(const plan of list){
      assert.ok(!plan.steps.some(k=>['box','bounce','stop'].includes(k)))
      assert.equal(stages(plan).length,plan.steps.length*plan.rounds+2)
    }
  }
})
test('repeat and supervised sessions do not skip levels or affect other sports',()=>{
  const sport='Горные лыжи'
  const prefs={history:[{sport,number:1},{sport,number:1},{sport}]}
  assert.equal(progress(prefs,sport).next.number,2)
  assert.equal(progress(prefs,'Бокс').next.number,1)
  assert.equal(tagged({name:'Тайский бокс'},'Бокс'),false)
  assert.equal(tagged({type:'Пилатес'},sport),false)
})

import {catalogue,queries} from '../src/places.js'
import {extra} from '../src/videos.js'
test('branches survive reverse order, missing coordinates and malformed tags',()=>{
 const rows=catalogue([{parent_id:1,id:2,address:'Second',tags:'Йога'}, {id:1,name:'Club',type:'studio',address:'First',tags:'["Йога"]'}])
 const club=rows.filter(r=>r.name==='Club')
 assert.equal(club.length,2)
 assert.ok(club.every(r=>r.type==='studio'&&r.tags.includes('Йога')&&r.lookup))
})
test('city queries and distinct videos for every direction',()=>{
 for(const sport of names){
  assert.ok(queries[sport])
  assert.equal(new Set([films[sport],...extra[sport]].map(x=>x[0])).size,4)
 }
 for(const sport of ['Тайский бокс','Силовые','Йога','Горные лыжи'])assert.ok(additions.filter(a=>a.tags.includes(sport)).length>=3)
})

test('every SOFE address has a pin in the region without an API key',()=>{
 const pins=catalogue([])
 assert.equal(pins.length,additions.length)
 for(const place of pins){
  const [lat,lon]=place.coords
  assert.ok(lat>59&&lat<61&&lon>29&&lon<31,place.name)
 }
})
