import { hexToRgb, renderDrawCalls } from "poppygl"
import { resolveGraphicsCamera3d } from "./resolve-graphics-camera-3d"
import { getGraphicsBounds3d } from "./get-graphics-bounds-3d"
import { graphicsToDrawCalls } from "./graphics-to-draw-calls"
import { validateGraphics3d } from "./validate-graphics-3d"
import type { GraphicsObject3d, RenderGraphics3dOptions } from "./types"

export { renderGraphics3dToPng } from "./render-graphics-3d-to-png"

/** Deterministic PoppyGL rasterization; no browser or WebGL context required. */
export function renderGraphics3d(
  graphics: GraphicsObject3d,
  options: RenderGraphics3dOptions = {},
) {
  validateGraphics3d(graphics)
  const { width = 800, height = 600, supersampling = 1 } = options
  if (
    ![width, height, supersampling].every(
      (n) => Number.isInteger(n) && n > 0,
    ) ||
    supersampling > 4
  )
    throw new Error(
      "Image dimensions and supersampling must be positive integers (supersampling <= 4)",
    )
  const camera = resolveGraphicsCamera3d(graphics, {
    camera: options.camera,
    aspectRatio: width / height,
  })
  const draws = graphicsToDrawCalls(graphics)
  // A point-only/empty scene still needs finite bounds for PoppyGL's clipping planes.
  if (!draws.length)
    draws.push({
      positions: new Float32Array([
        ...getGraphicsBounds3d(graphics).min,
        ...getGraphicsBounds3d(graphics).max,
      ]),
      indices: new Uint32Array(),
      normals: null,
      uvs: null,
      model: new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
      material: { baseColorFactor: [0, 0, 0, 0], baseColorTexture: null },
    })
  const offsetX = camera.target[0] - camera.position[0]
  const offsetY = camera.target[1] - camera.position[1]
  const offsetZ = camera.target[2] - camera.position[2]
  const cameraUp =
    Math.hypot(offsetX, offsetY) <= Math.abs(offsetZ) * 1e-6 ? "y+" : "z+"
  return renderDrawCalls(draws, {
    width,
    height,
    supersampling,
    camPos: camera.position,
    lookAt: camera.target,
    up: cameraUp,
    fov: 45,
    cull: false,
    gamma: false,
    ambient: 0.55,
    lightDir: [-0.4, 0.5, -1],
    backgroundColor: options.backgroundColor ?? "#f7f9fc",
    showEdges: true,
    edgeWidth: 1,
    lineWidth: 1.6,
    explosionLines: (graphics.lines ?? []).map((line) => ({
      ...line,
      color: hexToRgb(line.color ?? "#64748b") ?? [100, 116, 139],
      dashed: line.dashed ?? false,
    })),
    debugPoints: (graphics.labels ?? []).map((label) => ({
      label: label.text,
      position: {
        x: label.position[0],
        y: label.position[1],
        z: label.position[2],
      },
    })),
    debugFontSize: 14 * supersampling,
    debugPointColor: [70, 80, 95],
    debugLabelColor: [30, 41, 59],
  })
}
