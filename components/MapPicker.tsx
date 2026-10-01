'use client'

import { GoogleMap, Marker } from '@react-google-maps/api'
import { useCallback } from 'react'

const containerStyle = { width: '100%', height: '300px' }

interface MapPickerProps {
  position: { lat: number; lng: number }
  setPosition: (pos: { lat: number; lng: number }) => void
}

export default function MapPicker({ position, setPosition }: MapPickerProps) {
  // Geser pin saat peta diklik
  const onMapClick = useCallback((e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      setPosition({ lat: e.latLng.lat(), lng: e.latLng.lng() })
    }
  }, [setPosition])

  // Geser pin saat marker ditarik & dilepas
  const onMarkerDragEnd = useCallback((e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      setPosition({ lat: e.latLng.lat(), lng: e.latLng.lng() })
    }
  }, [setPosition])

  return (
    <div className="w-full rounded-lg overflow-hidden border-2 border-gray-200 shadow-sm relative">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={position}
        zoom={15}
        onClick={onMapClick}
        options={{
          disableDefaultUI: true, // Menyembunyikan tombol-tombol yang tidak perlu
          zoomControl: true,
          streetViewControl: false,
        }}
      >
        <Marker 
          position={position} 
          draggable={true} 
          onDragEnd={onMarkerDragEnd} 
          animation={google.maps.Animation.DROP}
        />
      </GoogleMap>
    </div>
  )
}