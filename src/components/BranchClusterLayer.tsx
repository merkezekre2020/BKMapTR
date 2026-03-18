import { useEffect, useMemo, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.markercluster';
import type { Branch } from '../types/branch';

type ClusterLayerProps = {
  branches: Branch[];
  selectedBranchId: string | null;
  onBranchClick?: (branch: Branch) => void;
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

const leafletWithClusters = L as typeof L & {
  markerClusterGroup: (options?: Record<string, unknown>) => L.LayerGroup;
};

function createPopupHtml(branch: Branch) {
  const phone = branch.phone
    ? `<div class="popup-meta"><span>Telefon</span><a href="tel:${escapeHtml(branch.phone)}">${escapeHtml(branch.phone)}</a></div>`
    : '';
  const hours = branch.hours
    ? `<div class="popup-meta"><span>Çalışma Saatleri</span><strong>${escapeHtml(branch.hours)}</strong></div>`
    : '';

  return `
    <div class="branch-popup">
      <div class="branch-popup__city">${escapeHtml(branch.city)} / ${escapeHtml(branch.district)}</div>
      <h3 class="branch-popup__title">${escapeHtml(branch.name)}</h3>
      <p class="branch-popup__address">${escapeHtml(branch.address)}</p>
      ${phone}
      ${hours}
    </div>
  `;
}

export function BranchClusterLayer({
  branches,
  selectedBranchId,
  onBranchClick,
}: ClusterLayerProps) {
  const map = useMap();
  const clusterGroupRef = useRef<L.LayerGroup | null>(null);
  const markerMapRef = useRef<Map<string, L.Marker>>(new Map());

  const branchIcon = useMemo(
    () =>
      L.divIcon({
        className: 'branch-marker',
        html: '<span>BK</span>',
        iconSize: [38, 38],
        iconAnchor: [19, 38],
        popupAnchor: [0, -34],
      }),
    []
  );

  useEffect(() => {
    const clusterGroup = leafletWithClusters.markerClusterGroup({
      chunkedLoading: true,
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      maxClusterRadius: 58,
      iconCreateFunction: (cluster: { getChildCount: () => number }) =>
        L.divIcon({
          className: 'cluster-marker',
          html: `<span>${cluster.getChildCount()}</span>`,
          iconSize: [46, 46],
        }),
    });

    const markers = new Map<string, L.Marker>();

    branches.forEach((branch) => {
      const marker = L.marker([branch.latitude, branch.longitude], {
        icon: branchIcon,
        title: branch.name,
      });

      marker.bindPopup(createPopupHtml(branch), {
        className: 'branch-popup-container',
        maxWidth: 280,
      });

      marker.on('click', () => {
        onBranchClick?.(branch);
      });

      markers.set(branch.id, marker);
      clusterGroup.addLayer(marker);
    });

    markerMapRef.current = markers;
    clusterGroupRef.current = clusterGroup;
    map.addLayer(clusterGroup);

    return () => {
      map.removeLayer(clusterGroup);
      clusterGroup.clearLayers();
      markerMapRef.current.clear();
      clusterGroupRef.current = null;
    };
  }, [branches, branchIcon, map, onBranchClick]);

  useEffect(() => {
    if (!selectedBranchId) {
      return;
    }

    const marker = markerMapRef.current.get(selectedBranchId);
    const clusterGroup = clusterGroupRef.current as
      | (L.LayerGroup & { zoomToShowLayer?: (layer: L.Layer, callback: () => void) => void })
      | null;

    if (!marker || !clusterGroup) {
      return;
    }

    clusterGroup.zoomToShowLayer?.(marker, () => {
      marker.openPopup();
    });
  }, [selectedBranchId]);

  return null;
}
