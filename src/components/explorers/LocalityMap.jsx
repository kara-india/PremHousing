import { useEffect, useMemo, useRef, useState } from 'react';
import * as mapboxgl from 'mapbox-gl/esm';
import 'mapbox-gl/dist/mapbox-gl.css';
import { AlertTriangle, Info, MapPin } from 'lucide-react';
import {
  classifyLocalityScope,
  formatLocalityDisplayName,
  getVerifiedLocalityPoints,
} from '../../lib/localities.js';
import { hasMapboxToken, isMapboxResourceError, mapboxAccessToken } from '../../lib/mapbox.js';
import './LocalityMap.css';

const MIRA_BHAYANDAR_CENTER = [72.82, 19.29];

function LocalityMap({ localities = [], selectedLocality = '', onSelectLocality }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const selectLocalityRef = useRef(onSelectLocality);
  const [mapState, setMapState] = useState('loading');
  const [mapRetryCount, setMapRetryCount] = useState(0);
  const localityDirectory = useMemo(
    () => localities.filter(({ scope }) => scope === 'neighbourhood').map(({ name }) => name).filter(Boolean),
    [localities],
  );
  const verifiedPoints = useMemo(
    () => getVerifiedLocalityPoints(localities, localityDirectory),
    [localities, localityDirectory],
  );

  useEffect(() => { selectLocalityRef.current = onSelectLocality; }, [onSelectLocality]);

  useEffect(() => {
    if (!hasMapboxToken || !containerRef.current || mapRef.current) return undefined;
    let mounted = true;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      accessToken: mapboxAccessToken,
      style: 'mapbox://styles/mapbox/light-v11',
      center: MIRA_BHAYANDAR_CENTER,
      zoom: 11.1,
      attributionControl: { compact: true },
      cooperativeGestures: true,
    });
    mapRef.current = map;
    setMapState('loading');
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(new mapboxgl.ScaleControl({ unit: 'metric', maxWidth: 90 }), 'bottom-left');
    map.once('load', () => { if (mounted) setMapState('ready'); });
    map.on('error', (event) => {
      if (mounted && isMapboxResourceError(event)) setMapState('error');
    });
    return () => {
      mounted = false;
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  // Map lifetime is tied to the component; locality changes update markers below.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMapboxToken, mapRetryCount]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || mapState !== 'ready') return undefined;
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];
    verifiedPoints.forEach(({ name, count, longitude, latitude, coordinateSource }) => {
      const markerElement = document.createElement('button');
      markerElement.type = 'button';
      markerElement.className = `locality-map-marker${selectedLocality === name ? ' is-selected' : ''}${count ? ' has-count' : ''}`;
      markerElement.textContent = count ? String(count) : '';
      markerElement.setAttribute('aria-label', `${name}, reviewed approximate locality point${count ? `, ${count} matching published ${count === 1 ? 'property' : 'properties'}` : ', no matching published properties'}`);
      markerElement.title = `${name} · reviewed locality point · source: ${coordinateSource}`;
      markerElement.addEventListener('click', () => selectLocalityRef.current?.(name));
      const marker = new mapboxgl.Marker({ element: markerElement, anchor: 'center' })
        .setLngLat([longitude, latitude])
        .addTo(map);
      markersRef.current.push(marker);
    });
    return undefined;
  }, [mapState, selectedLocality, verifiedPoints]);

  useEffect(() => {
    const map = mapRef.current;
    const selected = verifiedPoints.find((point) => point.name === selectedLocality);
    if (map && selected && mapState === 'ready') {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      map.easeTo({ center: [selected.longitude, selected.latitude], zoom: Math.max(map.getZoom(), 12), duration: reduceMotion ? 0 : 500 });
    }
  }, [mapState, selectedLocality, verifiedPoints]);

  const selectedScope = classifyLocalityScope(selectedLocality, localityDirectory);
  const selectedHasPoint = verifiedPoints.some((point) => point.name === selectedLocality);
  const selectedMessage = selectedLocality && !selectedHasPoint
    ? selectedScope === 'broad'
      ? `${formatLocalityDisplayName(selectedLocality)} results stay in the list; no single neighbourhood point is implied.`
      : selectedScope === 'market'
        ? `${formatLocalityDisplayName(selectedLocality)} is the broad market area; no single locality point is implied.`
        : selectedScope === 'unspecified'
          ? 'Unspecified-locality results stay in the list and are not plotted.'
          : selectedScope === 'unverified'
            ? `${formatLocalityDisplayName(selectedLocality)} has no verified locality record, so it is not plotted.`
            : `${formatLocalityDisplayName(selectedLocality)} has no reviewed coordinates yet; use the locality list.`
    : '';

  return <div className="locality-map-wrap">
    {!hasMapboxToken && <div className="locality-map-fallback" role="status">
      <MapPin size={22} aria-hidden="true" />
      <strong>Map unavailable</strong>
      <span>Add the Mapbox public token to the Vercel environment to render the map. Locality results remain available in the list.</span>
    </div>}
    {hasMapboxToken && <div ref={containerRef} className="locality-map-canvas" aria-label="Mira-Bhayandar map with reviewed locality points where available" role="region" />}
    {hasMapboxToken && mapState === 'loading' && <div className="locality-map-overlay" role="status"><span className="map-loading-dot" /> Loading the Mira-Bhayandar map…</div>}
    {hasMapboxToken && mapState === 'ready' && selectedMessage && <div className="locality-map-overlay map-info" role="status"><Info size={16} aria-hidden="true" /><span>{selectedMessage}</span></div>}
    {hasMapboxToken && mapState === 'ready' && !verifiedPoints.length && !selectedMessage && <div className="locality-map-overlay map-info" role="status"><Info size={16} aria-hidden="true" /><span>No reviewed locality coordinates are available yet. Use the locality list; no properties are placed at approximate or invented points.</span></div>}
    {hasMapboxToken && mapState === 'error' && <div className="locality-map-overlay map-error" role="status"><AlertTriangle size={16} /> Map tiles could not load. Use the locality list beside the map. <button type="button" onClick={() => { setMapState('loading'); setMapRetryCount((count) => count + 1); }}>Retry map</button></div>}
    {hasMapboxToken && verifiedPoints.length > 0 && <p className="locality-map-note">Mapbox · reviewed approximate locality points only; never individual property locations</p>}
  </div>;
}

export default LocalityMap;
