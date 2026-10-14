import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import type { StateMachineInput } from '@rive-app/webgl2'

const TILT_DEGREES = 35
const SMOOTHING = 0.2
const POINTER_QUERY = '(hover: hover) and (pointer: fine)'

type OrientationPermission = {
  requestPermission?: () => Promise<PermissionState>
}

// helpers
function clamp(
  value: number,
  min: number,
  max: number,
) {
  return Math.min(
    max,
    Math.max(min, value),
  )
}

function gammaToTiltX(gamma: number) {
  return clamp(
    (gamma / TILT_DEGREES) * 150,
    -100,
    100,
  )
}

function pointerToTiltX(clientX: number) {
  return clamp(
    100 - (clientX / window.innerWidth) * 200,
    -100,
    100,
  )
}

function hasFinePointer() {
  return window.matchMedia(POINTER_QUERY).matches
}

function needsOrientationPermission() {
  return (
    typeof DeviceOrientationEvent !== 'undefined' &&
    typeof (
      DeviceOrientationEvent as unknown as OrientationPermission
    ).requestPermission === 'function'
  )
}

export function useGyroTilt(tiltX: StateMachineInput | null) {
  // state
  const [pointerMode, setPointerMode] = useState(hasFinePointer)
  const [enabled, setEnabled] = useState(
    () => hasFinePointer() || !needsOrientationPermission(),
  )
  const tiltRef = useRef(tiltX)
  const targetRef = useRef(0)

  useEffect(() => {
    tiltRef.current = tiltX
  }, [tiltX])

  // media
  useEffect(() => {
    const media = window.matchMedia(POINTER_QUERY)
    const sync = () => setPointerMode(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  // tracking
  useEffect(() => {
    if (!tiltX) return
    if (!pointerMode && !enabled) return

    const onPointerMove = (event: PointerEvent) => {
      targetRef.current = pointerToTiltX(event.clientX)
    }

    const onOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma == null) return
      targetRef.current = -gammaToTiltX(event.gamma)
    }

    if (pointerMode) {
      window.addEventListener('pointermove', onPointerMove)
    } else {
      window.addEventListener(
        'deviceorientation',
        onOrientation,
      )
    }

    let frame = 0
    const tick = () => {
      const input = tiltRef.current
      if (input) {
        const current = Number(input.value)
        input.value = current + (
          targetRef.current - current
        ) * SMOOTHING
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener(
        'deviceorientation',
        onOrientation,
      )
      cancelAnimationFrame(frame)
    }
  }, [tiltX, enabled, pointerMode])

  // permission
  const enableTilt = useCallback(async () => {
    const request = (
      DeviceOrientationEvent as unknown as OrientationPermission
    ).requestPermission

    if (typeof request !== 'function') {
      setEnabled(true)
      return
    }

    try {
      const result = await request()
      if (result === 'granted') setEnabled(true)
    } catch {
      // dismiss
    }
  }, [])

  return {
    needsTap: (
      !pointerMode &&
      needsOrientationPermission() &&
      !enabled
    ),
    enableTilt,
  }
}
