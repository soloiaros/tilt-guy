import {
  Layout,
  Fit,
  Alignment,
  useRive,
  useStateMachineInput,
} from '@rive-app/react-webgl2'
import { useGyroTilt } from './useGyroTilt'

function App() {
  // rive
  const { rive, setCanvasRef, setContainerRef } = useRive({
    src: '/tilting_guy.riv',
    stateMachines: 'State Machine 1',
    autoplay: true,
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.BottomCenter,
    }),
  })

  // tilt
  const tiltX = useStateMachineInput(
    rive,
    'State Machine 1',
    'tiltX',
    0,
  )
  const { needsTap, enableTilt } = useGyroTilt(tiltX)

  return (
    <main className="app">
      {/* headline */}
      <h1 className="headline">
        Oi Oi,
        <br />
        HELLO
        <br />
        THERE <span className="muted">MY</span>
        <br />
        <span className="muted">FRIEND</span>
      </h1>

      {/* stage */}
      <div className="rive-stage">
        <div className="rive-frame" ref={setContainerRef}>
          <canvas ref={setCanvasRef} />
        </div>
      </div>

      {/* prompt */}
      {needsTap && (
        <button
          className="tilt-enable"
          type="button"
          onClick={enableTilt}
        >
          Tap to enable tilt
        </button>
      )}
    </main>
  )
}

export default App
