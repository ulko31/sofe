const entries=[
 ['Fight Fabrika','наб. Обводного канала, 199–201, лит. К',[59.909798, 30.285739],['Тайский бокс'],'https://kolenom.ru/'],
 ['Saint-P Gym','наб. канала Грибоедова, 7',[59.939068, 30.327367],['Тайский бокс'],'https://kickboxingspb.ru/direction/tajskij-boks-dlya-devushek'],
 ...['ул. Ильюшина, 5 к. 2','Конюшенная пл., 2В'].map((a,i)=>['Алмаз',a,i?[59.940114, 30.326082]:[60.008978, 30.251764],['Тайский бокс','Бокс'],'https://almaz-club.ru/tajskij-boks-dlja-devushek/']),
 ['Паринама','Дибуновская ул., 37',[59.985512, 30.269156],['Йога'],'https://parinama.ru/'],
 ['Fit&Soul','Фарфоровская ул., 7 к. 2, стр. 1',[59.881358, 30.429685],['Йога'],'https://fitandsoul.ru/'],
 ['Yoga Space','пр. Чернышевского, 18',[59.944964, 30.359832],['Йога'],'https://yogaspace.ru/studies'],
 ...['Шуваловский пр., 41 к. 1','ул. Салова, 61, стр. 1'].map((a,i)=>['Fitness House',a,i?[59.885143, 30.368563]:[60.030057, 30.241443],['Силовые'],'https://www.fitnesshouse.ru/club.html']),
 ['Снежный','Ленинградская область, Коробицыно',[60.52665, 29.771853],['Горные лыжи','Сноуборд']],
 ['Северный склон','Ленинградская область, Токсово',[60.155317, 30.549803],['Горные лыжи','Сноуборд']],
 ['Охта Парк','Ленинградская область, Мистолово, ул. Людмилы Кедриной',[60.127005, 30.446227],['Горные лыжи','Сноуборд'],'https://www.ohtapark.ru/contacts/'],
 ['Sunpark','Никольская ул., 9',[60.044385, 30.304555],['Вейкборд'],'https://sunparkspb.ru/contacts/'],
 ['БК «Невский»','ул. Зайцева, 27',[59.876, 30.2712],['Бокс','Тайский бокс'],'https://fightclub-nevskiy.ru/kontakty/'],
 ['Парк 300-летия Санкт-Петербурга','Приморский пр., 74',[59.983059, 30.263662],['Бег','Ходьба','Велосипед'],'https://park300spb.ru/'],
 ['GW Fitness Купчино','Будапештская ул., 76',[59.844148, 30.392226],['Плавание','Силовые'],'https://gwkupchino.ru/'],
 ['Barre Line','Казанская ул., 7В',[59.932564, 30.320342],['Пилатес','Барре']],
 ['ForMe','пр. Шаумяна, 14',[59.934196, 30.41727],['Йога','Барре'],'https://forme-st.ru/'],
 ['Padel PRO','пр. Стачек, 45 к. 2',[59.88758, 30.25852],['Падел']],
 ['Теннисный клуб им. В. И. Никифорова','наб. Мартынова, 40',[59.975045, 30.252914],['Теннис']],
 ['Дива','Светлановский пр., 1',[60.003844, 30.329487],['Танцы'],'https://divastudio.ru/'],
 ['Nomad People','ул. Челюскина, 8',[59.942065, 30.187679],['Кафе'],'https://nomadpeople.ru/cafe'],
 ['Еда и Фитнесс','наб. Мартынова, 38',[59.974204, 30.254307],['Кафе'],'https://zimaletogroup.ru/foodforfitness/']
]
export const additions=entries.map(([name,address,coords,tags,website],i)=>{
 const cafe=tags.includes('Кафе')
 return {name,address,coords,tags,website,id:'spb-'+i,type:cafe?'cafe':'studio',emoji:cafe?'🥗':'📍',branches:[],lookup:address.startsWith('Ленинградская')?address+' '+name:'Санкт-Петербург '+address+' '+name}
})
export const foodQueries=['Кафе с КБЖУ','Белковые блюда','Кафе здорового питания','Кафе']
export function searchLink(query){
 return 'https://yandex.ru/maps/?text='+encodeURIComponent(query)
}

export const queries={'Силовые':'тренажёрный зал','Бокс':'клуб бокса','Тайский бокс':'тайский бокс муай тай','Йога':'студия йоги','Бег':'беговой клуб','Горные лыжи':'горнолыжный курорт','Сноуборд':'школа сноуборда','Вейкборд':'вейк парк','Плавание':'бассейн','Велосипед':'велопрокат','Теннис':'теннисный корт','Падел':'падел клуб','Ходьба':'парк для прогулок','Барре':'barre студия','Танцы':'танцевальная студия','Пилатес':'студия пилатеса'}
export function catalogue(rows){
 const parents=new Map(rows.map(r=>[String(r.id),r]))
 const result=new Map()
 for(const r of rows){
  const parent=parents.get(String(r.parent_id))
  const name=r.name||parent?.name, address=r.address||''
  if(!name)continue
  let tags=r.tags||parent?.tags||[]
  if(typeof tags==='string')try{tags=JSON.parse(tags)}catch{tags=tags.split(',')}
  const coords=+r.lat&&+r.lng?[+r.lat,+r.lng]:null
  if(!coords&&!address)continue
  const key=name+'|'+(address||coords)
  result.set(key,{...r,name,address,type:r.type||parent?.type,tags:Array.isArray(tags)?tags:[],coords,branches:[],lookup:coords?undefined:'Санкт-Петербург '+address+' '+name})
 }
 for(const item of additions){
  const key=item.name+'|'+item.address,existing=result.get(key)
  if(existing){existing.coords??=item.coords;existing.tags=[...new Set([...existing.tags,...item.tags])]}
  else result.set(key,item)
 }
 return [...result.values()]
}
