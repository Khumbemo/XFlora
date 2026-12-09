// The XFlora logo drawn inline so its tile takes the colour of the current
// season theme (set by --logo-tile / --lime on .app). public/icon.svg stays the
// fixed light-pink app icon.
const COLORS = ['#ffb72b', '#c3d82e', '#4cc46a', '#22b8cf', '#3f8cff', '#a35cff', '#ff6f9f', '#ff4b4b'];
const PETAL = 'M0 -6 C -42 -6 -66 -40 -66 -96 L -66 -150 A 66 66 0 0 1 66 -150 L 66 -96 C 66 -40 42 -6 0 -6Z';

export default function Logo({ size = 30 }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 512 512" aria-hidden="true">
      <rect className="logo-tile" width="512" height="512" rx="112" />
      <g transform="translate(256 256)" style={{ isolation: 'isolate' }}>
        <g style={{ mixBlendMode: 'multiply' }}>
          {COLORS.map((c, i) => (
            <path key={c} d={PETAL} fill={c} fillOpacity=".85" transform={`rotate(${i * 45})`} />
          ))}
        </g>
        <circle className="logo-tile" r="14" />
      </g>
    </svg>
  );
}
