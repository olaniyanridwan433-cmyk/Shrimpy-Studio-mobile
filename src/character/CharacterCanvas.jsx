import React, { forwardRef, useMemo } from 'react';
import { Image, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { VIEWBOX } from './manifest';
import { resolveLayers } from './config';

function Shape({ s }) {
  const common = { fill: s.fill, stroke: s.stroke, strokeWidth: s.sw, opacity: s.opacity, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (s.t) {
    case 'rect': return <Rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} {...common} />;
    case 'ellipse': return <Ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} {...common} />;
    case 'circle': return <Circle cx={s.cx} cy={s.cy} r={s.r} {...common} />;
    case 'path': return <Path d={s.d} {...common} />;
    default: return null;
  }
}

// One layer changes rarely, so memoising per layer key means picking a new hat redraws only that group.
const Layer = React.memo(function Layer({ layer }) {
  return (
    <G>
      {layer.shapes.map((s, i) => <Shape key={i} s={s} />)}
    </G>
  );
}, (a, b) => a.layer.key === b.layer.key);

// `captureRef` is the ref of the outer View (collapsable=false) so view-shot can export it as a PNG.
const CharacterCanvas = forwardRef(function CharacterCanvas({ config, width = 240, style }, ref) {
  const height = Math.round((width * VIEWBOX.height) / VIEWBOX.width);
  const layers = useMemo(() => resolveLayers(config), [config]);
  return (
    <View ref={ref} collapsable={false} style={[{ width, height, overflow: 'hidden', backgroundColor: 'transparent' }, style]}>
      <Svg width={width} height={height} viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}>
        {layers.map((l) => (l.image ? null : <Layer key={l.category} layer={l} />))}
      </Svg>
      {/* Optional PNG parts (a manifest entry with `image`) are drawn above the vector layers they follow. */}
      {layers.filter((l) => l.image).map((l) => (
        <Image key={l.key} source={l.image} style={{ position: 'absolute', left: 0, top: 0, width, height }} resizeMode="contain" />
      ))}
    </View>
  );
});

export default React.memo(CharacterCanvas);
