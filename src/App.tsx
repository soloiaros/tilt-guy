import { Layout, Fit, Alignment, useRive } from '@rive-app/react-webgl2'

function App() {
  const { RiveComponent } = useRive({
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
        Oi oi,
        <br />
        hello
        <br />
        there <span className="muted">my</span>
        <br />
        <span className="muted">friend</span>
      </h1>
      <div className="rive-stage">
        <RiveComponent />
      </div>
    </main>
  )
}

export default App
