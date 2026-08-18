import { useCallback, useEffect, useRef, useState } from 'react'
import type { StateMachineInput } from '@rive-app/webgl2'

const TILT_DEGREES = 35
const SMOOTHING = 0.2

type OrientationPermission = {
  requestPermission?: () => Promise<PermissionState>
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function gammaToTiltX(gamma: number) {
  return clamp((gamma / TILT_DEGREES) * 150, -100, 100)
}

function needsOrientationPermission() {
  return (
    typeof DeviceOrientationEvent !== 'undefined' &&
    typeof (DeviceOrientationEvent as unknown as OrientationPermission)
      .requestPermission === 'function'
  )
}

export function useGyroTilt(tiltX: StateMachineInput | null) {
  const [enabled, setEnabled] = useState(() => !needsOrientationPermission())
  const tiltRef = useRef(tiltX)
  const targetRef = useRef(0)

  tiltRef.current = tiltX

  useEffect(() => {
    if (!tiltX || !enabled) return

    const onOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma == null) return
      targetRef.current = -gammaToTiltX(event.gamma)
    }

    window.addEventListener('deviceorientation', onOrientation)

    let frame = 0
    const tick = () => {
      const input = tiltRef.current
      if (input) {
        const current = Number(input.value)
        input.value = current + (targetRef.current - current) * SMOOTHING
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('deviceorientation', onOrientation)
      cancelAnimationFrame(frame)
    }
  }, [tiltX, enabled])

  const enableTilt = useCallback(async () => {
    const request = (DeviceOrientationEvent as unknown as OrientationPermission)
      .requestPermission

    if (typeof request !== 'function') {
      setEnabled(true)
      return
    }

    try {
      const result = await request()
      if (result === 'granted') setEnabled(true)
    } catch {
      // Permission prompt dismissed.
    }
  }, [])

  return {
    needsTap: needsOrientationPermission() && !enabled,
    enableTilt,
  }
}
