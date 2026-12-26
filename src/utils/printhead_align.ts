import { PrinterModel, type PrintDirection } from "@mmote/niimbluelib";

/**
 * Printers which place images narrower than the printhead in its center, but calculate the position in whole bytes:
 * `(48 - cols / 8) / 2`. If the number of bytes is odd, the print is shifted to the left by 4 pixels (0.5 mm).
 * For example, 31 mm label (248px, 31 bytes) starts at pixel 64 instead of 68.
 *
 * B1: single color rows are affected in firmwares 2.03, 3.04, 4.25, 4.26, red/black rows are affected in all firmwares.
 *
 * Value is a printhead size in pixels, old firmwares do not report it.
 */
const BYTE_CENTERED_PRINTHEADS: Partial<Record<PrinterModel, number>> = {
  [PrinterModel.B1]: 384,
};

/**
 * Center the image on the full printhead width, so the printer has nothing to align.
 *
 * Returns the same canvas if it is not needed for this printer model or the image already takes the whole printhead.
 */
export const alignToPrinthead = (
  source: HTMLCanvasElement,
  printDirection: PrintDirection,
  model?: PrinterModel,
): HTMLCanvasElement => {
  const headSize = model !== undefined ? BYTE_CENTERED_PRINTHEADS[model] : undefined;
  const isTop = printDirection === "top";
  const size = isTop ? source.width : source.height;

  if (headSize === undefined || size >= headSize) {
    return source;
  }

  const offset = Math.floor((headSize - size) / 2);
  const result = document.createElement("canvas");
  result.width = isTop ? headSize : source.width;
  result.height = isTop ? source.height : headSize;

  const ctx = result.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, result.width, result.height);
  ctx.drawImage(source, isTop ? offset : 0, isTop ? 0 : offset);

  return result;
};
