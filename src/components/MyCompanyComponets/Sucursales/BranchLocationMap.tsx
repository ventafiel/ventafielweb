'use client'

import { useEffect, useRef, useState } from 'react'

const GOOGLE_MAPS_API_KEY =
  process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyBG98X3pZqOR0oe4GuItrZJ_YE05VWZ1IM'

const DEFAULT_CENTER = { lat: 18.486057, lng: -69.931212 }

type Props = {
  open: boolean
  lat?: string | number | null
  lng?: string | number | null
  onChange: (lat: number, lng: number) => void
}

type Engine = 'loading' | 'google' | 'leaflet'

type StreetResult = {
  id: string
  label: string
  lat: number
  lng: number
}

declare global {
  interface Window {
    google?: any
    L?: any
    gm_authFailure?: () => void
  }
}

let googleMapsPromise: Promise<void> | null = null
let leafletPromise: Promise<any> | null = null

function parseCoord(value: string | number | null | undefined) {
  const parsed = typeof value === 'number' ? value : parseFloat(String(value ?? ''))

  if (!Number.isFinite(parsed) || parsed === 0) return null

  return parsed
}

export function loadGoogleMaps() {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.google?.maps?.Map) return Promise.resolve()

  if (!googleMapsPromise) {
    googleMapsPromise = new Promise((resolve, reject) => {
      const callbackName = '__initBranchGoogleMap'

      ;(window as any)[callbackName] = () => {
        resolve()
        delete (window as any)[callbackName]
      }

      const existing = document.getElementById('google-maps-branch-script')

      if (existing) {
        if (window.google?.maps?.Map) resolve()

        return
      }

      const script = document.createElement('script')

      script.id = 'google-maps-branch-script'
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GOOGLE_MAPS_API_KEY)}&callback=${callbackName}`
      script.async = true
      script.onerror = () => reject(new Error('No se pudo cargar Google Maps'))
      document.head.appendChild(script)
    })

    googleMapsPromise.catch(() => {
      googleMapsPromise = null
    })
  }

  return googleMapsPromise
}

function geocodeWithGoogle(address: string): Promise<StreetResult[]> {
  return new Promise(resolve => {
    if (!window.google?.maps?.Geocoder) {
      resolve([])

      return
    }

    const geocoder = new window.google.maps.Geocoder()

    geocoder.geocode(
      { address, componentRestrictions: { country: 'DO' } },
      (results: any, status: string) => {
        if (status !== 'OK' || !results?.length) {
          resolve([])

          return
        }

        resolve(
          results.slice(0, 5).map((item: any) => ({
            id: String(item.place_id),
            label: item.formatted_address,
            lat: item.geometry.location.lat(),
            lng: item.geometry.location.lng()
          }))
        )
      }
    )
  })
}

async function geocodeWithNominatim(text: string) {
  const search = async (country?: string) => {
    const countryParam = country ? `&countrycodes=${country}` : ''
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5${countryParam}&q=${encodeURIComponent(text)}`,
      { headers: { 'Accept-Language': 'es' } }
    )

    if (!response.ok) throw new Error('No se pudo buscar la calle')

    const data = await response.json()

    return (Array.isArray(data) ? data : []).map((item: any) => ({
      id: String(item.place_id),
      label: item.display_name as string,
      lat: Number(item.lat),
      lng: Number(item.lon)
    }))
  }

  const localResults = await search('do')

  if (localResults.length) return localResults

  return search()
}

async function geocodeStreet(text: string, engine: Engine) {
  if (engine === 'google') {
    const googleResults = await geocodeWithGoogle(text)

    if (googleResults.length) return googleResults
  }

  return geocodeWithNominatim(text)
}

export function loadLeaflet() {
  if (typeof window === 'undefined') return Promise.resolve(null)
  if (window.L) return Promise.resolve(window.L)

  if (!leafletPromise) {
    leafletPromise = new Promise((resolve, reject) => {
      if (!document.getElementById('leaflet-branch-css')) {
        const link = document.createElement('link')

        link.id = 'leaflet-branch-css'
        link.rel = 'stylesheet'
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
        document.head.appendChild(link)
      }

      const ready = () => resolve(window.L)
      const existing = document.getElementById('leaflet-branch-js') as HTMLScriptElement | null

      if (existing) {
        if (window.L) ready()
        else existing.addEventListener('load', ready)

        return
      }

      const script = document.createElement('script')

      script.id = 'leaflet-branch-js'
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      script.async = true
      script.onload = ready
      script.onerror = () => reject(new Error('No se pudo cargar el mapa'))
      document.body.appendChild(script)
    })

    leafletPromise.catch(() => {
      leafletPromise = null
    })
  }

  return leafletPromise
}

const BranchLocationMap = ({ open, lat, lng, onChange }: Props) => {
  const googleRef = useRef<HTMLDivElement>(null)
  const leafletRef = useRef<HTMLDivElement>(null)
  const onChangeRef = useRef(onChange)
  const latRef = useRef(lat)
  const lngRef = useRef(lng)
  const googleMapRef = useRef<any>(null)
  const googleMarkerRef = useRef<any>(null)
  const leafletMapRef = useRef<any>(null)
  const leafletMarkerRef = useRef<any>(null)
  const internalUpdate = useRef(false)
  const [engine, setEngine] = useState<Engine>('loading')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<StreetResult[]>([])
  const [searching, setSearching] = useState(false)
  const [searchMessage, setSearchMessage] = useState('')

  onChangeRef.current = onChange
  latRef.current = lat
  lngRef.current = lng

  const emit = (nextLat: number, nextLng: number) => {
    internalUpdate.current = true
    onChangeRef.current(Number(nextLat.toFixed(7)), Number(nextLng.toFixed(7)))
  }

  const moveTo = (nextLat: number, nextLng: number) => {
    if (engine === 'google' && googleMapRef.current && window.google?.maps) {
      const position = { lat: nextLat, lng: nextLng }

      if (!googleMarkerRef.current) {
        googleMarkerRef.current = new window.google.maps.Marker({
          position,
          map: googleMapRef.current,
          draggable: true
        })
        googleMarkerRef.current.addListener('dragend', () => {
          const pos = googleMarkerRef.current.getPosition()

          if (!pos) return
          emit(pos.lat(), pos.lng())
        })
      } else {
        googleMarkerRef.current.setPosition(position)
      }

      googleMapRef.current.panTo(position)
      googleMapRef.current.setZoom(17)
    }

    if ((engine === 'leaflet' || !googleMapRef.current) && leafletMapRef.current && window.L) {
      if (!leafletMarkerRef.current) {
        const icon = window.L.icon({
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41]
        })

        leafletMarkerRef.current = window.L.marker([nextLat, nextLng], { icon, draggable: true }).addTo(
          leafletMapRef.current
        )
        leafletMarkerRef.current.on('dragend', () => {
          const pos = leafletMarkerRef.current.getLatLng()

          emit(pos.lat, pos.lng)
        })
      } else {
        leafletMarkerRef.current.setLatLng([nextLat, nextLng])
      }

      leafletMapRef.current.setView([nextLat, nextLng], 17)
    }

    emit(nextLat, nextLng)
  }

  const searchStreet = async () => {
    const text = query.trim()

    if (text.length < 3) {
      setResults([])
      setSearchMessage('Escribe al menos 3 caracteres de la calle.')

      return
    }

    setSearching(true)
    setSearchMessage('')

    try {
      const found = await geocodeStreet(text, engine)

      setResults(found)

      if (!found.length) {
        setSearchMessage('No se encontró esa calle.')

        return
      }

      if (found.length === 1) {
        moveTo(found[0].lat, found[0].lng)
        setSearchMessage(found[0].label)
      }
    } catch {
      setResults([])
      setSearchMessage('No se pudo buscar la calle.')
    } finally {
      setSearching(false)
    }
  }

  useEffect(() => {
    if (!open) return

    let cancelled = false
    let authTimer: number | undefined

    const initialLat = parseCoord(latRef.current)
    const initialLng = parseCoord(lngRef.current)
    const center = {
      lat: initialLat ?? DEFAULT_CENTER.lat,
      lng: initialLng ?? DEFAULT_CENTER.lng
    }
    const hasPoint = initialLat !== null && initialLng !== null

    const placeGoogleMarker = (position: { lat: number; lng: number }, shouldEmit: boolean) => {
      const map = googleMapRef.current

      if (!map || !window.google?.maps) return

      if (!googleMarkerRef.current) {
        googleMarkerRef.current = new window.google.maps.Marker({
          position,
          map,
          draggable: true
        })
        googleMarkerRef.current.addListener('dragend', () => {
          const pos = googleMarkerRef.current.getPosition()

          if (!pos) return
          emit(pos.lat(), pos.lng())
        })
      } else {
        googleMarkerRef.current.setPosition(position)
        googleMarkerRef.current.setMap(map)
      }

      map.panTo(position)
      if (shouldEmit) emit(position.lat, position.lng)
    }

    const initGoogle = () => {
      if (cancelled || !googleRef.current || !window.google?.maps || googleMapRef.current) return

      const map = new window.google.maps.Map(googleRef.current, {
        center,
        zoom: hasPoint ? 16 : 12,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false
      })

      googleMapRef.current = map
      map.addListener('click', (event: any) => {
        if (!event.latLng) return
        placeGoogleMarker({ lat: event.latLng.lat(), lng: event.latLng.lng() }, true)
      })

      if (hasPoint) placeGoogleMarker(center, false)

      window.setTimeout(() => {
        if (!cancelled) window.google.maps.event.trigger(map, 'resize')
      }, 300)
    }

    window.gm_authFailure = () => {
      if (!cancelled) setEngine('leaflet')
    }

    loadGoogleMaps()
      .then(() => {
        if (cancelled) return
        setEngine('google')
        window.setTimeout(initGoogle, 250)
        authTimer = window.setTimeout(() => {
          if (!cancelled && googleRef.current?.querySelector('.gm-err-container, .gm-err-message')) {
            setEngine('leaflet')
          }
        }, 1600)
      })
      .catch(() => {
        if (!cancelled) setEngine('leaflet')
      })

    return () => {
      cancelled = true
      if (authTimer) window.clearTimeout(authTimer)
      googleMapRef.current = null
      googleMarkerRef.current = null
      if (googleRef.current) googleRef.current.innerHTML = ''
    }
  }, [open])

  useEffect(() => {
    if (!open || engine !== 'leaflet') return

    let cancelled = false
    const initialLat = parseCoord(latRef.current)
    const initialLng = parseCoord(lngRef.current)
    const center = {
      lat: initialLat ?? DEFAULT_CENTER.lat,
      lng: initialLng ?? DEFAULT_CENTER.lng
    }
    const hasPoint = initialLat !== null && initialLng !== null

    loadLeaflet()
      .then(L => {
        if (cancelled || !L || !leafletRef.current || leafletMapRef.current) return

        const map = L.map(leafletRef.current).setView([center.lat, center.lng], hasPoint ? 16 : 12)

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap'
        }).addTo(map)

        const icon = L.icon({
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41]
        })

        const placeMarker = (nextLat: number, nextLng: number, shouldEmit: boolean) => {
          if (!leafletMarkerRef.current) {
            leafletMarkerRef.current = L.marker([nextLat, nextLng], { icon, draggable: true }).addTo(map)
            leafletMarkerRef.current.on('dragend', () => {
              const pos = leafletMarkerRef.current.getLatLng()

              emit(pos.lat, pos.lng)
            })
          } else {
            leafletMarkerRef.current.setLatLng([nextLat, nextLng])
          }

          map.panTo([nextLat, nextLng])
          if (shouldEmit) emit(nextLat, nextLng)
        }

        map.on('click', (event: any) => {
          placeMarker(event.latlng.lat, event.latlng.lng, true)
        })

        if (hasPoint) placeMarker(center.lat, center.lng, false)

        leafletMapRef.current = map
        window.setTimeout(() => map.invalidateSize(), 250)
      })
      .catch(() => {
        if (!cancelled) setEngine('loading')
      })

    return () => {
      cancelled = true
      leafletMapRef.current?.remove()
      leafletMapRef.current = null
      leafletMarkerRef.current = null
    }
  }, [open, engine])

  useEffect(() => {
    if (!open) return

    if (internalUpdate.current) {
      internalUpdate.current = false

      return
    }

    const nextLat = parseCoord(lat)
    const nextLng = parseCoord(lng)

    if (nextLat === null || nextLng === null) return

    if (engine === 'google' && googleMapRef.current && window.google?.maps) {
      const position = { lat: nextLat, lng: nextLng }

      if (!googleMarkerRef.current) {
        googleMarkerRef.current = new window.google.maps.Marker({
          position,
          map: googleMapRef.current,
          draggable: true
        })
        googleMarkerRef.current.addListener('dragend', () => {
          const pos = googleMarkerRef.current.getPosition()

          if (!pos) return
          emit(pos.lat(), pos.lng())
        })
      } else {
        googleMarkerRef.current.setPosition(position)
      }

      googleMapRef.current.panTo(position)
    }

    if (engine === 'leaflet' && leafletMapRef.current && window.L) {
      if (!leafletMarkerRef.current) {
        const icon = window.L.icon({
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41]
        })

        leafletMarkerRef.current = window.L.marker([nextLat, nextLng], { icon, draggable: true }).addTo(
          leafletMapRef.current
        )
        leafletMarkerRef.current.on('dragend', () => {
          const pos = leafletMarkerRef.current.getLatLng()

          emit(pos.lat, pos.lng)
        })
      } else {
        leafletMarkerRef.current.setLatLng([nextLat, nextLng])
      }

      leafletMapRef.current.panTo([nextLat, nextLng])
    }
  }, [lat, lng, open, engine])

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <input
          value={query}
          placeholder='Buscar calle'
          onChange={event => setQuery(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              searchStreet()
            }
          }}
          style={{
            flex: 1,
            height: 40,
            borderRadius: 8,
            border: '1px solid rgba(58, 53, 65, 0.22)',
            padding: '0 12px'
          }}
        />
        <button
          type='button'
          onClick={searchStreet}
          disabled={searching}
          style={{
            height: 40,
            border: 0,
            borderRadius: 8,
            padding: '0 16px',
            background: '#7367F0',
            color: '#fff',
            cursor: searching ? 'wait' : 'pointer'
          }}
        >
          {searching ? 'Buscando' : 'Buscar'}
        </button>
      </div>
      {searchMessage ? (
        <div style={{ marginBottom: 8, fontSize: 13, color: 'rgba(58, 53, 65, 0.7)' }}>{searchMessage}</div>
      ) : null}
      {results.length > 1 ? (
        <div
          style={{
            marginBottom: 8,
            border: '1px solid rgba(58, 53, 65, 0.12)',
            borderRadius: 8,
            overflow: 'hidden'
          }}
        >
          {results.map(result => (
            <button
              key={result.id}
              type='button'
              onClick={() => {
                moveTo(result.lat, result.lng)
                setSearchMessage(result.label)
                setResults([])
              }}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '8px 12px',
                border: 0,
                borderBottom: '1px solid rgba(58, 53, 65, 0.08)',
                background: '#fff',
                cursor: 'pointer'
              }}
            >
              {result.label}
            </button>
          ))}
        </div>
      ) : null}
      <div
        ref={googleRef}
        style={{
          display: engine === 'leaflet' ? 'none' : 'block',
          width: '100%',
          height: 340,
          borderRadius: 8,
          overflow: 'hidden',
          border: '1px solid rgba(58, 53, 65, 0.12)'
        }}
      />
      <div
        ref={leafletRef}
        style={{
          display: engine === 'leaflet' ? 'block' : 'none',
          width: '100%',
          height: 340,
          borderRadius: 8,
          overflow: 'hidden',
          border: '1px solid rgba(58, 53, 65, 0.12)'
        }}
      />
    </div>
  )
}

export default BranchLocationMap
