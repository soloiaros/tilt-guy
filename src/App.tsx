import { Layout, Fit, Alignment, useRive } from '@rive-app/react-webgl2'
import './App.css'

function App() {
  const { RiveComponent } = useRive({
    src: 'https://cdn.rive.app/animations/vehicles.riv',
    stateMachines: 'bumpy',
    autoplay: true,
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.Center,
    }),
  })

  return (
    <main className="app">
      <div className="rive-stage">
        <RiveComponent />
      </div>
      <p className="hint">
        Drag the jeep to bounce it. Replace the <code>src</code> in{' '}
        <code>src/App.tsx</code> with a local file from <code>public/</code>.
      </p>
    </main>
  )
}

export default App
