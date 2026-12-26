import {useState} from 'react'
import {activity} from './report.js'
import {useClub,dayKey} from './Club'
import {Lab} from './Lab'
import './journal.css'

const macros={protein:'Белок',fat:'Жиры',carbs:'Углеводы',fiber:'Клетчатка'}
const body={kg:'Вес, кг',cm:'Рост, см',fatPct:'Жир, %',muscle:'Мышцы, кг',waist:'Талия, см',hips:'Бёдра, см',musclePct:'Мышцы, %',fatKg:'Жир, кг'}
const health={sleep:'Сон, ч',quality:'Качество сна',energy:'Энергия',mood:'Настроение',rest:'Восстановление'}
const max={cm:300,kg:800,fatPct:100,musclePct:100,sleep:24,quality:5,energy:5,mood:5,rest:5}
function Fields({items,data,set}){
 return <div className="choices">{Object.entries(items).map(([k,label])=><label key={k}>{label}
 <input type="number" step={max[k]===5?1:'any'} min={max[k]===5?1:k==='kg'||k==='cm'?1:0} max={max[k]||2000} value={data[k]??''} onChange={e=>set({...data,[k]:e.target.value})}/></label>)}</div>
}
function Journal({id,items,dates,user}){
 const {prefs,save}=useClub()
 const list=prefs[id]||[]
 const [date,choose]=useState(dayKey)
 const [entry,set]=useState({})
 const [note,status]=useState('')
 const adult=!user?.age||Number(user.age)>=20
 const labels=id==='body'?{...items,...(adult?{bmi:'ИМТ · 20+'}:{})}:items
 const visible=list.filter(r=>dates.includes(r.date))
 function edit(d){choose(d);set(list.find(r=>r.date===d)||{});status('')}
 function submit(e){
  e.preventDefault()
  const row={date}
  for(const k of Object.keys(items))if(entry[k]!=null&&entry[k]!=='')row[k]=Number(entry[k])
  if(entry.cycle)row.cycle=true
  if(Object.keys(row).length===1)return status('Заполни хотя бы одно поле')
  if(row.kg&&row.cm&&adult)row.bmi=+(row.kg/(row.cm/100)**2).toFixed(1)
  if(row.kg&&(row.muscle>row.kg||row.fatKg>row.kg))return status('Проверь вес и массу тканей')
  save({[id]:[row,...list.filter(r=>r.date!==date)].sort((a,b)=>a.date.localeCompare(b.date))})
  set(row);status(dates.includes(date)?'Записано на '+date:'Записано за пределами выбранного периода')
 }
 return <>
 {Object.entries(labels).map(([k,label])=>{
  const series=visible.filter(r=>r[k]!=null)
  return series.length?<div key={k} className="line"><span>{label}</span><b>{series.length>1?series[0][k]+' → ':''}{series.at(-1)[k]}</b></div>:null
 })}
 {id==='health'&&<p>Начало цикла: {visible.filter(r=>r.cycle).map(r=>r.date).join(' · ')||'нет отметок за период'}</p>}
 <form className="stack" onSubmit={submit}>
 <label>Дата записи<input required type="date" max={dayKey()} value={date} onChange={e=>edit(e.target.value)}/></label>
 {id==='body'&&<><p>Для ИМТ (20+) укажи рост и вес на одну дату. ИМТ не показывает состав тела. Для жира и мышц введи показания весов в своих единицах.</p>
 {user?.height&&<button type="button" className="text" onClick={()=>set({...entry,cm:user.height})}>Взять рост из профиля · {user.height} см</button>}</>}
 {id==='health'&&<p>Оценки от 1 до 5, где 5 — отлично. Сон укажи в часах.</p>}
 <Fields items={items} data={entry} set={set}/>
 {id==='health'&&<label><input type="checkbox" checked={!!entry.cycle} onChange={e=>set({...entry,cycle:e.target.checked})}/>Первый день цикла</label>}
 <button className="green">{list.some(r=>r.date===date)?'Обновить запись':'Сохранить на устройстве'}</button>
 <small role="status">{note}</small>
 </form>
 {!!list.length&&<details><summary>Вся история · {list.length}</summary>{[...list].reverse().map(r=><div key={r.date}>
 <div className="line"><button className="text" onClick={()=>edit(r.date)}>{r.date}</button>
 <button onClick={()=>{save({[id]:list.filter(t=>t!==r)});if(date===r.date)set({});status('Запись удалена')}}>Удалить</button></div>
 <p>{Object.entries(labels).filter(([k])=>r[k]!=null).map(([k,l])=>l+': '+r[k]).join(' · ')} {r.cycle?'Начало цикла':''}</p></div>)}</details>}
 </>
}
function Food({rows,dates}){
 const {prefs,save}=useClub()
 const [goals,set]=useState(prefs.targets||{})
 const logged=rows.filter(r=>r.names?.length)
 const names=new Set(logged.flatMap(r=>r.names).filter(Boolean).map(n=>n.trim().toLowerCase()))
 return <>
 <h3>Анализ питания</h3>
 <p>Дней с записями: {logged.length} из {dates.length}. Разных названий блюд и продуктов: {names.size}.</p>
 {Object.entries(macros).map(([k,title])=>{
  const manual=k==='fiber'
  const values=manual?(prefs.fibers||[]).filter(r=>dates.includes(r.date)):logged.filter(r=>r[k]>0)
  const avg=values.length?Math.round(values.reduce((a,r)=>a+Number(r[k]),0)/values.length):null
  return <div key={k}><div className="line"><strong>{title}</strong><b>{avg??'—'} {prefs.targets?.[k]?'/ '+prefs.targets[k]:''} г</b></div>
  <small>{values.length} дн. {manual?'· вручную':''}</small></div>
 })}
 <p>Среднее за дни с данными / твоя цель в день. Нулевые БЖУ из каталога пропускаем: они могут означать отсутствие данных. Неполные записи занижают итог.</p>
 <details><summary>Мои цели · г в день</summary><form className="stack" onSubmit={e=>{e.preventDefault();save({targets:goals});e.currentTarget.parentElement.open=false}}>
 <Fields items={macros} data={goals} set={set}/><button className="green">Сохранить цели</button></form></details>
 <details><summary>Записать клетчатку</summary><Journal id="fibers" items={{fiber:'За день, г'}} dates={dates}/></details>
 <details><summary>БЖУ по дням · г</summary>{[...logged].reverse().map(r=><p key={r.date}>{r.date} · {[r.protein,r.fat,r.carbs].map(v=>v||'—').join(' / ')}</p>)}</details>
 </>
}
export default function Report({history,dates,rows,user,section,select}){
 const {sessions,activeDays,counts}=activity(history,dates)
 return <section className="club panel journal">
 <div className="strip">{['Питание','Тренировки','Тело','Анализы','Самочувствие'].map(s=><button key={s} onClick={()=>select(s)} aria-pressed={section===s}>{s}</button>)}</div>
 {section==='Питание'?<Food rows={rows} dates={dates}/>:section==='Анализы'?<Lab rows={rows} dates={dates}/>:section==='Тренировки'?<>
 <h3>Завершено · {sessions.length}</h3><p>Активных дней: {activeDays} · По видео: {sessions.filter(s=>s.video).length}</p>
 {counts.map(([n,c])=><div className="line" key={n}>{n}<b>{c}</b></div>)}
 <p>Вне курса: {sessions.filter(h=>h.metric).reduce((a,h)=>a+h.metric.minutes,0)} мин по личным записям</p>
 {sessions.map((h,i)=><p key={i}>{h.date} · {h.sport} · {h.title}</p>)}
 <small>Повторные занятия учитываются в отчёте отдельно.</small>
 </>:section==='Тело'?<Journal key="body" id="body" items={body} dates={dates} user={user}/>:<Journal key="health" id="health" items={health} dates={dates}/>}
 <small>Личные отметки и цели остаются в этом браузере. При очистке данных они исчезнут.</small>
 </section>
}
