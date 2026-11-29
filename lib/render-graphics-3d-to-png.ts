import { encodePNG } from "poppygl"
import { renderGraphics3d } from "./render-graphics-3d"
import type { GraphicsObject3d, RenderGraphics3dOptions } from "./types"

export function renderGraphics3dToPng(
  graphics: GraphicsObject3d,
  options: RenderGraphics3dOptions = {},
): Promise<Uint8Array> {
  return encodePNG(renderGraphics3d(graphics, options).bitmap)
}
