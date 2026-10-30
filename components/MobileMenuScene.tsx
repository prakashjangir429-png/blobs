'use client'

import { useEffect, useRef } from 'react'

export default function MobileMenuScene() {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = host.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let cancelled = false
    let cleanup = () => {}
    import('three').then(THREE => {
      if (cancelled || !element.isConnected) return
      let renderer: InstanceType<typeof THREE.WebGLRenderer>
      try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' }) } catch { return }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.4))
      renderer.setClearColor(0x000000, 0)
      renderer.domElement.setAttribute('aria-hidden', 'true')
      element.appendChild(renderer.domElement)
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 30)
      camera.position.z = 7
      const geometry = new THREE.IcosahedronGeometry(1.65, 1)
      const material = new THREE.MeshBasicMaterial({ color: 0x739dff, wireframe: true, transparent: true, opacity: 0.17 })
      const shape = new THREE.Mesh(geometry, material)
      shape.position.set(1.3, 1.6, 0)
      scene.add(shape)
      const positions = new Float32Array(100 * 3)
      for (let i = 0; i < positions.length; i++) positions[i] = Math.sin(i * 127.1 + 31.7) * 5
      const particlesGeometry = new THREE.BufferGeometry()
      particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      const particlesMaterial = new THREE.PointsMaterial({ color: 0xb6ceff, size: 0.018, transparent: true, opacity: 0.4 })
      const particles = new THREE.Points(particlesGeometry, particlesMaterial)
      scene.add(particles)
      const resize = () => { const width = element.clientWidth, height = element.clientHeight; if (!width || !height) return; renderer.setSize(width, height); camera.aspect = width / height; camera.updateProjectionMatrix() }
      const observer = new ResizeObserver(resize)
      observer.observe(element); resize()
      let previous = 0
      const animate = (time: number) => {
        if (time - previous < 33) return
        previous = time
        shape.rotation.y = time * 0.00007
        shape.rotation.x = Math.sin(time * 0.00012) * 0.25
        particles.rotation.y = time * 0.000012
        renderer.render(scene, camera)
      }
      const visibility = () => renderer.setAnimationLoop(document.hidden ? null : animate)
      document.addEventListener('visibilitychange', visibility)
      visibility()
      cleanup = () => {
        renderer.setAnimationLoop(null); observer.disconnect(); document.removeEventListener('visibilitychange', visibility)
        geometry.dispose(); material.dispose(); particlesGeometry.dispose(); particlesMaterial.dispose(); renderer.dispose()
        renderer.domElement.remove()
      }
      if (cancelled) cleanup()
    }).catch(() => { /* The CSS background remains available without WebGL. */ })
    return () => { cancelled = true; cleanup() }
  }, [])
  return <div ref={host} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden opacity-70 [&>canvas]:block [&>canvas]:size-full" />
}
