import { expect, test } from "bun:test"
import { renderGraphics3d } from "../lib"
import { boxMesh } from "./fixtures/scene"

test("top-down +Z and bottom-up -Z cameras rasterize meshes without up-vector singularity", () => {
  for (const cameraZ of [30, -30]) {
    const rendered = renderGraphics3d(
      {
        meshes: [
          boxMesh({
            id: "pad",
            size: [10, 10, 2],
            position: [50, 50, 0],
            color: "#ff0000",
          }),
        ],
        cameraPosition: [50, 50, cameraZ],
        cameraTarget: [50, 50, 0],
      },
      { width: 100, height: 100 },
    )
    let redPixels = 0
    const pixels = rendered.bitmap.data
    for (let index = 0; index < pixels.length; index += 4) {
      if (
        (pixels[index] ?? 0) > 120 &&
        (pixels[index + 1] ?? 255) < 80 &&
        (pixels[index + 2] ?? 255) < 80
      ) {
        redPixels++
      }
    }
    expect(redPixels).toBeGreaterThan(500)
  }
})
