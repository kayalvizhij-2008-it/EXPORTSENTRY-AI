import { MatrixRain } from './MatrixRain'

/*
  ScreenFx — the fixed backdrop stack shared by every page:
  faint grid + scanlines + vignette (the "dark console" half), with the
  matrix-rain canvas behind them. All of it is pointer-events-none and
  sits at z-0, so content just needs `relative z-10`.
*/
export function ScreenFx({ rain = true, intensity = 1 }: { rain?: boolean; intensity?: number }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {rain && <MatrixRain />}
      <div className="grid-lines absolute inset-0 opacity-70" style={{ opacity: 0.7 * intensity }} />
      <div className="scanlines absolute inset-0 opacity-70" style={{ opacity: 0.7 * intensity }} />
      <div className="vignette absolute inset-0" style={{ opacity: intensity }} />
      {/* rainbow half-glow, bottom right — the console meets the spectrum */}
      <div
        className="absolute -right-40 -bottom-52 h-[70vh] w-[70vw] rounded-full opacity-[0.14] blur-[90px]"
        style={{
          backgroundImage:
            'conic-gradient(from 180deg, #ff4d8d, #ffb020, #c6ff3d, #2bf5d0, #5b8cff, #a56bff, #ff4d8d)',
        }}
      />
    </div>
  )
}

export default ScreenFx
