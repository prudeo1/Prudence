'use client'

import { useEffect, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

type CameraBackdropProps = {
  targetRef?: RefObject<HTMLButtonElement | null>
  active?: boolean
}

const TAU = Math.PI * 2
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

function makeGlowTexture() {
  const size = 192
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) return null
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgba(255, 104, 56, 0.95)')
  gradient.addColorStop(0.26, 'rgba(255, 36, 0, 0.56)')
  gradient.addColorStop(0.6, 'rgba(255, 36, 0, 0.15)')
  gradient.addColorStop(1, 'rgba(255, 36, 0, 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function buildCinemaCamera(lowPower: boolean) {
  const rig = new THREE.Group()
  const body = new THREE.Group()
  body.position.set(0, -0.32, -0.5)
  rig.add(body)

  const fine = lowPower ? 0.62 : 1
  const seg = (value: number, min: number) => Math.max(min, Math.round(value * fine))

  const shell = new THREE.MeshStandardMaterial({ color: 0x12161d, metalness: 0.82, roughness: 0.34 })
  const matte = new THREE.MeshStandardMaterial({ color: 0x0a0d12, metalness: 0.35, roughness: 0.68 })
  const gunmetal = new THREE.MeshStandardMaterial({ color: 0x1b222c, metalness: 0.9, roughness: 0.3 })
  const barrel = new THREE.MeshStandardMaterial({ color: 0x141a23, metalness: 0.85, roughness: 0.42 })
  const metal = new THREE.MeshStandardMaterial({ color: 0x99a4b4, metalness: 1, roughness: 0.22 })
  const scarlet = new THREE.MeshStandardMaterial({ color: 0xff2400, emissive: 0xff2400, emissiveIntensity: 1.3, metalness: 0.1, roughness: 0.38 })
  const glass = lowPower
    ? new THREE.MeshStandardMaterial({ color: 0x04070c, metalness: 0.85, roughness: 0.08, envMapIntensity: 2.6 })
    : new THREE.MeshPhysicalMaterial({ color: 0x04070c, metalness: 0.2, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2.6 })
  const screen = new THREE.MeshStandardMaterial({ color: 0x0a1524, emissive: 0x1d4a7a, emissiveIntensity: 1.2, metalness: 0.3, roughness: 0.25 })
  const screenBar = new THREE.MeshBasicMaterial({ color: 0x7cc0ff })

  type Place = [number, number, number]
  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    position: Place,
    rotation?: Place,
    parent: THREE.Object3D = body,
  ) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(...position)
    if (rotation) mesh.rotation.set(...rotation)
    parent.add(mesh)
    return mesh
  }

  add(new RoundedBoxGeometry(2.75, 1.8, 1.3, seg(5, 2), 0.16), shell, [0, 0, 0])
  add(new RoundedBoxGeometry(2.15, 0.26, 1.02, seg(4, 2), 0.08), gunmetal, [0, 1.0, -0.06])

  add(new RoundedBoxGeometry(1.55, 0.17, 0.22, seg(3, 1), 0.07), matte, [-0.35, 1.5, 0])
  add(new RoundedBoxGeometry(0.18, 0.38, 0.22, seg(3, 1), 0.06), gunmetal, [-0.95, 1.26, 0])
  add(new RoundedBoxGeometry(0.18, 0.38, 0.22, seg(3, 1), 0.06), gunmetal, [0.25, 1.26, 0])

  add(new RoundedBoxGeometry(0.09, 1.02, 0.86, seg(3, 1), 0.03), gunmetal, [1.4, 0.02, 0.02])
  add(new RoundedBoxGeometry(0.05, 0.74, 0.06, seg(2, 1), 0.02), scarlet, [1.45, 0.04, 0.3])
  add(new RoundedBoxGeometry(0.05, 0.5, 0.5, seg(2, 1), 0.02), matte, [1.44, 0.04, -0.22])
  add(new RoundedBoxGeometry(0.07, 0.56, 0.72, seg(3, 1), 0.03), matte, [-1.39, -0.08, 0.04])

  add(new RoundedBoxGeometry(0.42, 0.16, 0.04, seg(2, 1), 0.02), scarlet, [-0.9, 0.6, 0.655])
  add(new THREE.SphereGeometry(0.06, seg(18, 10), seg(12, 8)), scarlet, [0.95, 0.74, 0.67])

  add(new THREE.CylinderGeometry(0.64, 0.68, 0.2, seg(56, 28)), gunmetal, [0, 0, 0.72], [Math.PI / 2, 0, 0])
  add(new THREE.CylinderGeometry(0.47, 0.5, 1.04, seg(56, 28)), barrel, [0, 0, 1.2], [Math.PI / 2, 0, 0])
  add(new THREE.TorusGeometry(0.51, 0.036, seg(12, 8), seg(56, 32)), metal, [0, 0, 1.06])
  add(new THREE.TorusGeometry(0.475, 0.028, seg(12, 8), seg(56, 32)), metal, [0, 0, 1.3])
  add(new THREE.TorusGeometry(0.5, 0.05, seg(12, 8), seg(56, 32)), matte, [0, 0, 1.46])
  add(new THREE.TorusGeometry(0.47, 0.02, seg(12, 8), seg(64, 32)), scarlet, [0, 0, 0.9])
  add(new THREE.TorusGeometry(0.44, 0.03, seg(12, 8), seg(56, 32)), metal, [0, 0, 1.7])
  add(new THREE.SphereGeometry(0.39, seg(36, 20), seg(24, 14), 0, TAU, 0, Math.PI * 0.4), glass, [0, 0, 1.42], [Math.PI / 2, 0, 0])

  add(new RoundedBoxGeometry(1.52, 0.14, 0.52, seg(3, 1), 0.05), matte, [0, 0.72, 1.95])
  add(new RoundedBoxGeometry(1.52, 0.14, 0.52, seg(3, 1), 0.05), matte, [0, -0.72, 1.95])
  add(new RoundedBoxGeometry(0.14, 1.3, 0.52, seg(3, 1), 0.05), matte, [-0.69, 0, 1.95])
  add(new RoundedBoxGeometry(0.14, 1.3, 0.52, seg(3, 1), 0.05), matte, [0.69, 0, 1.95])
  add(new RoundedBoxGeometry(1.3, 0.05, 0.64, seg(2, 1), 0.02), matte, [0, 0.86, 2.14], [-0.38, 0, 0])

  const monitor = new THREE.Group()
  monitor.position.set(0.62, 1.84, 0.16)
  monitor.rotation.set(-0.22, 0.34, 0)
  body.add(monitor)
  add(new RoundedBoxGeometry(0.2, 0.6, 0.2, seg(3, 1), 0.06), gunmetal, [-0.2, -0.5, -0.06], [0, 0, 0.3], monitor)
  add(new RoundedBoxGeometry(1.02, 0.66, 0.14, seg(4, 2), 0.06), matte, [0, 0, 0], undefined, monitor)
  add(new THREE.PlaneGeometry(0.82, 0.48), screen, [0, 0, 0.075], undefined, monitor)
  add(new THREE.PlaneGeometry(0.08, 0.055), scarlet, [-0.33, 0.18, 0.078], undefined, monitor)
  add(new THREE.PlaneGeometry(0.3, 0.045), screenBar, [0.05, -0.13, 0.078], undefined, monitor)
  add(new THREE.PlaneGeometry(0.18, 0.045), screenBar, [-0.12, -0.08, 0.078], undefined, monitor)

  add(new THREE.CylinderGeometry(0.2, 0.25, 0.56, seg(32, 18)), matte, [0.82, 0.5, -0.88], [Math.PI / 2, 0, 0])
  add(new THREE.TorusGeometry(0.22, 0.06, seg(12, 8), seg(32, 18)), matte, [0.82, 0.5, -1.16])

  add(new RoundedBoxGeometry(2.36, 0.16, 1.68, seg(3, 1), 0.05), matte, [0, -1.02, 0.08])
  add(new THREE.CylinderGeometry(0.055, 0.055, 1.9, seg(16, 10)), gunmetal, [0.62, -1.14, 0.24], [Math.PI / 2, 0, 0])
  add(new THREE.CylinderGeometry(0.055, 0.055, 1.9, seg(16, 10)), gunmetal, [-0.62, -1.14, 0.24], [Math.PI / 2, 0, 0])

  return rig
}

export function CameraBackdrop({ targetRef, active = true }: CameraBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const surface = canvas

    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    const cores = navigator.hardwareConcurrency ?? 4
    const compact = Math.min(window.innerWidth, window.innerHeight) < 620 || window.innerWidth < 820
    const lowPower = coarsePointer || compact || cores <= 4

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !lowPower,
        alpha: true,
        powerPreference: lowPower ? 'default' : 'high-performance',
      })
    } catch {
      // Without WebGL the page keeps its typography-led hero; the hotspot stays hidden.
      canvas.style.display = 'none'
      targetRef?.current?.style.setProperty('display', 'none')
      return
    }

    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80)
    camera.position.set(0, 0, 9)

    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTexture = pmrem.fromScene(new RoomEnvironment(), lowPower ? 0.08 : 0.04).texture
    pmrem.dispose()
    scene.environment = envTexture
    scene.environmentIntensity = 0.5

    const ambient = new THREE.AmbientLight(0x9db4d6, 0.7)
    const key = new THREE.DirectionalLight(0xf2f6ff, 3)
    key.position.set(5, 4, 6)
    const cool = new THREE.DirectionalLight(0x6f9adf, 1.5)
    cool.position.set(-5, 1, 4)
    const backRim = new THREE.DirectionalLight(0xdfe8ff, 2.4)
    backRim.position.set(2, 3, -6)
    const rim = new THREE.PointLight(0xff2400, 90, 20, 2)
    rim.position.set(-3.2, 1.4, -2.4)
    const kicker = new THREE.PointLight(0xff3a12, 42, 16, 2)
    kicker.position.set(3.6, -1.2, 2.6)
    const hair = new THREE.PointLight(0xff6a45, 28, 14, 2)
    hair.position.set(0.6, 3.4, -1.8)
    scene.add(ambient, key, cool, backRim, rim, kicker, hair)

    const rig = buildCinemaCamera(lowPower)
    scene.add(rig)

    const glowTexture = makeGlowTexture()
    const glowMaterial = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xffffff,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.85,
    })
    const glow = new THREE.Sprite(glowMaterial)
    glow.scale.set(6.6, 4.6, 1)
    glow.position.set(0, -0.2, -2.2)
    rig.add(glow)

    const docEl = document.documentElement
    const heroEl = document.getElementById('top')

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reduced = motionQuery.matches
    const onMotionChange = () => {
      reduced = motionQuery.matches
      if (reduced) {
        stopLoop()
        draw(performance.now(), 1)
      } else {
        syncLoop()
      }
    }
    motionQuery.addEventListener('change', onMotionChange)

    let isLight = docEl.dataset.theme === 'light'
    const themeObserver = new MutationObserver(() => {
      isLight = docEl.dataset.theme === 'light'
      if (reduced) draw(performance.now(), 1)
    })
    themeObserver.observe(docEl, { attributes: true, attributeFilter: ['data-theme'] })

    const pointer = { x: 0, y: 0 }
    const onPointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / Math.max(1, viewportWidth) - 0.5) * 2
      pointer.y = (event.clientY / Math.max(1, viewportHeight) - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const pose = { x: -1.5, y: -0.32, rx: 0.1, ry: -0.36, rz: 0.06 }
    const world = new THREE.Vector3()
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2)
    let viewportWidth = 1
    let viewportHeight = 1
    let heroHeight = 1
    let heroSpan = 1
    let maxScroll = 1
    let lastTransform = ''
    let lastOpacity = ''
    const startTime = performance.now()

    const measure = () => {
      viewportWidth = window.innerWidth
      viewportHeight = window.innerHeight
      heroHeight = heroEl?.offsetHeight ?? viewportHeight
      heroSpan = Math.max(1, heroHeight - viewportHeight)
      maxScroll = Math.max(1, docEl.scrollHeight - viewportHeight)
    }

    const resize = () => {
      measure()
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        lowPower ? 1.25 : 1.6,
        Math.sqrt((lowPower ? 1_000_000 : 3_000_000) / Math.max(1, viewportWidth * viewportHeight)),
      )
      renderer.setPixelRatio(ratio)
      renderer.setSize(viewportWidth, viewportHeight, false)
      camera.aspect = viewportWidth / Math.max(1, viewportHeight)
      camera.updateProjectionMatrix()
      if (reduced) draw(performance.now(), 1)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })
    const bodyObserver = new ResizeObserver(measure)
    bodyObserver.observe(document.body)

    function draw(now: number, dt: number) {
      const scrollY = window.scrollY
      const aspect = viewportWidth / Math.max(1, viewportHeight)
      const wide = aspect >= 1.02
      const heroProgress = easeInOut(clamp01(scrollY / heroSpan))
      const away = clamp01((scrollY - heroSpan) / (viewportHeight * 1.4))
      const page = clamp01(scrollY / maxScroll)
      const intro = reduced ? 1 : easeInOut(clamp01((now - startTime) / 1600))
      const time = reduced ? 0 : (now - startTime) / 1000

      const target = {
        rx: lerp(0.1, -0.16, heroProgress) + (1 - intro) * 0.28 - pointer.y * 0.06,
        ry: lerp(-0.36, 1.35, heroProgress) + away * (2.1 + page * 1.6) + (1 - intro) * 0.6 + pointer.x * 0.12 + Math.sin(time * 0.24) * 0.04,
        rz: lerp(0.06, -0.12, heroProgress) + Math.sin(time * 0.3) * 0.02,
        x: wide
          ? lerp(-1.5, -0.4, heroProgress) + away * (1.5 + Math.sin(page * Math.PI * 2.4) * 1.4) + pointer.x * 0.16
          : lerp(-0.05, 0.08, heroProgress) + pointer.x * 0.1,
        y: wide
          ? lerp(-0.32, 0.22, heroProgress) + Math.sin(time * 0.5) * 0.06 - away * 0.1
          : lerp(0.42, 0.16, heroProgress) + Math.sin(time * 0.5) * 0.05,
      }

      const damping = reduced ? 1 : 1 - Math.pow(0.002, dt)
      pose.x = lerp(pose.x, target.x, damping)
      pose.y = lerp(pose.y, target.y, damping)
      pose.rx = lerp(pose.rx, target.rx, damping)
      pose.ry = lerp(pose.ry, target.ry, damping)
      pose.rz = lerp(pose.rz, target.rz, damping)

      rig.position.set(pose.x, pose.y, 0)
      rig.rotation.set(pose.rx, pose.ry, pose.rz)

      const visibleHeight = 2 * camera.position.z * Math.tan(halfFov)
      const visibleWidth = visibleHeight * aspect
      const fit = Math.min(0.9, (visibleWidth * 0.6) / 3.4, (visibleHeight * 0.58) / 3.6)
      rig.scale.setScalar(fit * lerp(0.84, 1, intro))

      glowMaterial.opacity = (isLight ? 0.5 : 0.85) * lerp(1, 0.45, away)
      scene.environmentIntensity = isLight ? 0.72 : 0.5
      ambient.intensity = isLight ? 0.72 : 0.45

      const fade = easeInOut(clamp01((scrollY - heroSpan * 0.9) / (viewportHeight * 0.85)))
      const opacity = lerp(1, isLight ? 0.3 : 0.26, fade).toFixed(3)
      if (opacity !== lastOpacity) {
        surface.style.opacity = opacity
        lastOpacity = opacity
      }

      const hotspot = targetRef?.current
      if (hotspot) {
        rig.getWorldPosition(world)
        world.project(camera)
        const screenX = (world.x * 0.5 + 0.5) * viewportWidth
        const screenY = (-world.y * 0.5 + 0.5) * viewportHeight
        const hotspotOpacity = 1 - clamp01((scrollY - heroSpan * 0.5) / (heroSpan * 0.4))
        const transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) translate(-50%, -50%)`
        if (transform !== lastTransform) {
          hotspot.style.transform = transform
          lastTransform = transform
        }
        hotspot.style.opacity = (hotspotOpacity * 0.95).toFixed(2)
      }

      renderer.render(scene, camera)
    }

    const frameInterval = 1000 / (lowPower ? 30 : 60) - 0.5
    let rafId = 0
    let running = false
    let lastRender = 0

    // Once the hero camera has scrolled well out of view it sits frozen behind the content,
    // so the render loop is parked until the visitor scrolls back up.
    const offscreenAt = () => heroHeight + viewportHeight * 1.6

    const frame = (now: number) => {
      if (!running) return
      if (now - lastRender < frameInterval) {
        rafId = requestAnimationFrame(frame)
        return
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastRender) / 1000))
      lastRender = now
      draw(now, dt)
      if (window.scrollY > offscreenAt()) {
        running = false
        return
      }
      rafId = requestAnimationFrame(frame)
    }

    function startLoop() {
      if (running || reduced || document.hidden) return
      if (window.scrollY > offscreenAt()) return
      running = true
      lastRender = performance.now() - frameInterval
      rafId = requestAnimationFrame(frame)
    }

    function stopLoop() {
      running = false
      cancelAnimationFrame(rafId)
    }

    function syncLoop() {
      if (document.hidden || window.scrollY > offscreenAt()) stopLoop()
      else startLoop()
    }

    window.addEventListener('scroll', syncLoop, { passive: true })
    document.addEventListener('visibilitychange', syncLoop)

    const onContextLost = (event: Event) => {
      event.preventDefault()
      stopLoop()
    }
    canvas.addEventListener('webglcontextlost', onContextLost)

    if (reduced) {
      draw(performance.now(), 1)
    } else {
      startLoop()
    }

    return () => {
      stopLoop()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', syncLoop)
      document.removeEventListener('visibilitychange', syncLoop)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      motionQuery.removeEventListener('change', onMotionChange)
      bodyObserver.disconnect()
      themeObserver.disconnect()
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh
        if (mesh.geometry) mesh.geometry.dispose()
        const material = mesh.material
        if (Array.isArray(material)) material.forEach((item) => item.dispose())
        else if (material) (material as THREE.Material).dispose()
      })
      glowTexture?.dispose()
      envTexture.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }, [active, targetRef])

  return <canvas ref={canvasRef} className="scene-canvas" aria-hidden="true" />
}
