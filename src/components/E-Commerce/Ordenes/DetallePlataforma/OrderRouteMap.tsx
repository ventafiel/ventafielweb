'use client'

import { useEffect, useRef, useState } from 'react'

import Typography from '@mui/material/Typography'

import { loadGoogleMaps, loadLeaflet } from '@/components/MyCompanyComponets/Sucursales/BranchLocationMap'

export type LatLng = { lat: number; lng: number }

type Props = {
  pickup: LatLng | null
  dropoff: LatLng | null
}

type Engine = 'google' | 'leaflet'

const PICKUP_COLOR = '#EA5455'
const DROPOFF_COLOR = '#2F2B3D'
const ROUTE_COLOR = '#2563EB'

// Si Google rechazó la key una vez, no se vuelve a intentar en esta sesión.
let googleFailed = false

// Mapa con el punto de retiro (sucursal) y el de entrega (cliente) unidos por una línea.
// Intenta primero con Google Maps; si falla (key inválida, sin facturación, dominio no autorizado)
// cambia a Leaflet + OpenStreetMap, igual que BranchLocationMap.
const OrderRouteMap = ({ pickup, dropoff }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [engine, setEngine] = useState<Engine>(googleFailed ? 'leaflet' : 'google')
  const [error, setError] = useState(false)

  const hasPoints = Boolean(pickup || dropoff)

  // Google Maps
  useEffect(() => {
    if (engine !== 'google' || !hasPoints) return

    let cancelled = false
    let errorCheck: ReturnType<typeof setTimeout> | undefined

    const fallbackToLeaflet = () => {
      googleFailed = true
      if (!cancelled) setEngine('leaflet')
    }

    // Google llama a esta función global cuando rechaza la API key.
    const previousAuthFailure = window.gm_authFailure

    window.gm_authFailure = () => {
      previousAuthFailure?.()
      fallbackToLeaflet()
    }

    loadGoogleMaps()
      .then(() => {
        const maps = window.google?.maps

        if (cancelled || !containerRef.current) return
        if (!maps?.Map) return fallbackToLeaflet()

        const map = new maps.Map(containerRef.current, {
          center: pickup ?? dropoff,
          zoom: 14,
          disableDefaultUI: true,
          zoomControl: true
        })

        const bounds = new maps.LatLngBounds()

        const addMarker = (position: LatLng, color: string, title: string) => {
          new maps.Marker({
            position,
            map,
            title,
            icon: {
              path: maps.SymbolPath.CIRCLE,
              scale: 9,
              fillColor: color,
              fillOpacity: 1,
              strokeColor: '#FFFFFF',
              strokeWeight: 3
            }
          })
          bounds.extend(position)
        }

        if (pickup) addMarker(pickup, PICKUP_COLOR, 'Retiro')
        if (dropoff) addMarker(dropoff, DROPOFF_COLOR, 'Entrega')

        if (pickup && dropoff) {
          new maps.Polyline({
            path: [pickup, dropoff],
            map,
            strokeOpacity: 0,
            icons: [
              {
                icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, strokeColor: ROUTE_COLOR, scale: 3 },
                offset: '0',
                repeat: '14px'
              }
            ]
          })
          map.fitBounds(bounds, 48)
        }

        // Si la key falla después de cargar, Google pinta su aviso de error dentro del mapa.
        errorCheck = setTimeout(() => {
          if (containerRef.current?.querySelector('.gm-err-container')) fallbackToLeaflet()
        }, 2000)
      })
      .catch(fallbackToLeaflet)

    return () => {
      cancelled = true
      if (errorCheck) clearTimeout(errorCheck)
      window.gm_authFailure = previousAuthFailure
    }
  }, [engine, hasPoints, pickup?.lat, pickup?.lng, dropoff?.lat, dropoff?.lng]) // eslint-disable-line react-hooks/exhaustive-deps

  // Leaflet + OpenStreetMap (respaldo, no necesita API key)
  useEffect(() => {
    if (engine !== 'leaflet' || !hasPoints) return

    let cancelled = false
    let map: any = null

    loadLeaflet()
      .then(L => {
        if (cancelled || !containerRef.current || !L) return

        map = L.map(containerRef.current, { zoomControl: true })

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap'
        }).addTo(map)

        const addMarker = (position: LatLng, color: string, title: string) =>
          L.circleMarker([position.lat, position.lng], {
            radius: 9,
            color: '#FFFFFF',
            weight: 3,
            fillColor: color,
            fillOpacity: 1
          })
            .bindTooltip(title)
            .addTo(map)

        if (pickup) addMarker(pickup, PICKUP_COLOR, 'Retiro')
        if (dropoff) addMarker(dropoff, DROPOFF_COLOR, 'Entrega')

        if (pickup && dropoff) {
          const route: [number, number][] = [
            [pickup.lat, pickup.lng],
            [dropoff.lat, dropoff.lng]
          ]

          L.polyline(route, { color: ROUTE_COLOR, weight: 4, dashArray: '8 10' }).addTo(map)
          map.fitBounds(route, { padding: [40, 40] })
        } else {
          const point = (pickup ?? dropoff) as LatLng

          map.setView([point.lat, point.lng], 15)
        }

        // El diálogo se anima al abrir: recalcula el tamaño cuando ya está visible.
        setTimeout(() => map?.invalidateSize(), 300)
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })

    return () => {
      cancelled = true
      map?.remove()
    }
  }, [engine, hasPoints, pickup?.lat, pickup?.lng, dropoff?.lat, dropoff?.lng]) // eslint-disable-line react-hooks/exhaustive-deps

  if (error || !hasPoints) {
    return (
      <div className='flex items-center justify-center rounded bg-actionHover' style={{ height: 260 }}>
        <Typography color='text.secondary'>
          {error ? 'No se pudo cargar el mapa' : 'La orden no tiene ubicaciones registradas'}
        </Typography>
      </div>
    )
  }

  // key={engine}: al cambiar a Leaflet se crea un contenedor nuevo, limpio de lo que dejó Google.
  return (
    <div key={engine} ref={containerRef} className='rounded overflow-hidden z-0' style={{ height: 260, width: '100%' }} />
  )
}

export default OrderRouteMap
