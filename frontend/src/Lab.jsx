import {useState} from 'react'
import {useClub,dayKey} from './Club'
import {labs,compare,appearances} from './report'
import api from './utils/api'
import './journal.css'

const descriptions={
 'Ферритин':'Белок, который запасает железо. Результат косвенно отражает его запасы.',
 'Витамин B12':'Показатель уровня B12. Этот витамин участвует в работе нервной системы и образовании клеток крови.',
 '25(OH)D':'Основная форма витамина D, которую измеряют в крови для оценки обеспеченности им.',
 'Фолат':'Показатель уровня витамина B9, который нужен для образования новых клеток.'
}
const patterns=[/ферритин|ferritin/i,/(?:витамин\s*)?[bв]12/i,/25\s*\([oо][hн]\)\s*d|витамин\s*d/i,/фолат|фолиев\w*|folate/i]
const fields=['Результат','Нижняя граница','Верхняя граница']
export function Lab({rows=[],dates,assistant,demo}){
 const {prefs,save}=useClub()
 const [name,pick]=useState('Ферритин'),[unit,units]=useState('нг/мл')
 const [input,change]=useState(['','','']),[date,choose]=useState(dayKey)
 const [attachment,attach]=useState(null)
 const [text,show]=useState(''),[page,setPage]=useState(1),[busy,wait]=useState(false)
 const [question,ask]=useState('')
 const [reply,answer]=useState(''),[note,status]=useState(''),[custom,set]=useState('')
 const key=name==='Другой'?custom.trim():name
 const result=compare(...input)
 const details=labs[name]
 const journal=prefs.results||[]
 const same=journal.slice().reverse().filter(r=>r.key===key&&r.unit===unit.trim()).sort((a,b)=>a.date.localeCompare(b.date))
 const period=same.filter(r=>!dates||dates.includes(r.date))
 const valid=key&&date&&date<=dayKey()&&unit.trim()&&/^\d+([.,]\d+)?$/.test(input[0])&&Number.isFinite(Number(input[0].replace(',','.')))&&(result||(!input[1]&&!input[2]))
 function reset(n,v=''){pick(n);units(labs[n]?.[3]||'');change([v,'','']);answer('');status('')}
 async function read(file,num=1){
  if(!file)return
  attach(file)
  show('');reset(name);choose('');units('')
  if(file.size>10*1024*1024||!Number.isInteger(+num)||num<1)return status('Выбери файл до 10 МБ и укажи номер страницы от 1.')
  wait(true)
  try{
   const value=await (await import('./scan')).scan(file,+num)
   show(value.trim().slice(0,20000));status(value.trim()?'Сверь текст с оригиналом и выбери показатель.':'Текст не найден. Введи результат вручную.')
  }catch{status('Не получилось прочесть файл. Попробуй чёткое фото или введи результат вручную.')}
  finally{wait(false)}
 }
 async function explain(){
  wait(true)
  try{
   const res=await api.post('/ai/chat',{lab:true,message:'Объясни простыми словами значение показателя и сравни только с диапазоном бланка. Без диагноза, назначений, доз и выводов о нехватке продуктов. Какие вопросы задать врачу? '+name+': '+input[0]+' '+unit+', диапазон '+input[1]+'–'+input[2]+'. Вопрос: '+question.trim(),history:[]})
   answer(res.data.reply||'Нет ответа от ассистента')
  }catch{answer('Ассистент недоступен. Сравнение с бланком работает на устройстве.')}
  finally{wait(false)}
 }
 return <div className="journal stack">
 <h3>Дневник анализов</h3>
 <p>Фото и PDF читаются здесь, на устройстве. Сохраняются только подтверждённые записи в этом браузере. На общем устройстве их могут увидеть другие. Очистка данных удалит дневник.</p>
 <label className="lab-upload">
  <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" disabled={busy} onChange={e=>{setPage(1);read(e.target.files[0]);e.target.value=''}}/>
  <i aria-hidden="true" className="ti ti-paperclip"/>
  <span><b>{attachment?.name||'Прикрепить анализы'}</b><small>{attachment?'Выбрать другой файл':'Фото или PDF · до 10 МБ'}</small></span>
  <i aria-hidden="true" className="ti ti-chevron-right"/>
 </label>
 {attachment&&/\.pdf$/i.test(attachment.name)&&<div className="line"><label>Страница PDF<input style={{width:95}} type="number" min="1" value={page} disabled={busy} onChange={e=>setPage(e.target.value)}/></label>
 <button disabled={busy} onClick={()=>read(attachment,page)}>Прочитать</button></div>}
 {busy&&<p role="status">Обработка…</p>}
 {text&&<><textarea aria-label="Распознанный текст" readOnly rows={5} value={text}/>
 {patterns.map((re,i)=>{
  const m=text.match(re)
  if(!m)return null
  const n=Object.keys(labs)[i],v=text.slice(m.index+m[0].length).match(/^[ \t:–-]*(\d+(?:[.,]\d+)?)(?![\d.,])/)
  return <button key={n} onClick={()=>{reset(n,v?.[1]||'');units('')}}>Проверить: {n} {v?.[1]}</button>
 })}
 <button className="text" onClick={()=>{show('');attach(null)}}>Убрать текст</button></>}
 <fieldset disabled={busy} className="stack" style={{border:0,minWidth:0}}>
 <label>Анализ<select value={name} onChange={e=>reset(e.target.value)}>{[...Object.keys(labs),'Другой'].map(k=><option key={k}>{k}</option>)}</select></label>
 {!details&&<input placeholder="Название показателя" maxLength={70} value={custom} onChange={e=>set(e.target.value)}/>}
 <div className="choices"><label>Дата<input type="date" max={dayKey()} value={date} onChange={e=>choose(e.target.value)}/></label>
 <label>Единицы<input maxLength={24} placeholder={details?.[3]} value={unit} onChange={e=>{units(e.target.value);answer('')}}/></label></div>
 <p>Сверь дату и единицы с бланком. Границы необязательны, вводи обе в тех же единицах. Значения со знаками &lt; или &gt; пока не поддерживаются.</p>
 {fields.map((f,i)=><label key={f}>{f}<input inputMode="decimal" value={input[i]} onChange={e=>{answer('');status('');change(input.map((v,j)=>i===j?e.target.value:v))}}/></label>)}
 <p>{descriptions[name]}</p>
 {result&&<strong>{result}</strong>}
 {input[0]&&!valid&&<p>Проверь числа, границы, единицы и дату.</p>}
 <p>Сравнение с бланком не устанавливает диагноз или причину отклонения. Обсуди результат с врачом.</p>
 <button className="green" disabled={!valid} onClick={()=>{
  save({results:[{date,key,unit:unit.trim(),input,id:crypto.randomUUID()},...journal]});status('Запись добавлена');change(['','','']);answer('')
 }}>Сверила с бланком · сохранить</button>
 {assistant&&!demo&&details&&valid&&result&&unit!==details[3]&&<p>Пояснение ИИ доступно только для бланков в {details[3]}. Не заменяй единицы без пересчёта.</p>}
 {assistant&&demo&&<p>В демо доступны справка и сравнение с бланком. Вопросы ИИ доступны в Telegram после входа.</p>}
 {assistant&&!demo&&details&&valid&&result&&unit===details[3]&&<>
 <label>Что хочешь уточнить?<textarea maxLength={400} rows={2} placeholder="Что обсудить с врачом? Без имени и контактов" value={question} onChange={e=>{ask(e.target.value);answer('')}}/></label>
 <p>По кнопке ниже SOFE передаст сервису Groq твой вопрос, название, результат, единицы и границы, без файла. Ответ ИИ может содержать ошибки.</p>
 <button onClick={explain}>Отправить эти значения и объяснить</button></>}
 </fieldset>
 <p role="status">{note}</p>{reply&&<p style={{whiteSpace:'pre-wrap'}}>{reply}</p>}
 <strong>{key} · {unit}</strong>
 <p>За период: {period.map(r=>r.input[0]).join(' → ')||'нет записей'}. Сравнивай результаты одной лаборатории с одинаковыми методами.</p>
 <details><summary>Все записи · {journal.length}</summary>{[...journal].sort((a,b)=>b.date.localeCompare(a.date)).map(r=><div key={r.id}>
 <p>{r.date} · {r.key} · {r.input[0]} {r.unit} {r.input[1]&&' ('+r.input.slice(1).join('–')+')'} {compare(...r.input)}</p>
 <div className="line"><button onClick={()=>{reset(Object.hasOwn(labs,r.key)?r.key:'Другой');set(r.key);units(r.unit)}}>Динамика</button>
 <button onClick={()=>save({results:journal.filter(t=>r.id!==t.id)})}>Удалить</button></div></div>)}</details>
 {details&&<details><summary>Примеры источников {details[0]}</summary>
 <p>По названиям блюд за период, без оценки порций. По анализу нельзя определить, каких продуктов не хватает.</p>
 {appearances(name,rows).map(([label,count])=><p key={label}>{label}{!!rows.length&&' · упоминаний по дням: '+count}</p>)}
 <a target="_blank" rel="noreferrer" href={'https://ods.od.nih.gov/factsheets/'+details[1]+'-HealthProfessional/'}>Справочник NIH</a></details>}
 </div>
}
