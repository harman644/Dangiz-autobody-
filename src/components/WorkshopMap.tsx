import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { MapPin } from 'lucide-react';

interface WorkshopMapProps {
  lat: number;
  lng: number;
  address: string;
}

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

function WorkshopMarker({ lat, lng, address }: WorkshopMapProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(true);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat, lng }}
        title="DANGIZ AUTOBODY PVT LTD"
        onClick={() => setOpen(true)}
      >
        <Pin background="#D71920" borderColor="#FFFFFF" glyphColor="#FFFFFF" />
      </AdvancedMarker>
      {open && marker && (
        <InfoWindow anchor={marker} onCloseClick={() => setOpen(false)} maxWidth={260}>
          <div className="text-[#071D3B] p-1">
            <p className="font-semibold text-sm">DANGIZ AUTOBODY PVT LTD</p>
            <p className="text-xs text-slate-600 mt-1">
              {address || 'Workshop coordinates configured via Admin CRM'}
            </p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function WorkshopMap({ lat, lng, address }: WorkshopMapProps) {
  const validLat = Number.isFinite(lat) ? lat : 28.6139;
  const validLng = Number.isFinite(lng) ? lng : 77.209;

  if (!MAPS_API_KEY) {
    return (
      <div className="w-full h-[380px] bg-[#06152B] border border-[#123B72] flex flex-col items-center justify-center p-8 text-center">
        <MapPin className="w-8 h-8 text-[#D71920] mb-3" />
        <p className="font-garamond text-2xl text-white mb-2">Workshop Location Map</p>
        <p className="text-sm text-[#C8D0DA] max-w-md">
          {address || 'Configure workshop address and map coordinates in the Admin CRM.'}
        </p>
        <p className="text-xs text-[#C8D0DA]/70 mt-3 tabular-nums font-mono-data">
          {validLat.toFixed(4)}, {validLng.toFixed(4)}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-[380px] border border-[#123B72] overflow-hidden bg-[#06152B]">
      <APIProvider apiKey={MAPS_API_KEY} libraries={['marker']} language="en">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={{ lat: validLat, lng: validLng }}
          center={{ lat: validLat, lng: validLng }}
          defaultZoom={14}
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <WorkshopMarker lat={validLat} lng={validLng} address={address} />
        </GoogleMap>
      </APIProvider>
    </div>
  );
}
