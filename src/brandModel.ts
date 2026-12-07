import {
  CanvasTexture, EdgesGeometry, EquirectangularReflectionMapping, ExtrudeGeometry,
  DirectionalLight, Group, HemisphereLight, LineBasicMaterial, LineSegments, Mesh, MeshPhysicalMaterial,
  OrthographicCamera, Path, RepeatWrapping, Shape, SRGBColorSpace,
} from 'three'
import outline from './brand-outline.json'

type Point = [number, number]
const x = (px: number) => (px - 256) / 512
const y = (px: number) => (256 - px) / 512

function polygon(points: readonly Point[], shape = new Shape()) {
  points.forEach(([px, py], i) => i === 0 ? shape.moveTo(x(px), y(py)) : shape.lineTo(x(px), y(py)))
  shape.closePath()
  return shape
}

function monogramD() {
  const shape = new Shape()
  shape.moveTo(x(82), y(185))
  shape.lineTo(x(138), y(185))
  shape.bezierCurveTo(x(198), y(182), x(232), y(213), x(232), y(267))
  shape.bezierCurveTo(x(232), y(323), x(195), y(353), x(142), y(354))
  shape.lineTo(x(81), y(354))
  shape.closePath()
  const counter = new Path()
  counter.moveTo(x(116), y(212))
  counter.lineTo(x(143), y(212))
  counter.bezierCurveTo(x(179), y(212), x(199), y(230), x(199), y(267))
  counter.bezierCurveTo(x(199), y(301), x(179), y(327), x(143), y(327))
  counter.lineTo(x(116), y(327))
  counter.closePath()
  shape.holes.push(counter)
  return shape
}

const monogramW: Point[] = [[231,201],[264,201],[288,302],[314,211],[338,211],[371,304],[401,185],[431,185],[386,354],[359,354],[329,260],[294,355],[270,355]]
const roof: Point[] = [[73,173],[76,161],[252,34],[263,44],[257,63],[255,68],[120,168]]
const plinth: Point[] = [[78,374],[431,374],[432,395],[419,399],[79,399]]
const panes = [128,156].flatMap(top => [231,257].map((left): Point[] => [
  [left,top],[left+21,top],[left+21,top+20],[left,top+20],
]))

function splitOutline(guide: readonly Point[], cut: number, upper: boolean) {
  const inside = (py: number) => upper ? py <= cut : py >= cut
  return guide.flatMap(([px, py], i): Point[] => {
    const [nextX, nextY] = guide[(i + 1) % guide.length]
    const segment: Point[] = inside(py) ? [[px, py]] : []
    if (inside(py) !== inside(nextY)) {
      segment.push([px + (nextX - px) * (cut - py) / (nextY - py), cut])
    }
    return segment
  })
}

// The alpha edge is traced from the source, then separated at the plinth/lettering junction.
const seal = polygon(splitOutline(outline as Point[], 412, true))
const lettering = polygon(splitOutline(outline as Point[], 412, false))

function surface(shape: Shape, depth: number, bevel: number) {
  const geometry = new ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: 2, steps: 1, curveSegments: 14,
  })
  const position = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  const face = geometry.groups[0]
  for (let i = face.start; i < face.start + face.count; i++) {
    uv.setXY(i, position.getX(i) + .5, position.getY(i) + .5)
  }
  return geometry
}

function brushedTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const pixels = ctx.createImageData(128, 128)
  for (let py = 0; py < 128; py++) {
    for (let px = 0; px < 128; px++) {
      const row = (Math.imul(py + 13, 48271) ^ Math.imul(py + 9, 2246822519)) & 255
      const tone = 105 + row * .18 + 13 * Math.sin(px * .11 + py)
      const i = (py * 128 + px) * 4
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = tone
      pixels.data[i + 3] = 255
    }
  }
  ctx.putImageData(pixels, 0, 0)
  const map = new CanvasTexture(canvas)
  map.wrapS = map.wrapT = RepeatWrapping
  map.repeat.set(2, 5)
  return map
}

export function brandEnvironment() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const ambient = ctx.createLinearGradient(0, 0, 0, 128)
  ambient.addColorStop(0, '#aaa69c')
  ambient.addColorStop(.48, '#343637')
  ambient.addColorStop(1, '#1d1c1a')
  ctx.fillStyle = ambient
  ctx.fillRect(0, 0, 256, 128)
  const panels = [
    {left: 15, top: 17, width: 57, height: 48, color: '#f4f2ed'},
    {left: 119, top: 23, width: 24, height: 79, color: '#cfdde6'},
    {left: 196, top: 35, width: 40, height: 21, color: '#e4c8a0'},
  ]
  for (const {left, top, width, height, color} of panels) {
    ctx.fillStyle = color
    ctx.fillRect(left, top, width, height)
  }
  const texture = new CanvasTexture(canvas)
  texture.mapping = EquirectangularReflectionMapping
  texture.colorSpace = SRGBColorSpace
  return texture
}

export const brandPose = { pitch: .025, yaw: -.035 }

export function brandLighting(shadows = false) {
  const rig = new Group()
  const key = new DirectionalLight('#fff8ed', 2.65)
  key.position.set(-2.2, 3.6, 4.5)
  key.castShadow = shadows
  key.shadow.mapSize.set(512, 512)
  key.shadow.camera.left = key.shadow.camera.bottom = -.72
  key.shadow.camera.right = key.shadow.camera.top = .72
  key.shadow.camera.near = 4
  key.shadow.camera.far = 8
  key.shadow.normalBias = .008
  key.shadow.intensity = .3
  key.shadow.radius = 3
  const rim = new DirectionalLight('#dae6f3', 2.1)
  rim.position.set(4, 1.8, .35)
  const fill = new DirectionalLight('#eadbc2', .72)
  fill.position.set(-2, -1.8, 3)
  rig.add(key, rim, fill, new HemisphereLight('#f4f1ea', '#5a5146', 1.18))
  return {rig, dispose: () => key.shadow.dispose()}
}

export function brandCamera() {
  const camera = Object.assign(new OrthographicCamera(-.62, .62, .62, -.62, .1, 12), {manual: true})
  camera.position.set(0, 0, 3.4)
  return camera
}

export function createBrand(image: HTMLImageElement) {
  const faceMap = new CanvasTexture(image)
  faceMap.colorSpace = SRGBColorSpace
  const grain = brushedTexture()
  const backing = new MeshPhysicalMaterial({
    map: faceMap, color: '#dededb', metalness: .36, roughness: .54, bumpMap: grain, bumpScale: .0011,
  })
  const face = new MeshPhysicalMaterial({
    map: faceMap, color: '#f2f4f4', metalness: .48, roughness: .39, bumpMap: grain, bumpScale: .0009,
  })
  const side = new MeshPhysicalMaterial({
    color: '#98968e', metalness: .83, roughness: .34, bumpMap: grain, bumpScale: .001,
  })
  const ink = new LineBasicMaterial({color: '#d6c7a9', transparent: true, opacity: 0, depthTest: false, depthWrite: false})
  const assembly = new Group()
  const add = (shapes: Shape[], z: number, depth: number, bevel: number, offset: [number, number, number], delay: number, plate = false) => {
    const group = new Group()
    const lines = new Group()
    const solids = new Group()
    shapes.forEach(shape => {
      const geometry = surface(shape, depth, bevel)
      const mesh = new Mesh(geometry, [plate ? backing : face, side])
      mesh.castShadow = !plate
      mesh.receiveShadow = true
      const edges = new LineSegments(new EdgesGeometry(geometry, 42), ink)
      edges.renderOrder = 2
      solids.add(mesh)
      lines.add(edges)
    })
    group.position.z = z
    group.add(solids, lines)
    assembly.add(group)
    return {group, solids, lines, z, offset, delay}
  }

  const parts = [
    add([seal], -.095, .082, .0024, [0, -.12, -.45], 0, true),
    add([polygon(roof)], -.009, .046, .004, [-.16, .17, .34], .12),
    add([polygon(plinth)], -.009, .058, .004, [0, -.16, .32], .24),
    add([monogramD()], -.007, .064, .004, [-.19, -.02, .39], .3),
    add([polygon(monogramW)], -.007, .064, .004, [.19, -.02, .39], .42),
    add(panes.map(points => polygon(points)), -.007, .041, .0027, [0, .14, .33], .52),
    add([lettering], -.044, .035, .0018, [0, -.17, .28], .59),
  ]
  assembly.rotation.set(brandPose.pitch, brandPose.yaw, 0)
  const dispose = () => {
    parts.forEach(({solids, lines}) => {
      solids.children.forEach(obj => (obj as Mesh).geometry.dispose())
      lines.children.forEach(obj => (obj as LineSegments).geometry.dispose())
    })
    const resources = [faceMap, grain, backing, face, side, ink]
    resources.forEach(resource => resource.dispose())
  }
  return {assembly, parts, ink, dispose}
}

