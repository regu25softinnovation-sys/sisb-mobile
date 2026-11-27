import React, { forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import AppText from './AppText';
import { useTheme } from '../theme/useTheme';

// The pad is always white with black ink (it is a legal signature, so it does
// not change with the dark theme).
const INK = '#111111';
const INK_WIDTH = 2.6;
const MIN_STEP = 1.5; // px between recorded points
const MIN_POINTS = 12; // fewer than this = an accidental tap, not a signature
const MIN_EXTENT = 40; // bounding box (w + h) must be at least this big

const r1 = (n) => Math.round(n * 10) / 10;

/** Smooth a list of points into an SVG path using quadratic curves. */
function toPath(points) {
  if (!points.length) return '';
  if (points.length === 1) {
    const p = points[0];
    return `M${r1(p.x)} ${r1(p.y)} L${r1(p.x + 0.1)} ${r1(p.y)}`;
  }
  let d = `M${r1(points[0].x)} ${r1(points[0].y)}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const mx = (points[i].x + points[i + 1].x) / 2;
    const my = (points[i].y + points[i + 1].y) / 2;
    d += ` Q${r1(points[i].x)} ${r1(points[i].y)} ${r1(mx)} ${r1(my)}`;
  }
  const last = points[points.length - 1];
  return `${d} L${r1(last.x)} ${r1(last.y)}`;
}

function isValidSignature(strokes) {
  let count = 0;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  strokes.forEach((s) =>
    s.points.forEach((p) => {
      count += 1;
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    })
  );
  return count >= MIN_POINTS && maxX - minX + (maxY - minY) >= MIN_EXTENT;
}

/**
 * Live signature pad (finger or stylus).
 *
 * Props: width, height, onBegin(), onEnd(), onChange(isValid)
 * Ref:   clear(), undo(), isValid(), toSvg()
 */
const SignaturePad = forwardRef(function SignaturePad(
  { width, height, onBegin, onEnd, onChange, style },
  ref
) {
  const { colors, metrics } = useTheme();

  const [strokes, setStrokes] = useState([]); // [{ points, d }]
  const [live, setLive] = useState([]); // points of the stroke being drawn

  const strokesRef = useRef([]);
  const liveRef = useRef([]);
  const cb = useRef({});
  cb.current = { onBegin, onEnd, onChange };
  const size = useRef({ width, height });
  size.current = { width, height };

  const commit = (next) => {
    strokesRef.current = next;
    setStrokes(next);
    cb.current.onChange?.(isValidSignature(next));
  };

  const finishStroke = () => {
    const points = liveRef.current;
    liveRef.current = [];
    setLive([]);
    if (points.length) commit([...strokesRef.current, { points, d: toPath(points) }]);
    cb.current.onEnd?.();
  };

  const pan = useMemo(() => {
    const clamp = (v, max) => Math.max(0, Math.min(v, max));
    const point = (e) => ({
      x: clamp(e.nativeEvent.locationX, size.current.width),
      y: clamp(e.nativeEvent.locationY, size.current.height),
    });

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false, // keep the touch even inside a ScrollView
      onPanResponderGrant: (e) => {
        cb.current.onBegin?.();
        liveRef.current = [point(e)];
        setLive(liveRef.current);
      },
      onPanResponderMove: (e) => {
        const p = point(e);
        const pts = liveRef.current;
        const last = pts[pts.length - 1];
        if (last && Math.hypot(p.x - last.x, p.y - last.y) < MIN_STEP) return;
        liveRef.current = [...pts, p];
        setLive(liveRef.current);
      },
      onPanResponderRelease: finishStroke,
      onPanResponderTerminate: finishStroke,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    clear() {
      liveRef.current = [];
      setLive([]);
      commit([]);
    },
    undo() {
      commit(strokesRef.current.slice(0, -1));
    },
    isValid: () => isValidSignature(strokesRef.current),
    /** SVG text of the signature, or null when nothing valid has been drawn. */
    toSvg() {
      if (!isValidSignature(strokesRef.current)) return null;
      const w = Math.round(size.current.width);
      const h = Math.round(size.current.height);
      const paths = strokesRef.current
        .map(
          (s) =>
            `<path d="${s.d}" fill="none" stroke="${INK}" stroke-width="${INK_WIDTH}" stroke-linecap="round" stroke-linejoin="round"/>`
        )
        .join('');
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${paths}</svg>`;
    },
  }));

  const empty = strokes.length === 0 && live.length === 0;

  return (
    <View
      {...pan.panHandlers}
      style={[
        styles.pad,
        { width, height, borderRadius: metrics.radius.lg, borderColor: colors.border },
        style,
      ]}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {/* signing baseline */}
        <View style={[styles.baseline, { bottom: height * 0.22 }]} />
        {empty ? (
          <AppText variant="bodyMedium" color="#9AA5A8" style={styles.hint}>
            Sign here
          </AppText>
        ) : null}
        <Svg width={width} height={height}>
          {strokes.map((s, i) => (
            <Path
              key={i}
              d={s.d}
              fill="none"
              stroke={INK}
              strokeWidth={INK_WIDTH}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {live.length ? (
            <Path
              d={toPath(live)}
              fill="none"
              stroke={INK}
              strokeWidth={INK_WIDTH}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}
        </Svg>
      </View>
    </View>
  );
});

export default SignaturePad;

const styles = StyleSheet.create({
  pad: { backgroundColor: '#FFFFFF', borderWidth: 1, overflow: 'hidden' },
  baseline: { position: 'absolute', left: 20, right: 20, height: 1, backgroundColor: '#D5DCDD' },
  hint: { position: 'absolute', alignSelf: 'center', top: '42%' },
});
