import {useState} from 'react'
import {activity,labs,appearances,compare} from './report.js'

function Lab({rows}){
 const [key,pick]=useState('Ферритин')
 const [input,change]=useState(['','',''])
 const [nutrient,slug,,unit]=labs[key]
 const result=compare(...input)
 const logged=rows.filter(d=>d.names?.length)
 return <details>
  <summary>Анализы и питание</summary>
  <div className="stack">
   <select aria-label="Анализ" value={key} onChange={e=>{pick(e.target.value);change(['','',''])}}>
    {Object.keys(labs).map(n=><option key={n}>{n}</option>)}
   </select>
   <p>По желанию введи результат и обе границы из своего бланка в одних единицах (например, {unit}). Значения не сохраняются и не отправляются на сервер.</p>
   <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:6}}>
    {['Результат','От','До'].map((name,i)=><label key={name}>{name}
     <input style={{width:'100%',padding:9}} autoComplete="off" inputMode="decimal" value={input[i]} onChange={e=>change(input.map((v,j)=>i===j?e.target.value:v))}/>
    </label>)}
   </div>
   {input.every(Boolean)&&<strong role="status">{result||'Проверь числа и порядок границ'}</strong>}
   <p>Сравнение с бланком не определяет причину отклонения. Обсуди результат с врачом.</p>
   <strong>Примеры источников {nutrient}</strong>
   <p>{logged.length?'Дней с записями еды: '+logged.length+'. Считаем упоминания по названию блюда, без оценки порций и состава.':'Нет записей еды за период. Ниже только примеры продуктов.'}</p>
   {appearances(key,logged).map(([label,count])=><div className="line" key={label}><span>{label}</span>{!!logged.length&&<small>{count?count+' из '+logged.length+' дн.':'Не найдено в записях'}</small>}</div>)}
   <p>Отсутствие записи не означает нехватку вещества. Список не меняется от результата анализа.</p>
   <a target="_blank" rel="noreferrer" href={'https://ods.od.nih.gov/factsheets/'+slug+'-HealthProfessional/'}>Справочник NIH</a>
  </div>
 </details>
}
function BMI({user}){
 const [kg,weight]=useState(user?.weight||'')
 const [cm,height]=useState(user?.height||'')
 const w=Number(String(kg).replace(',','.')),h=Number(String(cm).replace(',','.'))
 return <details><summary>Индекс массы тела · 20+</summary>
 <div className="stack">
 <div className="line">{[['Рост, см',cm,height],['Вес, кг',kg,weight]].map(([label,v,f])=><label key={label}>{label}<input style={{width:'100%'}} inputMode="decimal" value={v} onChange={e=>f(e.target.value)}/></label>)}</div>
 {cm&&kg?<b>{w>0&&w<800&&h>50&&h<300?'ИМТ: '+(w/(h/100)**2).toFixed(1)+' кг/м²':'Проверь рост и вес'}</b>:null}
 <p>ИМТ не различает мышцы и жир. Он не меняет цель питания или нагрузку.</p>
 </div></details>
}
export default function Report({history,dates,rows,user}){
 const {sessions,activeDays,counts}=activity(history,dates)
 const protein=rows.filter(r=>r.names?.length&&r.protein>0)
 return <>
 <section className="club panel">
 <h3>Тренировки</h3>
 <div className="line"><span>Завершено <b>{sessions.length}</b></span><span>Активных дней <b>{activeDays}</b></span></div>
 {counts.map(([n,c])=><div className="line" key={n}><span>{n}</span><b>{c}</b></div>)}
 {!!sessions.length&&<details><summary>Дневник занятий</summary>{sessions.map((h,i)=><p key={i}>{h.date} · {h.title}</p>)}</details>}
 <small>Занятия, отмеченные на этом устройстве. Повторы считаются отдельно.</small>
 </section>
 <section className="club panel">
 {protein.length>0&&<div><b>Белок · {Math.round(protein.reduce((s,d)=>s+Number(d.protein),0)/protein.length)} г в среднем</b><p>Только дни с указанным белком: {protein.length} из {dates.length}. Записи могут быть неполными.</p></div>}
 <Lab rows={rows}/>
 {(!user?.age||Number(user.age)>=20)&&<BMI user={user}/>}
 </section>
 </>
}
