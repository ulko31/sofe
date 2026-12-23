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
