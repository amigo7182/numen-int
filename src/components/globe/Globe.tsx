import { useEffect, useRef } from 'react';
import { GlobeEngine } from './globeEngine';
import { GLOBE_ARCS, GLOBE_CITIES } from './globeData';
import { LAND_BITS, LAND_POINT_COUNT } from './landBits';

interface GlobeProps {
  /** Index into SCAN_CITIES that is in focus. Controlled by the parent. */
  focusIndex: number;
  /** Called when the globe moves focus itself (auto-scan or a click on a capital's dot). */
  onFocusChange?: (index: number) => void;
  autoScan?: boolean;
  showCorridors?: boolean;
  className?: string;
  ariaLabel?: string;
  /** City names by id, for the hover label. Pass translated names for RU. */
  cityNames?: Record<string, string>;
}

export function Globe({
  focusIndex,
  onFocusChange,
  autoScan = true,
  showCorridors = true,
  className,
  ariaLabel = 'A dotted globe centred on Eurasia. It turns to each regional capital in turn. Drag to rotate it.',
  cityNames,
}: GlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GlobeEngine | null>(null);
  const onFocusRef = useRef(onFocusChange);
  onFocusRef.current = onFocusChange;
  const focusRef = useRef(focusIndex);
  focusRef.current = focusIndex;
  const namesRef = useRef(cityNames);
  namesRef.current = cityNames;

  // Create the engine once per mount. StrictMode's double mount is handled by destroy().
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const names = namesRef.current;
    const engine = new GlobeEngine(canvas, {
      cities: names ? GLOBE_CITIES.map((c) => ({ ...c, name: names[c.id] ?? c.name })) : GLOBE_CITIES,
      arcs: GLOBE_ARCS,
      landBits: LAND_BITS,
      landPointCount: LAND_POINT_COUNT,
      initialIndex: focusRef.current,
      autoScan,
      showCorridors,
      onFocus: (i) => onFocusRef.current?.(i),
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setOptions({ autoScan, showCorridors });
  }, [autoScan, showCorridors]);

  useEffect(() => {
    if (cityNames) engineRef.current?.setCityNames(cityNames);
  }, [cityNames]);

  // The parent changed focus (a capital button was pressed): turn the globe there.
  useEffect(() => {
    const engine = engineRef.current;
    if (engine && engine.index !== focusIndex) engine.goTo(focusIndex, { user: true });
  }, [focusIndex]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      role="img"
      aria-label={ariaLabel}
      style={{ display: 'block', width: '100%', height: '100%', cursor: 'grab', touchAction: 'pan-y' }}
    />
  );
}
