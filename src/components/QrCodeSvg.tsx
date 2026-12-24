import QRCode from "qrcode";

interface QrCodeSvgProps {
  value: string;
  size?: number;
  label?: string;
}

export function QrCodeSvg({
  value,
  size = 180,
  label = "QR Code du billet",
}: QrCodeSvgProps) {
  const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
  const moduleCount = qr.modules.size;
  const cells: Array<{ x: number; y: number }> = [];

  for (let row = 0; row < moduleCount; row += 1) {
    for (let col = 0; col < moduleCount; col += 1) {
      if (qr.modules.get(row, col)) {
        cells.push({ x: col, y: row });
      }
    }
  }

  const pad = 2;
  const total = moduleCount + pad * 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${total} ${total}`}
      role="img"
      aria-label={`${label} (${value})`}
      shapeRendering="crispEdges"
      className="block rounded-sm border"
      style={{
        backgroundColor: "#ffffff",
        borderColor: "var(--line-light)",
      }}
    >
      <rect width={total} height={total} fill="#ffffff" />
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x + pad}
          y={cell.y + pad}
          width={1}
          height={1}
          fill="#0d0b0a"
        />
      ))}
    </svg>
  );
}
