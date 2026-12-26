import {sports} from './sports.js'
export const films={
  "Горные лыжи": [
    "7arBctH9X2Q",
    "ОФП в межсезонье · Иван Лузин",
    "Разбор"
  ],
  "Вейкборд": [
    "15KZ-swzWE8",
    "Старт на воде"
  ],
  "Тайский бокс": [
    "1N6AAHhKFNg",
    "Удары руками · 10 мин",
    "Техника"
  ],
  "Бокс": [
    "tdYRCl-3Ohk",
    "Координационная лестница"
  ],
  "Бег": [
    "wRkeBVMQSgg",
    "Техника бега"
  ],
  "Силовые": [
    "34o5-VAoEDs",
    "Всё тело с двумя гантелями · 20 мин",
    "Тренировка"
  ],
  "Пилатес": [
    "Xdxo8vbRkHg",
    "На коврике · 27 мин"
  ],
  "Ходьба": [
    "P_pOMGfLCrc",
    "Ходьба дома · 30 мин"
  ],
  "Падел": [
    "G6IlqAev2dk",
    "Два упражнения на воллей"
  ],
  "Теннис": [
    "ay8Qyx1QIcU",
    "Передвижения по корту"
  ],
  "Плавание": [
    "IKWGF4kP8Cs",
    "Пловцам на суше · 30 мин"
  ],
  "Велосипед": [
    "YKCy0HlH55M",
    "Велотренажёр · 20 мин"
  ],
  "Йога": [
    "fRel1c8aV7s",
    "Йога для баланса"
  ],
  "Барре": [
    "EYFIb4VS7BM",
    "Барре · 35 мин"
  ],
  "Танцы": [
    "ZSlp52IDzu0",
    "Танцевальное кардио · 10 мин"
  ],
  "Сноуборд": [
    "y4s4jS35R7M",
    "Подготовка к склону · 30 мин"
  ]
}
// Supplemental blocks: sequence, equipment, coaching focus.
const blocks={
 'Горные лыжи':['ski edge step land balance','Стена','После бокового шага зафиксируй стойку. Следи за направлением коленей.'],
 'Вейкборд':['wake handle hinge pull bird','Полотенце, резинка и коврик','Сохраняй натяжение резинки под контролем. Меняй ведущую ногу на полу.'],
 'Тайский бокс':['guard jab thai cover knee','Стена','После каждого движения возвращай руки к лицу. Работай без контакта.'],
 'Бокс':['guard jab pair cover guard','Свободная зона','После каждой связки меняй направление выхода. Сохраняй дистанцию.'],
 'Бег':['march jog walk jog walk','Ровная дорожка','Поддерживай разговорный темп. Если трудно, перейди на шаг.'],
 'Силовые':['hinge squat pull wall core','Стул, стена, резинка и коврик','Управляй обратной фазой движения, без рывков.'],
 'Пилатес':['breath bridge bird core cat','Коврик','Сохраняй ровное положение таза на смене сторон.'],
 'Ходьба':['stride walk march walk calf','Опора','Меняй длину шага без потери плавности.'],
 'Падел':['step volley court volley step','Ракетка и корт','Чередуй стороны воллея и возвращай ракетку перед собой.'],
 'Теннис':['court swing step swing volley','Ракетка и площадка','Чередуй форхенд и бэкхенд без мяча. Возвращайся в центр.'],
 'Плавание':['slides swim bird core pull','Стена, коврик и резинка','Удерживай длинную линию корпуса без прогиба в пояснице.'],
 'Велосипед':['bike spin bike spin bike','Велотренажёр','Следи за плавностью педалирования на сменах ритма.'],
 'Йога':['breath cat bird balance tree','Стена и коврик','Сохраняй ровное дыхание при переходах.'],
 'Барре':['point calf barre balance point','Станок','Контролируй перенос веса на опорную ногу.'],
 'Танцы':['dance rhythm step rhythm dance','Свободная зона','Во втором круге меняй ведущую ногу, не ускоряя музыку.'],
 'Сноуборд':['shift hinge squat land balance','Стена и стул','Чередуй перенос веса и остановку без отрыва стоп.']
}
export function course(sport){
 const [a,b]=sports[sport].slice(2)
 const [keys,gear,focus]=blocks[sport]
 const steps=keys.split(' ')
 const special={...b,gear,focus,steps}
 return [
  {...a,rounds:1},
  {...b,rounds:1},
  {...special,title:'Связки и координация',rounds:1},
  {...a,title:'Повтор базы · устойчивость',rounds:2,focus},
  {...b,title:b.title+' · два круга',rounds:2},
  {...special,title:'Контрольный комплекс',rounds:2}
 ].map((p,i)=>({...p,number:i+1}))
}
export function progress(prefs,sport){
 const list=course(sport)
 const done=new Set(prefs.history.filter(h=>h.sport===sport&&h.number).map(h=>h.number))
 const next=list.find(p=>!done.has(p.number))
 return {list,done,next}
}
export function tagged(w,sport){
 const key=[w.sport,w.type,w.name,w.tags].join(' ').toLowerCase()
 if(sport==='Бокс'&&/тайск|муай/.test(key))return false
 return key.includes(sport.toLowerCase())||sport==='Тайский бокс'&&key.includes('муай')
}
