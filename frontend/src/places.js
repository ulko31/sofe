const entries=[
 ['Охта Парк','Ленинградская область, Мистолово, ул. Людмилы Кедриной',['Горные лыжи','Сноуборд'],'https://www.ohtapark.ru/contacts/'],
 ['Sunpark','Никольская ул., 9',['Вейкборд'],'https://sunparkspb.ru/contacts/'],
 ['БК «Невский»','ул. Зайцева, 27',['Бокс','Тайский бокс'],'https://fightclub-nevskiy.ru/kontakty/'],
 ['Парк 300-летия Санкт-Петербурга','Приморский пр., 74',['Бег','Ходьба','Велосипед'],'https://park300spb.ru/'],
 ['GW Fitness Купчино','Будапештская ул., 76',['Плавание','Силовые'],'https://gwkupchino.ru/'],
 ['Barre Line','Казанская ул., 7В',['Пилатес','Барре']],
 ['ForMe','пр. Шаумяна, 14',['Йога','Барре'],'https://forme-st.ru/'],
 ['Padel PRO','пр. Стачек, 45 к. 2',['Падел']],
 ['Теннисный клуб им. В. И. Никифорова','наб. Мартынова, 40',['Теннис']],
 ['Дива','Светлановский пр., 1',['Танцы'],'https://divastudio.ru/'],
 ['Nomad People','ул. Челюскина, 8',['Кафе'],'https://nomadpeople.ru/cafe'],
 ['Еда и Фитнесс','наб. Мартынова, 38',['Кафе'],'https://zimaletogroup.ru/foodforfitness/']
]
export const additions=entries.map(([name,address,tags,website],i)=>{
 const cafe=tags.includes('Кафе')
 return {name,address,tags,website,id:'spb-'+i,type:cafe?'cafe':'studio',emoji:cafe?'🥗':'📍',branches:[],lookup:address.startsWith('Ленинградская')?address+' '+name:'Санкт-Петербург '+address+' '+name}
})
export const foodQueries=['Кафе с КБЖУ','Белковые блюда','Кафе здорового питания','Кафе']
export function searchLink(query){
 return 'https://yandex.ru/maps/?text='+encodeURIComponent(query)
}
