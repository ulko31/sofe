import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './MapScreen.css'
import {catalogue,queries,foodQueries,searchLink} from '../places'
import { useClub } from '../Club'
import { matches } from '../sports'
import { useState, useEffect, useRef } from 'react'
import { useTelegram } from '../hooks/useTelegram'
import api from '../utils/api'


const DEFAULT_CENTER = [59.938, 30.315]

const CATEGORIES = [
  { id: 'all', label: 'Все', icon: '🗺' },
  { id: 'studio', label: 'Студии', icon: '🏋️' },
  { id: 'cafe', label: 'Кафе', icon: '🥗' },
  { id: 'spa', label: 'Спа', icon: '💆' },
  { id: 'friends', label: 'Подруги', icon: '👯' }
]

export default function MapScreen({ user, demo = false }) {
  const {chosen,active:current,prefs}=useClub()
  const [active,focus]=useState(current)
  const [city,setCity]=useState(false)
  const [area,locate]=useState('')
  const [district,enter]=useState('')
  const [unavailable,fail]=useState(false)

  const [cafe,pickCafe]=useState(foodQueries[prefs.food])
  const [category, setCategory] = useState('all')
  const query=category==='cafe'?cafe:category==='spa'?'Спа':active
  const searchCity=city&&category!=='friends'
  const lookupArea=value=>['Санкт-Петербург',value,category==='all'?'спортивные клубы':category==='studio'?queries[active]:query].join(' ')


  const { haptic } = useTelegram()
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const [selected, setSelected] = useState(null)

  const [userLocation, setUserLocation] = useState(null)
  const [places, setPlaces] = useState([])
  const [friends, setFriends] = useState([])


  // Load places from public API
  useEffect(() => {
    const request=demo
      ? fetch('https://sofe-1615.onrender.com/api/places',{credentials:'omit',signal:globalThis.AbortSignal?.timeout?.(45000)}).then(r=>r.json()).then(data=>({data}))
      : api.get('/places')
    request.then(r => {
      setPlaces(Array.isArray(r.data)?r.data:[])
    }).catch(() => fail(true))

    if(demo)return
    api.get('/friends').then(r => {
      setFriends((r.data || []).filter(f => f.share_location && f.lat && parseFloat(f.lat) !== 0))
    }).catch(() => {})
  }, [demo])

  const placesGrouped=catalogue(places)

  const friendPlaces = friends.map(f => ({
    id: 'f_' + f.id, type: 'friends',
    name: f.name || f.username || 'Подруга',
    address: 'Обновлено недавно',
    coords: [parseFloat(f.lat), parseFloat(f.lng)],
    color: '#FF9800', emoji: '👩', tags: [], rating: 0, branches: []
  }))

  const allItems = [...placesGrouped, ...friendPlaces]
  const candidates = category === 'all' ? allItems
    : category === 'friends' ? friendPlaces
    : placesGrouped.filter(p => p.type === category)

  const filtered=category==='studio'?candidates.filter(p=>p.tags.includes(active)||matches(p,[active])&&!(active==='Бокс'&&matches(p,['Тайский бокс']))):candidates
  const term=lookupArea(area)
  const widget='https://yandex.ru/map-widget/v1/?'+new URLSearchParams({text:term})
  const [failedTiles,tilesError]=useState(false)
  const missing=filtered.filter(p=>!p.coords)
  useEffect(()=>{
    if(searchCity||!mapRef.current)return
    const map=L.map(mapRef.current,{zoomControl:false,attributionControl:true})
    mapInstanceRef.current=map
    map.attributionControl.setPrefix(false)
    L.control.zoom({position:'topright'}).addTo(map)
    const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map)
    tiles.on('tileerror',()=>tilesError(true))
    tiles.on('tileload',()=>tilesError(false))
    const observer=new ResizeObserver(()=>map.invalidateSize())
    observer.observe(mapRef.current)
    return ()=>{observer.disconnect();map.remove();mapInstanceRef.current=null}
  },[searchCity])

  useEffect(()=>{
    const map=mapInstanceRef.current
    if(!map||searchCity)return
    const layer=L.layerGroup().addTo(map)
    const bounds=L.latLngBounds([])
    for(const place of filtered){
      if(!place.coords||!place.coords.every(Number.isFinite))continue
      const label=document.createElement('span')
      label.textContent=place.name
      const icon=L.divIcon({className:'sofe-pin pin-'+place.type,iconSize:[26,26],iconAnchor:[13,26]})
      L.marker(place.coords,{icon,title:place.name,riseOnHover:true}).bindTooltip(label,{direction:'top',offset:[0,-24]})
        .on('click',()=>{haptic('light');setSelected(place);map.panTo(place.coords)}).addTo(layer)
      bounds.extend(place.coords)
    }
    if(bounds.isValid())map.fitBounds(bounds,{padding:[28,32],maxZoom:15})
    else map.setView(DEFAULT_CENTER,11)
    if(userLocation){
      L.circleMarker(userLocation,{radius:8,color:'white',fillColor:'#4682ff',fillOpacity:1}).addTo(layer)
      map.setView(userLocation,14)
    }
    return ()=>layer.remove()
  },[searchCity,category,places,friends,active,userLocation])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: demo?'calc(100dvh - 36px)':'100dvh', background: 'var(--bg)', position: 'relative' }}>
      {/* Header */}
      <div style={{ padding: '48px 16px 12px', background: 'var(--white)', borderBottom: '0.5px solid var(--border)', flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <h2 style={{ fontSize: 20, fontWeight: 900 }}>Карта</h2>
        <button hidden={searchCity} onClick={() => {
          setCity(false);navigator.geolocation?.getCurrentPosition(
            pos => {
              setUserLocation([pos.coords.latitude, pos.coords.longitude])

            },
            () => alert('Разреши геолокацию в настройках Telegram')
          )
        }} style={{ background: 'var(--pink-light)', border: 'none', borderRadius: 20, padding: '6px 12px', color: 'var(--pink)', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'Nunito, sans-serif' }}>
          📍 Моя позиция
        </button>
      </div>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
          {CATEGORIES.map(cat => (
            <button key={cat.id} onClick={() => { haptic('light'); setUserLocation(null);setCategory(cat.id); setSelected(null) }}
              style={{ flexShrink: 0, padding: '7px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'Nunito, sans-serif', whiteSpace: 'nowrap', border: 'none', background: category === cat.id ? 'var(--pink)' : 'var(--bg)', color: category === cat.id ? 'white' : 'var(--text-muted)', transition: 'all 0.15s' }}>
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="club map-tools">
        {category!=='friends'&&<>
        <div className="choices">{['Поиск по городу','Места SOFE'].map((t,i)=><button key={t} aria-pressed={city===(i===0)} onClick={()=>{setCity(i===0);setSelected(null)}}>{t}</button>)}</div>
        {category==='cafe'&&city&&<select aria-label="Поиск кафе" value={cafe} onChange={e=>pickCafe(e.target.value)}>
          {[...foodQueries,'Завтраки','Боулы','Вегетарианское кафе'].map(t=><option key={t}>{t}</option>)}</select>}
        {(category==='studio'||category==='all')&&<select aria-label="Спорт на карте" value={category==='all'?'':active} onChange={e=>{setUserLocation(null);focus(e.target.value);setSelected(null);setCategory('studio')}}>
          {category==='all'&&<option disabled value="">Выбрать спорт</option>}
          {[...new Set([...chosen,...Object.keys(queries)])].map(n=><option key={n}>{n}</option>)}</select>}
        {city&&<><form className="area-search" onSubmit={e=>{e.preventDefault();locate(district.trim())}}>
        <i aria-hidden="true" className="ti ti-map-pin"/>
        <input type="search" aria-label="Метро или район" placeholder="Метро или район" value={district} onChange={e=>{enter(e.target.value);if(!e.target.value)locate('')}}/>
        <button type="submit" aria-label="Найти"><i className="ti ti-search"/></button>
        <a target="_blank" rel="noreferrer" aria-label="Открыть в Яндекс Картах" href={searchLink(lookupArea(district.trim()))}>Яндекс ↗</a></form></>}
        </>}
        {!searchCity&&unavailable&&<small>Места из админки не загрузились. Показываем подборку SOFE.</small>}
      </div>
      <div className="sofe-map">
        {searchCity?<iframe title="Поиск Яндекса" src={widget}/>:<div ref={mapRef} className="venue-map"/>}
        {!searchCity&&!selected&&<div className="map-caption">
          {failedTiles?<a href={searchLink(term)} target="_blank" rel="noreferrer">Открыть Яндекс Карты ↗</a>:filtered.length===0?(category==='friends'?'Нет подруг с геолокацией':'Пока нет мест'):<>На карте · {filtered.length-missing.length}</>}
          {!!missing.length&&<details><summary>Без координат · {missing.length}</summary>{missing.map(p=><a key={p.id} href={searchLink(p.lookup)} target="_blank" rel="noreferrer">{p.name} ↗</a>)}</details>}
        </div>}
      </div>
      {/* Selected place card */}
      {selected && (
        <div style={{ maxHeight:"68%",overflowY:"auto",position: 'absolute', bottom: 0, left: 0, right: 0, background: 'var(--white)', borderRadius: '20px 20px 0 0', padding: 20, boxShadow: '0 -4px 20px rgba(0,0,0,0.1)', zIndex: 10, paddingBottom: 'max(90px, env(safe-area-inset-bottom))' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flex: 1 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: selected.type === 'cafe' ? 'var(--green-light)' : selected.type === 'spa' ? '#F3E5F5' : selected.type === 'friends' ? '#FFF3E0' : 'var(--pink-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>
                {selected.emoji}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 16, fontWeight: 900 }}>{selected.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{selected.address}</div>
                {selected.rating > 0 && <div style={{ fontSize: 12, color: '#FFB347', marginTop: 2 }}>★ {selected.rating}</div>}
              </div>
            </div>
            <button onClick={() => {setSelected(null)}} style={{ color: 'var(--text-muted)', fontSize: 20, background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
              ×
            </button>
          </div>

          {(selected.tags || []).length > 0 && (
            <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
              {selected.tags.map(tag => <span key={tag} className="badge badge-pink" style={{ fontSize: 11 }}>{tag}</span>)}
            </div>
          )}

          {selected.description && (
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.5 }}>{selected.description}</div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button hidden={!selected.coords||!!selected.lookup}  onClick={() => { haptic('medium'); window.open(`https://yandex.ru/maps/?rtext=~${selected.coords[0]},${selected.coords[1]}&rtt=auto`, '_blank') }}
              className="btn-primary" style={{ display:selected.lookup?"none":"flex",flex: 1 }}>
              <i className="ti ti-navigation" style={{ marginRight: 6 }} /> Маршрут
            </button>
            {selected.lookup&&<a className="btn-primary" style={{textAlign:'center'}} target="_blank" rel="noreferrer" href={searchLink(selected.lookup)}>На карте ↗</a>}
            {selected.phone && (
              <button onClick={() => window.open(`tel:${selected.phone}`)} className="btn-outline" style={{ flex: 1 }}>Позвонить</button>
            )}
            {selected.website && (
              <button onClick={() => window.open(selected.website, '_blank')} className="btn-outline" style={{ flex: 1 }}>Сайт</button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
