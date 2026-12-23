export function datesFor(days,now=new Date()){
 return Array.from({length:days},(_,i)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()-days+1+i,12).toLocaleDateString('sv-SE'))
}
export function activity(history,dates){
 const set=new Set(dates)
 const sessions=history.filter(h=>set.has(h.date))
 const counts=new Map()
 for(const s of sessions)counts.set(s.sport,(counts.get(s.sport)||0)+1)
 return {sessions,activeDays:new Set(sessions.map(s=>s.date)).size,counts:[...counts]}
}
export const labs={
 'Ферритин':['железа','Iron',[['Чечевица',/чечевиц/],['Фасоль',/фасол/],['Говядина',/говя[дж]/]],'нг/мл'],
 'Витамин B12':['витамина B12','VitaminB12',[['Яйца',/яйц|яичн/],['Молоко',/молоко|молока/],['Лосось',/лосос|с[её]мг/]],'пг/мл'],
 '25(OH)D':['витамина D','VitaminD',[['Форель',/форел/],['Лосось',/лосос|с[её]мг/],['Скумбрия',/скумбри/]],'нг/мл'],
 'Фолат':['фолата','Folate',[['Шпинат',/шпинат/],['Спаржа',/спарж/],['Брокколи',/брокколи/]],'нг/мл']
}
export function appearances(key,days){
 return labs[key][2].map(([label,re])=>[label,days.filter(d=>d.names?.some(n=>typeof n==='string'&&re.test(n.toLowerCase()))).length])
}
export function compare(value,low,high){
 const values=[value,low,high].map(s=>/^\d+([.,]\d+)?$/.test(s.trim())?Number(s.replace(',','.')):NaN)
 const [v,l,h]=values
 if(!values.every(Number.isFinite)||l>=h)return null
 return v<l?'Ниже диапазона бланка':v>h?'Выше диапазона бланка':'В пределах диапазона бланка'
}
