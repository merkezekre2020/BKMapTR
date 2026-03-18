import { MapContainer, TileLayer } from 'react-leaflet';
import type { Branch } from '../types/branch';
import { BranchClusterLayer } from './BranchClusterLayer';

type MapViewProps = {
  branches: Branch[];
  selectedBranchId: string | null;
  onBranchClick: (branch: Branch) => void;
};

const turkeyCenter: [number, number] = [39.05, 35.15];

export function MapView({ branches, selectedBranchId, onBranchClick }: MapViewProps) {
  return (
    <div className="map-shell">
      <MapContainer
        center={turkeyCenter}
        zoom={6}
        minZoom={5}
        maxZoom={18}
        className="map-canvas"
        scrollWheelZoom
        zoomControl
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıda bulunanlar'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <BranchClusterLayer
          branches={branches}
          selectedBranchId={selectedBranchId}
          onBranchClick={onBranchClick}
        />
      </MapContainer>
    </div>
  );
}
