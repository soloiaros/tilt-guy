import { Layout, Fit, Alignment, useRive } from '@rive-app/react-webgl2'

function App() {
  const { setCanvasRef, setContainerRef } = useRive({
    src: '/tilting_guy.riv',
    stateMachines: 'State Machine 1',
    autoplay: true,
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.BottomCenter,
    }),
  })

  return (
    <main className="app">
      <h1 className="headline">
        Oi Oi,
        <br />
        HELLO
        <br />
        THERE <span className="muted">MY</span>
        <br />
        <span className="muted">FRIEND</span>
      </h1>
      <div className="rive-stage">
        <div className="rive-frame" ref={setContainerRef}>
          <canvas ref={setCanvasRef} />
        </div>
      </div>
    </main>
  )
}

export default App
