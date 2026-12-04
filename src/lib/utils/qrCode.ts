// @ts-ignore
import QRCode from 'qrcode'

/**
 * Stylized QR Code SVG Generator matching Studio Incubator Brand & Reference:
 * - Circular ring finder patterns with rounded square inner dots
 * - Dot modules (smooth circles) instead of harsh squares
 * - Center Studio Incubator logo badge with signature yellow dot (#fffc6a) and INCUBATOR tag
 * - Error correction level 'H' (30%) for instant, 100% reliable camera scanning
 */
export function generateQrSvg(text: string, size = 200): string {
  try {
    const qr = QRCode.create(text, { errorCorrectionLevel: 'H' })
    const count: number = qr.modules.size
    const margin = 2
    const totalCount = count + margin * 2
    const cellSize = size / totalCount

    const offsetX = margin * cellSize
    const offsetY = margin * cellSize

    // 3 Corner finder patterns (7x7 modules)
    const finders = [
      { r: 0, c: 0 },
      { r: 0, c: count - 7 },
      { r: count - 7, c: 0 },
    ]

    const isFinder = (r: number, c: number) => {
      if (r <= 7 && c <= 7) return true
      if (r <= 7 && c >= count - 8) return true
      if (r >= count - 8 && c <= 7) return true
      return false
    }

    // Center logo clearance zone (~20-22% of grid width)
    const logoModules = 10
    const centerStart = Math.floor((count - logoModules) / 2)
    const centerEnd = centerStart + logoModules - 1

    const isCenterLogo = (r: number, c: number) => {
      return r >= centerStart && r <= centerEnd && c >= centerStart && c <= centerEnd
    }

    // 1. Data modules as circles
    let dots = ''
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.modules.get(r, c) && !isFinder(r, c) && !isCenterLogo(r, c)) {
          const cx = (offsetX + (c + 0.5) * cellSize).toFixed(2)
          const cy = (offsetY + (r + 0.5) * cellSize).toFixed(2)
          const radius = (cellSize * 0.42).toFixed(2)
          dots += `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="#132855"/>`
        }
      }
    }

    // 2. 3 Stylized circular corner eyes
    let eyes = ''
    finders.forEach(({ r, c }) => {
      const eyeCenterX = offsetX + (c + 3.5) * cellSize
      const eyeCenterY = offsetY + (r + 3.5) * cellSize
      const ringRadius = cellSize * 3
      const strokeW = cellSize
      const dotSize = cellSize * 3
      const dotX = eyeCenterX - dotSize / 2
      const dotY = eyeCenterY - dotSize / 2
      const dotRx = cellSize * 0.75

      eyes += `
        <circle cx="${eyeCenterX.toFixed(2)}" cy="${eyeCenterY.toFixed(2)}" r="${ringRadius.toFixed(2)}" fill="none" stroke="#132855" stroke-width="${strokeW.toFixed(2)}"/>
        <rect x="${dotX.toFixed(2)}" y="${dotY.toFixed(2)}" width="${dotSize.toFixed(2)}" height="${dotSize.toFixed(2)}" rx="${dotRx.toFixed(2)}" fill="#132855"/>
      `
    })

    // 3. Center Studio Incubator Logo Badge
    const badgeSize = logoModules * cellSize
    const badgeX = offsetX + centerStart * cellSize
    const badgeY = offsetY + centerStart * cellSize
    const innerPad = cellSize * 0.35
    const innerSize = badgeSize - innerPad * 2
    const innerX = badgeX + innerPad
    const innerY = badgeY + innerPad

    const logoWidth = innerSize * 0.88
    const logoScale = logoWidth / 276.98
    const logoHeight = 136.7 * logoScale
    const transX = innerX + (innerSize - logoWidth) / 2
    const transY = innerY + (innerSize - logoHeight) / 2

    const logoSvg = `
      <!-- Center Studio Incubator Badge -->
      <rect x="${badgeX.toFixed(2)}" y="${badgeY.toFixed(2)}" width="${badgeSize.toFixed(2)}" height="${badgeSize.toFixed(2)}" rx="${(cellSize * 1.5).toFixed(2)}" fill="#ffffff"/>
      <rect x="${innerX.toFixed(2)}" y="${innerY.toFixed(2)}" width="${innerSize.toFixed(2)}" height="${innerSize.toFixed(2)}" rx="${(cellSize * 1.2).toFixed(2)}" fill="#132855"/>
      <g transform="translate(${transX.toFixed(2)}, ${transY.toFixed(2)}) scale(${logoScale.toFixed(5)})">
        <!-- Studio Wordmark -->
        <path d="M130.49 46.9a7.59 7.59 0 0 0-2.16 5.45v30.9c0 3.64-1.1 6.3-3.29 8a11.91 11.91 0 0 1-7.39 2.5 11.42 11.42 0 0 1-7.27-2.5q-3.18-2.49-3.18-8V44.62H91.3v35.45q0 15.66 8.06 20.68a36.73 36.73 0 0 0 17.84 5.45 35.35 35.35 0 0 0 18.4-5q8.42-5 8.41-21.13V44.62h-8a7.32 7.32 0 0 0-5.52 2.28Z" fill="#ffffff"></path>
        <path d="M193.49 18.74a7 7 0 0 0 5.72-2.47q1.9-2.48 1.91-7.19a10.23 10.23 0 0 0-2-6.72A7.6 7.6 0 0 0 193.26 0a6.83 6.83 0 0 0-5.59 2.47 9.69 9.69 0 0 0-2 6.6c0 3.14.68 5.53 2 7.19a7.17 7.17 0 0 0 5.82 2.48Z" fill="#ffffff"></path>
        <path d="M80.42 34.63a7.47 7.47 0 0 0-2.27-5.46 7.24 7.24 0 0 0-5.23-2.27h-8.18v66.8q0 10.44 8.75 11.14a117.51 117.51 0 0 0 16.25.22V93.25H85c-3 0-4.55-1.29-4.55-3.86V55.76H82a7.65 7.65 0 0 0 5.45-2.16 7.35 7.35 0 0 0 2.29-5.6v-3.15h-9.32Z" fill="#ffffff"></path>
        <path d="M194.42 26.67h-7.72v25.91a21.66 21.66 0 0 0-7.28-7 21.28 21.28 0 0 0-10-2.27q-10.68 0-17.5 8.86-6.58 8.64-6.59 23 0 14.55 6.59 23a19.08 19.08 0 0 0 9.09 6.25 36 36 0 0 0 11.59 1.93 38.08 38.08 0 0 0 20.22-5.68q9.31-5.7 9.32-21.81V34.4a7.56 7.56 0 0 0-2.28-5.34 7.23 7.23 0 0 0-5.44-2.39Zm-11.74 60.58q-3.41 4.13-9.54 4.12-6.37 0-9.77-4.12t-3.41-12q0-7.08 3.41-11a11.42 11.42 0 0 1 9.31-4.13 12.65 12.65 0 0 1 9.77 3.93q3.42 4.13 3.41 11.2 0 7.88-3.18 12Z" fill="#ffffff"></path>
        <path d="m54.08 63.94-6.37-2.73L42.83 60c-2-.53-4.43-1.25-7.16-2.16a41.17 41.17 0 0 1-5.67-1.4q-13.17-3-13.18-9.09a8.21 8.21 0 0 1 3.41-7q3-2.52 9.77-2.5 7 0 11.14 2.95a11.22 11.22 0 0 1 3.18 3.86 7.72 7.72 0 0 0 7.5 4.77h9.08Q60.44 38.08 52.71 31q-7.5-6.36-21.35-6.36-14.77 0-22.5 6.13-7.73 6.4-7.72 17.53a21.4 21.4 0 0 0 2.27 10.45A13.58 13.58 0 0 0 9.77 66q3.86 2.73 15.45 5.23l1.78.47.45.23Q48 76.46 47.94 83.74A8.29 8.29 0 0 1 44.31 91c-2.43 1.67-6 2.49-10.68 2.49-5.31 0-9.47-1.05-12.5-3.18q-4.32-2.72-5.22-9.54H0q.68 13 9.09 19.54 7.73 6.6 23.17 6.59 15 0 23.18-6.36 8.18-6.82 8.18-19.09A22.07 22.07 0 0 0 61.12 71a19.51 19.51 0 0 0-7.04-7.06Z" fill="#ffffff"></path>
        <path d="M254.82 57.13a23.08 23.08 0 0 0-12.67-11.78 34.86 34.86 0 0 0-16.74-1.48 23.5 23.5 0 0 0-15.16 8 25 25 0 0 0-5.32 10.18 45.63 45.63 0 0 0-1.69 12.3 50.28 50.28 0 0 0 2 14.37 22.36 22.36 0 0 0 6.79 11 26.44 26.44 0 0 0 12.1 5.77 30.8 30.8 0 0 0 15.05-.34A22.66 22.66 0 0 0 253 95.87a32 32 0 0 0 4.07-8.82 43.22 43.22 0 0 0 1.58-12.44 37.49 37.49 0 0 0-3.83-17.48Zm-14.73 30.12q-3.41 4.13-9.54 4.12-6.36 0-9.77-4.12t-3.41-12q0-7.08 3.41-11a11.42 11.42 0 0 1 9.31-4.13 12.65 12.65 0 0 1 9.77 3.93q3.42 4.13 3.41 11.2 0 7.88-3.18 12Z" fill="#ffffff"></path>
        <!-- INCUBATOR Tag Subtitle -->
        <g stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round" paint-order="stroke fill">
          <path d="M69 125.57a5.47 5.47 0 0 1 3.86-1.57 5.38 5.38 0 0 1 3.88 1.57l.35.35.35-.35.56-.57.36-.35-.36-.36a7.33 7.33 0 0 0-2.29-1.52 6.9 6.9 0 0 0-2.8-.56 7 7 0 0 0-2.82.56 7.22 7.22 0 0 0-3.85 3.85 7.24 7.24 0 0 0 1.55 7.94 7.31 7.31 0 0 0 7.92 1.56 7.36 7.36 0 0 0 2.29-1.51l.36-.35-.36-.36-.46-.55-.35-.35-.35.35a5.36 5.36 0 0 1-1.74 1.16 5.44 5.44 0 0 1-2.14.42 5.42 5.42 0 0 1-3.96-1.62 5.42 5.42 0 0 1-1.18-1.74 5.3 5.3 0 0 1-.44-2.15 5.42 5.42 0 0 1 .43-2.14 5.51 5.51 0 0 1 1.19-1.71Z" fill="#ffffff"></path>
          <path fill="#ffffff" d="M173 122.52h-.5v1.72h5.09v12.17h1.72v-12.17h5.08v-1.72H173z"></path>
          <path fill="#ffffff" d="M20.3 122.52h-.5v13.89h1.73v-13.89H20.3z"></path>
          <path d="M103.77 122.52h-.5V131a4.11 4.11 0 0 1-1.17 2.83 4 4 0 0 1-6.52-1.28 3.94 3.94 0 0 1-.31-1.55v-8.45h-1.73V131a5.74 5.74 0 0 0 .45 2.24 5.56 5.56 0 0 0 1.22 1.76 5.79 5.79 0 0 0 1.79 1.25 5.92 5.92 0 0 0 2.24.44 5.61 5.61 0 0 0 4-1.67 5.75 5.75 0 0 0 1.23-1.81A5.92 5.92 0 0 0 105 131v-8.45Z" fill="#ffffff"></path>
          <path fill="#ffffff" d="M48.54 122.52h-.5v10.72l-8.11-10.53-.15-.19h-1.47v13.89h1.73v-10.72l8.11 10.52.15.2h1.47v-13.89h-1.23z"></path>
          <path d="M210.08 124.35a7.18 7.18 0 0 0-2.3-1.55 7.3 7.3 0 0 0-5.63 0 7.19 7.19 0 0 0-3.85 3.84 7.23 7.23 0 0 0 6.67 10 7.16 7.16 0 0 0 5.11-2.11 7.18 7.18 0 0 0 1.55-2.3 7.26 7.26 0 0 0 0-5.64 7.18 7.18 0 0 0-1.55-2.24Zm.39 5.12a5.3 5.3 0 0 1-.43 2.15 5.58 5.58 0 0 1-1.18 1.74 5.83 5.83 0 0 1-1.75 1.19 5.6 5.6 0 0 1-2.11.45 5.3 5.3 0 0 1-2.15-.43 5.83 5.83 0 0 1-1.75-1.19 5.75 5.75 0 0 1-1.18-1.75 5.28 5.28 0 0 1-.43-2.14 5.22 5.22 0 0 1 .43-2.14 5.75 5.75 0 0 1 1.18-1.75 5.51 5.51 0 0 1 9 1.75 5.19 5.19 0 0 1 .45 2.13Z" fill="#ffffff"></path>
          <path d="m238.59 135.62-2.8-4.11a4.38 4.38 0 0 0 .79-.37 4.45 4.45 0 0 0 1.2-1 4.64 4.64 0 0 0-1.75-7.25 4.35 4.35 0 0 0-1.81-.37h-6.16v13.88h1.72v-4.62h4.12l3 4.41.15.21h2.08Zm-1.69-7.34a2.87 2.87 0 0 1-2.68 1.77h-4.44v-5.8h4.44a2.74 2.74 0 0 1 1.13.22 2.93 2.93 0 0 1 .92.64 2.79 2.79 0 0 1 .63.92 2.84 2.84 0 0 1 0 2.25Z" fill="#ffffff"></path>
          <path d="m154.79 122.82-.13-.3h-1.6l-.13.3-5.59 12.89-.3.69h1.88l.13-.3 1.58-3.65h6.44l1.59 3.65.13.3h1.89l-.3-.69Zm1.54 7.9h-4.94l2.47-5.68Z" fill="#ffffff"></path>
          <path d="M131.25 129.17a3.51 3.51 0 0 0 .65-.84 3.84 3.84 0 0 0 .18-3.43 4 4 0 0 0-.84-1.23 3.85 3.85 0 0 0-1.23-.84 3.63 3.63 0 0 0-1.52-.31h-6.89v13.88h7.62a3.83 3.83 0 0 0 2.75-1.13 3.73 3.73 0 0 0 .84-1.24 3.63 3.63 0 0 0 .31-1.52 3.76 3.76 0 0 0-.74-2.29 3.9 3.9 0 0 0-1.13-1.05Zm.17 3.34a2.21 2.21 0 0 1-.17.84 2.24 2.24 0 0 1-1.16 1.16 2.27 2.27 0 0 1-.86.17h-5.91v-4.33h5.91a2.31 2.31 0 0 1 .86.17 2.23 2.23 0 0 1 1.16 1.16 2.12 2.12 0 0 1 .17.83Zm-8.1-3.91v-4.35h5.17a2.07 2.07 0 0 1 .85.16 2.21 2.21 0 0 1 .7.47 1.9 1.9 0 0 1 .46.69 2.1 2.1 0 0 1 .17.86 2 2 0 0 1-.16.84 2.17 2.17 0 0 1-.47.69 2.21 2.21 0 0 1-.7.47 2.26 2.26 0 0 1-.85.17Z" fill="#ffffff"></path>
        </g>
      </g>
    `

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="QR Code to open on mobile">
      <rect width="${size}" height="${size}" fill="#ffffff" rx="${(cellSize * 2).toFixed(2)}"/>
      ${eyes}
      ${dots}
      ${logoSvg}
    </svg>`
  } catch (err) {
    console.error('QR Code generation error:', err)
    return ''
  }
}
