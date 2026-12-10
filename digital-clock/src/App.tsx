import { useEffect, useMemo, useState } from 'react'
import { ArrowDownUp, Clock3, Globe2, Plus, Search, Settings2, Sun, Moon, X } from 'lucide-react'

type Zone = { city: string; country: string; timezone: string; flag: string }

const zones: Zone[] = [
  { city: 'New York', country: 'United States', timezone: 'America/New_York', flag: '🇺🇸' },
  { city: 'London', country: 'United Kingdom', timezone: 'Europe/London', flag: '🇬🇧' },
  { city: 'Paris', country: 'France', timezone: 'Europe/Paris', flag: '🇫🇷' },
  { city: 'Nairobi', country: 'Kenya', timezone: 'Africa/Nairobi', flag: '🇰🇪' },
  { city: 'Dubai', country: 'United Arab Emirates', timezone: 'Asia/Dubai', flag: '🇦🇪' },
  { city: 'Tokyo', country: 'Japan', timezone: 'Asia/Tokyo', flag: '🇯🇵' },
  { city: 'Singapore', country: 'Singapore', timezone: 'Asia/Singapore', flag: '🇸🇬' },
  { city: 'Sydney', country: 'Australia', timezone: 'Australia/Sydney', flag: '🇦🇺' },
  { city: 'Los Angeles', country: 'United States', timezone: 'America/Los_Angeles', flag: '🇺🇸' },
  { city: 'Reykjavik', country: 'Iceland', timezone: 'Atlantic/Reykjavik', flag: '🇮🇸' },
]
const defaultZones = ['America/New_York', 'Europe/London', 'Europe/Paris', 'Africa/Nairobi', 'Asia/Tokyo', 'Australia/Sydney']
const timeParts = (date: Date, zone: string, hour12: boolean) => new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12 }).formatToParts(date)
const displayTime = (date: Date, zone: string, hour12: boolean) => {
  const parts = timeParts(date, zone, hour12)
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ''
  return { hours: value('hour'), minutes: value('minute'), seconds: value('second'), period: value('dayPeriod') }
}
const dateLabel = (date: Date, zone: string) => new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(date)
const offsetLabel = (date: Date, zone: string) => {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'shortOffset' }).formatToParts(date)
  return parts.find((part) => part.type === 'timeZoneName')?.value.replace('GMT', 'UTC') ?? 'UTC'
}
const dayPart = (date: Date, zone: string) => Number(new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', hourCycle: 'h23' }).format(date))

function App() {
  const [now, setNow] = useState(() => new Date())
  const [selectedZones, setSelectedZones] = useState(defaultZones)
  const [is24Hour, setIs24Hour] = useState(false)
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [sortByOffset, setSortByOffset] = useState(false)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const availableZones = zones.filter((zone) => !selectedZones.includes(zone.timezone))
  const matchingZones = availableZones.filter((zone) => `${zone.city} ${zone.country} ${zone.timezone}`.toLowerCase().includes(query.trim().toLowerCase()))
  const clockZones = useMemo(() => {
    const list = selectedZones.map((timezone) => zones.find((zone) => zone.timezone === timezone)).filter((zone): zone is Zone => Boolean(zone))
    return sortByOffset ? [...list].sort((a, b) => dayPart(now, a.timezone) - dayPart(now, b.timezone)) : list
  }, [selectedZones, sortByOffset, now])

  const addZone = (timezone: string) => {
    setSelectedZones((current) => current.includes(timezone) ? current : [...current, timezone])
    setQuery('')
    setShowAdd(false)
  }

  const removeZone = (timezone: string) => setSelectedZones((current) => current.filter((zone) => zone !== timezone))

  return <main className="page-shell">
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Worldtime home"><span className="brand-icon"><Clock3 size={19} /></span>worldtime<span className="brand-dot">.</span></a>
      <div className="topbar-right"><span className="live-indicator"><i /> LIVE</span><button className="format-toggle" onClick={() => setIs24Hour((current) => !current)} aria-label={`Switch to ${is24Hour ? '12' : '24'} hour time`}><Settings2 size={16} /><span>{is24Hour ? '24-hour' : '12-hour'}</span><span className="toggle-track"><i className={is24Hour ? 'on' : ''} /></span></button></div>
    </header>

    <section className="intro" id="top">
      <div className="intro-copy"><div className="overline"><Globe2 size={15} /> A little perspective</div><h1>Your time,<br /><span>everywhere.</span></h1><p>Keep a moment in mind for the people and places that matter to you.</p><div className="intro-time"><span>YOUR LOCAL TIME</span><strong>{new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: is24Hour }).format(now)}</strong><small>{new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(now)}</small></div></div>
      <div className="orbital" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="globe"><span>◉</span></div><div className="orbit-dot dot-one" /><div className="orbit-dot dot-two" /><div className="orbit-dot dot-three" /><div className="orbit-label label-one">UTC−7</div><div className="orbit-label label-two">UTC+0</div><div className="orbit-label label-three">UTC+9</div></div>
    </section>

    <section className="clock-section" aria-labelledby="clock-heading">
      <div className="section-head"><div><div className="overline"><span className="tiny-line" /> WORLD CLOCKS</div><h2 id="clock-heading">Right now, around the world</h2><p>Time updates every second, wherever you are.</p></div><div className="head-actions"><button className={`sort-button ${sortByOffset ? 'sort-active' : ''}`} onClick={() => setSortByOffset((current) => !current)}><ArrowDownUp size={16} /> {sortByOffset ? 'Sorted by hour' : 'Your order'}</button><button className="add-button" onClick={() => { setShowAdd((current) => !current); setQuery('') }} aria-expanded={showAdd}><Plus size={18} /> Add city</button></div></div>

      {showAdd && <div className="add-panel"><div className="add-panel-title"><div><strong>Add a time zone</strong><small>Choose a city to add to your clocks.</small></div><button className="icon-button" onClick={() => setShowAdd(false)} aria-label="Close add city panel"><X size={18} /></button></div><label className="city-search"><Search size={17} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search city or country" aria-label="Search cities" /></label><div className="city-results">{matchingZones.length ? matchingZones.map((zone) => <button className="city-option" key={zone.timezone} onClick={() => addZone(zone.timezone)}><span className="flag">{zone.flag}</span><span><strong>{zone.city}</strong><small>{zone.country}</small></span><span className="city-offset">{offsetLabel(now, zone.timezone)}</span><Plus size={16} /></button>) : <p className="no-cities">{availableZones.length ? 'No cities match that search.' : 'You’ve added all available cities.'}</p>}</div></div>}

      {clockZones.length ? <div className="clock-grid">{clockZones.map((zone, index) => {
        const time = displayTime(now, zone.timezone, is24Hour)
        const hour = dayPart(now, zone.timezone)
        const isDay = hour >= 6 && hour < 18
        const localDay = dateLabel(now, zone.timezone) !== dateLabel(now, Intl.DateTimeFormat().resolvedOptions().timeZone)
        return <article className={`clock-card ${index === 0 ? 'featured-clock' : ''}`} key={zone.timezone}>
          <div className="clock-card-top"><div className="city-heading"><span className="flag">{zone.flag}</span><div><h3>{zone.city}</h3><span>{zone.country}</span></div></div><button className="icon-button remove-button" onClick={() => removeZone(zone.timezone)} aria-label={`Remove ${zone.city} clock`} title="Remove clock"><X size={17} /></button></div>
          <div className="card-meta"><span className="zone-offset">{offsetLabel(now, zone.timezone)}</span><span className="day-night">{isDay ? <Sun size={14} /> : <Moon size={14} />}{isDay ? 'Daytime' : 'Night'}</span></div>
          <div className="clock-time" aria-label={`${zone.city}: ${time.hours}:${time.minutes}:${time.seconds}${time.period ? ` ${time.period}` : ''}`}><span>{time.hours}</span><i>:</i><span>{time.minutes}</span><i>:</i><span>{time.seconds}</span>{time.period && <small>{time.period}</small>}</div>
          <div className="clock-date">{dateLabel(now, zone.timezone)}{localDay && <span className="next-day">{dateLabel(now, zone.timezone).split(',')[0] !== dateLabel(now, Intl.DateTimeFormat().resolvedOptions().timeZone).split(',')[0] ? 'Different day' : ''}</span>}</div>
          <div className="card-bottom"><span>{zone.timezone.replaceAll('_', ' ')}</span><span className="live-dot"><i /> Live</span></div>
        </article>
      })}</div> : <div className="empty-state"><Globe2 size={26} /><h3>Your clocks are all cleared</h3><p>Add a city to start your world clock.</p><button className="add-button" onClick={() => setShowAdd(true)}><Plus size={17} /> Add a city</button></div>}
    </section>
    <footer><span>WORLD TIME, ONE SECOND AT A TIME.</span><span>Uses your device clock · Time zones update automatically for daylight saving</span></footer>
  </main>
}

export default App
