const tones = ['#5C3A26', '#8A5A38', '#34241A'];

// The keyframes live here, so this file works on its own: no changes to
// index.css or tailwind.config.js are needed.
const keyframes = `
  @keyframes beanFall {
    from { transform: translateY(-100%); }
    to   { transform: translateY(10%); }
  }
  @keyframes beanTumble {
    0%   { transform: translateX(-14px) rotate(0deg); }
    50%  { transform: translateX(14px) rotate(180deg); }
    100% { transform: translateX(-14px) rotate(360deg); }
  }
`;

// Fixed, hand-spread values (no Math.random) so the layout is identical
// on every render and the beans never jump around.
function makeBeans(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: (i * 53 + 7) % 96,                 // horizontal position, in %
    size: 16 + ((i * 7) % 5) * 5,            // 16px to 36px wide
    fall: 11 + ((i * 5) % 7) * 1.6,          // seconds to fall top to bottom
    delay: -((i * 3.7) % 16),                // negative: already mid-fall on load
    tumble: 5 + (i % 4) * 1.5,               // seconds per sway + spin loop
    color: tones[i % 3],
    opacity: 0.22 + ((i * 11) % 5) * 0.08,   // 0.22 to 0.54, keeps text readable
    blurred: i % 5 === 0,                    // a few soft "far away" beans
  }));
}

// Two ways to use it:
//   <FallingBeans />              fills the nearest `relative overflow-hidden` section
//   <FallingBeans fixed />        covers the whole screen and follows you down the page
// `intensity` scales how visible the beans are (1 = normal, 0.6 = fainter).
export default function FallingBeans({ count = 18, fixed = false, intensity = 1 }) {
  const beans = makeBeans(count);

  const layerClass = fixed
    ? 'pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden'
    : 'pointer-events-none absolute inset-0 z-0 overflow-hidden motion-reduce:hidden';

  return (
    <div aria-hidden="true" className={layerClass}>
      <style>{keyframes}</style>
      {beans.map((bean) => (
        // Outer box is as tall as the layer, so a percentage translate
        // moves the bean exactly one screen-height, whatever that is.
        <div
          key={bean.id}
          style={{
            left: `${bean.left}%`,
            width: bean.size,
            animation: `beanFall ${bean.fall}s linear ${bean.delay}s infinite`,
          }}
          className="absolute top-0 h-full will-change-transform"
        >
          <div
            style={{
              animation: `beanTumble ${bean.tumble}s ease-in-out infinite`,
              opacity: bean.opacity * intensity,
            }}
            className={`
              absolute bottom-0 left-0 w-full
              ${bean.blurred ? 'blur-[1.5px]' : ''}
            `}
          >
            <svg viewBox="0 0 34 46" fill="none" className="w-full">
              <path
                d="M17 1C7 1 1 13 1 24s7 21 16 21 16-11 16-21S27 1 17 1z"
                fill={bean.color}
              />
              <path
                d="M17 3c-1 8-1 15 0 21s1 13 0 20"
                stroke="#F6F1E3"
                strokeOpacity="0.55"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}