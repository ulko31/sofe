import api from './utils/api'
import {progress} from './program'
import {createContext,useContext,useState,useEffect} from 'react'
import {sports,names,sources,stages} from './sports'
import './club.css'

const Club=createContext(null)
export const useClub=()=>useContext(Club)
const defaults={now:[],wish:[],food:0,extras:[],history:[],taken:{}}
const modes=['КБЖУ','Белок','Без сводки','Скрыть дневник']
const levels=['База','Продолжение','Только с тренером']
export const dayKey=()=>new Date().toLocaleDateString('sv-SE')
export function read(key,fallback){
  try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}
}
export function ClubRoot({account,children}){
  const key='sofe:club:1:'+account
  const [prefs,setPrefs]=useState(()=>read(key,defaults))
  const [editing,edit]=useState(!prefs.ready)
  const [warning,warn]=useState(false)
  const [current,focus]=useState(prefs.lastSport||null)
  const chosen=[...prefs.now,...prefs.wish]
  const active=current||chosen[0]||names[0]
  function save(changes){
    const value={...prefs,...changes}
    setPrefs(value)
    try{localStorage.setItem(key,JSON.stringify(value));warn(false)}catch{warn(true)}
  }
  return <Club.Provider value={{prefs,chosen,active,focus:n=>{focus(n);save({lastSport:n})},save,edit,account}}>
    {warning&&<p role="alert">Хранилище недоступно. Изменения только до закрытия страницы.</p>}
    {editing?<Setup initial={prefs} done={data=>{save({...data,ready:true,lastSport:null});focus(null);edit(false);window.scrollTo(0,0)}} cancel={()=>edit(false)}/>:children}
  </Club.Provider>
}
function Setup({initial,done,cancel}){
  const [p,set]=useState(initial)
  const [step,next]=useState(0)
  const field=['now','wish','food','extras'][step]
  const items=[names,names.filter(n=>!p.now.includes(n)),modes,['Витамин D','Биотин','Креатин','Омега-3','Магний','Креатин','Протеин','Электролиты','B12','Фолат','Железо','Кальций','Цинк','Коллаген']][step]
  function pick(n,i){
    if(step===2)return set({...p,food:i})
    const values=p[field].includes(n)?p[field].filter(t=>t!==n):[...p[field],n]
    set({...p,[field]:values,...(step===0?{wish:p.wish.filter(t=>!values.includes(t))}:{})})
  }
  return <section className="club setup">
    <div className="line"><strong className="logo">SOFE</strong><button onClick={initial.ready?cancel:()=>done(initial)}>{initial.ready?'Отмена':'Пропустить'}</button></div>
    <div className="rail"><div style={{width:(step+1)*25+'%'}}/></div>
    <small>МОЙ ПРОФИЛЬ　/　{step+1} ИЗ 4</small>
    <h1>{['Чем ты занимаешься?','Что хочется попробовать?','Что показывать на главной?','Ведёшь учёт добавок?'][step]}</h1>
    <p>{['Можно выбрать несколько направлений или сразу перейти дальше.','Эти направления откроются с базового комплекса.','Выбор меняет вид дневника, а не твою норму калорий.','Отметь только то, что уже принимаешь. Это личный журнал без назначений и дозировок.'][step]}</p>
    <div className={step<2?'choices':'stack'}>{items.map((n,i)=><button key={n} aria-pressed={step===2?p.food===i:p[field].includes(n)} onClick={()=>pick(n,i)}>{step<2?sports[n][0]+' ':''}{n}</button>)}</div>
    <div className="line actions">{step>0&&<button onClick={()=>next(step-1)}>Назад</button>}<button className="primary" onClick={()=>{if(step===3)done(p);else next(step+1);window.scrollTo(0,0)}}>{step===3?'Открыть SOFE':'Дальше →'}</button></div>
    <p>Интересы и отметки хранятся на этом устройстве. Изменить их можно в профиле.</p>
  </section>
}
export function MyClub({navigate,profile=false}){
  const {prefs,chosen,active,focus,edit,save}=useClub()
  const [date,setDate]=useState(dayKey)
  useEffect(()=>{const t=setInterval(()=>setDate(dayKey()),15000);return ()=>clearInterval(t)},[])
  const {next}=progress(prefs,active)
  const taken=prefs.taken[date]||[]
  function toggle(n){
    const d=dayKey(),list=prefs.taken[d]||[]
    setDate(d)
    save({taken:{...prefs.taken,[d]:list.includes(n)?list.filter(x=>x!==n):[...list,n]}})
  }
  if(!profile)return <>
    {chosen.length>0&&<button className="sport-shortcut" onClick={()=>navigate('workouts')}>
      <i aria-hidden="true" className="ti ti-barbell"/>
      <b>{active}</b>
      <span>{next?'Занятие '+next.number+' из 6':'Курс пройден'}</span>
      <i aria-hidden="true" className="ti ti-chevron-right"/>
    </button>}
    {prefs.extras.length>0&&<div className="club supplements">
      <details><summary>Добавки сегодня · {prefs.extras.filter(n=>taken.includes(n)).length}/{prefs.extras.length}</summary>
      <div className="strip">{prefs.extras.map(n=><button key={n} aria-pressed={taken.includes(n)} onClick={()=>toggle(n)}>{n}</button>)}</div></details>
    </div>}
  </>
  return <section className="club panel">
    <div className="line"><h3>Мой спорт</h3><button className="text" onClick={()=>edit(true)}>Настроить</button></div>
    <details><summary>Мои направления · {chosen.length}</summary>
    <div className="strip">{chosen.map(n=><button key={n} aria-pressed={n===active} onClick={()=>focus(n)}>{n}</button>)}</div>
    <p>Занимаюсь: {prefs.now.join(', ')||'—'}<br/>Хочу попробовать: {prefs.wish.join(', ')||'—'}</p></details>
    <p>Питание: {modes[prefs.food]}</p>
    <h3>Мои занятия · {prefs.history.length}</h3>
    {prefs.history.slice(0,5).map((h,i)=><p key={i}>{h.date} · {h.sport} · {h.title}</p>)}
    {Object.keys(prefs.taken).length>0&&<details><summary>История добавок</summary>{Object.entries(prefs.taken).reverse().filter(([,v])=>v.length).map(([d,v])=><p key={d}>{d} · {v.join(', ')}</p>)}</details>}
  </section>
}
function Clock(){
  const [elapsed,set]=useState(0),[start,run]=useState(null)
  useEffect(()=>{if(start===null)return
    const t=setInterval(()=>set(Math.floor((Date.now()-start)/1000)),250)
    return ()=>clearInterval(t)
  },[start])
  return <div className="line"><b>{Math.floor(elapsed/60)}:{String(elapsed%60).padStart(2,'0')}</b>
  <button onClick={()=>run(start===null?Date.now()-elapsed*1000:null)}>{start===null?'Секундомер':'Пауза'}</button>
  <button onClick={()=>{run(null);set(0)}}>Сброс</button></div>
}
function Session({plan,close,complete}){
  const [index,at]=useState(-1),[coach,confirm]=useState(false)
  const list=stages(plan),step=list[index]
  const [label,url]=sources[plan.source]
  return <div className="stack">
    <button className="text" onClick={close}>← К комплексам</button>
    <h3>{plan.title}</h3><small>{levels[plan.level]} · {plan.gear}</small>
    {plan.focus&&<p>{plan.focus}</p>}
    {step?<div className="stack" aria-live="polite">
      <small>Этап {index+1} / {list.length}</small><h2>{step[0]}</h2><strong>{step[1]}</strong><p>{step[2]}</p>
      <Clock key={index}/>
      <p>Между упражнениями отдыхай до восстановления дыхания. При боли остановись.</p>
      <div className="line"><button onClick={()=>at(index-1)}>Назад</button><button className="primary" onClick={()=>index===list.length-1?complete():at(index+1)}>{index===list.length-1?'Записать занятие':'Дальше →'}</button></div>
    </div>:<>
      <p>Разминка 5 мин · {plan.rounds===2?'2 круга':'1 круг'} · заминка 3 мин. Отдых между заданиями 45–90 с или дольше по самочувствию. Без боли, в спокойном темпе.</p>
      {list.slice(1,1+plan.steps.length).map(([n,d,t],i)=><details key={i}><summary>{i+1}. {n} · {d.replace('Круг 1/2 · ','')}</summary><p>{t}</p></details>)}
      <small>Пример SOFE, без рецензии тренера. Материал по теме: <a href={url} target="_blank" rel="noreferrer">{label}</a></small>
      {plan.level===2&&<label><input type="checkbox" checked={coach} onChange={e=>confirm(e.target.checked)}/> Я на занятии с тренером. Он проверил технику и разрешил прыжки. При боли, отёке или нестабильности не начинать.</label>}
      <button className="primary" disabled={plan.level===2&&!coach} onClick={()=>at(0)}>Начать</button>
    </>}
  </div>
}
const metrics={
 'Горные лыжи':['Спуски','Над чем работала в поворотах?'],
 'Сноуборд':['Спуски','Какой кант отрабатывала?'],
 'Тайский бокс':['Раунды','Какая связка получилась?'],
 'Бокс':['Раунды','Как работала защита?'],
 'Вейкборд':['Удачные старты','Что получилось на воде?'],
 'Бег':['Километры','Где бежала?'],
 'Ходьба':['Километры','Какой маршрут понравился?'],
 'Велосипед':['Километры','Какой был рельеф?'],
 'Силовые':['Рабочий вес, кг','Упражнение, подходы и повторы'],
 'Плавание':['Метры','Стиль и длина бассейна'],
 'Барре':['Подходы','Какое движение отрабатывала?'],
 'Падел':['Геймы','Какой удар отрабатывала?'],
 'Теннис':['Геймы','Над чем работала на корте?'],
 'Пилатес':['Упражнения','Что стало легче контролировать?'],
 'Йога':['Асаны','Какая поза стала устойчивее?'],
 'Танцы':['Связки','Какой фрагмент выучила?']
}
function SportLog({sport}){
 const {prefs,save}=useClub()
 const [label,hint]=metrics[sport]
 const logs=prefs.history.filter(h=>h.sport===sport&&h.metric)
 const [msg,set]=useState('')
 function add(e){
  e.preventDefault()
  const form=e.currentTarget,fields=new FormData(form)
  const metric={label,value:Number(fields.get('value')),minutes:Number(fields.get('minutes')),note:fields.get('note').trim()}
  const title=label+': '+metric.value+' · '+metric.minutes+' мин'+(metric.note?' · '+metric.note:'')
  save({history:[{sport,metric,title,date:dayKey()},...prefs.history]})
  form.reset();set('Записано в отчёт')
 }
 return <details><summary>Своя тренировка · {label.toLowerCase()}</summary>
 <form onSubmit={add} className="journal stack">
 <p>{sport} · сегодня. Для занятий вне курса SOFE.</p>
 <div className="choices"><label>{label}<input required name="value" type="number" step={['Километры','Рабочий вес, кг'].includes(label)?'0.01':'1'} min="0" max="100000"/></label>
 <label>Минуты<input type="number" min="1" max="1440" name="minutes" required/></label></div>
 <label>{hint}<input name="note" maxLength="100"/></label>
 <button className="green">Записать занятие</button><small role="status">{msg}</small>
 {logs.slice(0,3).map((h,i)=><div className="line" key={i}><p>{h.date} · {h.title}</p><button className="text" type="button" onClick={()=>{save({history:prefs.history.filter(x=>x!==h)});set('Удалено')}}>Удалить</button></div>)}
 </form></details>
}
export function Training(){
  const {prefs,chosen,active,focus,save,account}=useClub()
  const [plan,open]=useState(null),[notice,notify]=useState('')
  const {list,done,next}=progress(prefs,active)
  const coached=sports[active].slice(2).filter(p=>p.level===2)
  const today=prefs.history.some(h=>h.sport===active&&h.date===dayKey())
  return <section className="club panel">
    {plan?<Session plan={plan} close={()=>open(null)} complete={()=>{
      save({history:[{sport:active,title:plan.title,date:dayKey(),number:plan.number},...prefs.history]})
      notify('Занятие записано в профиль');open(null)
      if(account!=='guest')api.post('/workouts/log',{date:dayKey(),notes:active+' · '+plan.title})
        .catch(()=>notify('Занятие сохранено только на устройстве'))
    }}/>:<>
    <h3>Спортивная подготовка</h3>
    <select aria-label="Вид спорта" value={active} onChange={e=>{focus(e.target.value);notify('')}}>
      {[...chosen,...names.filter(n=>!chosen.includes(n))].map(n=><option key={n} value={n}>{n}</option>)}
    </select>
    <SportLog key={active} sport={active}/>
    {notice&&<p role="status">{notice}</p>}
    <div className="line"><strong>{next?'Следующее занятие':'Курс пройден'}</strong><small>{['База','Развитие','Закрепление','Завершено'][Math.floor(done.size/2)]} · {done.size} / 6</small></div>
    <div className="rail"><div style={{width:done.size/6*100+'%'}}/></div>
    {today&&<p>Сегодня уже есть запись. Следующий этап можно оставить на другой день.</p>}
    {next&&<button className="lesson" onClick={()=>open(next)}>{next.title}<i className="ti ti-chevron-right" aria-hidden="true"/></button>}
    <details><summary>Все занятия</summary><div className="stack">
    <p>Переходи дальше, когда уверенно выполняешь текущий этап. Можно повторить занятие или выбрать знакомый уровень.</p>
    {list.map(p=><button key={p.number} onClick={()=>open(p)}>{done.has(p.number)?'✓ ':''}{p.number}. {p.title}<br/><small>{p.rounds} × {p.steps.length} упр. · {p.gear}</small></button>)}</div></details>
    {coached.map(p=><button key={p.title} onClick={()=>open(p)}><small>Отдельно · только с тренером</small><br/>{p.title} →</button>)}
    </>}
  </section>
}
