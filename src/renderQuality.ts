export function renderDevice() {
  const device = navigator as Navigator & {deviceMemory?: number; connection?: {saveData?: boolean}}
  return {
    mobile: matchMedia('(pointer: coarse)').matches,
    constrained: (device.deviceMemory ?? 8) <= 4 || device.hardwareConcurrency <= 4,
    veryLimited: (device.deviceMemory ?? 8) <= 2 || device.hardwareConcurrency <= 2,
    saveData: device.connection?.saveData === true,
  }
}

export function renderDpr(width: number, height: number, cap: number, pixelBudget: number) {
  return Math.min(window.devicePixelRatio || 1, cap, Math.sqrt(pixelBudget / Math.max(1, width * height)))
}
