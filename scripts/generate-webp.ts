// SVG → webp 转换脚本
// 使用 sharp 库将 SVG 棋子素材转为 webp
// 运行方式: npm run generate-webp

import sharp from 'sharp'
import fs from 'fs'
import path from 'path'

const ANIMALS = ['rat', 'cat', 'dog', 'wolf', 'leopard', 'tiger', 'lion', 'elephant'] as const
const SIDES = ['red', 'blue'] as const

const SIDE_COLORS = {
  red: { primary: '#e74c3c', secondary: '#c0392b' },
  blue: { primary: '#3498db', secondary: '#2980b9' },
}

const ANIMAL_LABELS: Record<string, string> = {
  rat: '鼠', cat: '猫', dog: '狗', wolf: '狼',
  leopard: '豹', tiger: '虎', lion: '狮', elephant: '象',
}

const RANK: Record<string, number> = {
  rat: 1, cat: 2, dog: 3, wolf: 4, leopard: 5, tiger: 6, lion: 7, elephant: 8,
}

function generateSVG(animal: string, side: 'red' | 'blue'): string {
  const colors = SIDE_COLORS[side]
  const label = ANIMAL_LABELS[animal]
  const rank = RANK[animal]
  const stars = '★'.repeat(Math.min(rank, 4))

  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <defs>
      <radialGradient id="bg" cx="50%" cy="40%" r="50%">
        <stop offset="0%" stop-color="${colors.primary}" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="${colors.secondary}" stop-opacity="1"/>
      </radialGradient>
    </defs>
    <circle cx="100" cy="105" r="85" fill="rgba(0,0,0,0.3)"/>
    <circle cx="100" cy="100" r="85" fill="url(#bg)" stroke="white" stroke-width="4"/>
    <circle cx="100" cy="100" r="70" fill="none" stroke="white" stroke-width="1" stroke-opacity="0.3"/>
    <text x="100" y="95" text-anchor="middle" dominant-baseline="middle" fill="white" font-size="70" font-weight="bold" font-family="serif">${label}</text>
    <text x="100" y="145" text-anchor="middle" dominant-baseline="middle" fill="white" font-size="28" opacity="0.7">${stars}</text>
  </svg>`
}

async function main() {
  const outputDir = path.resolve('public/assets')
  fs.mkdirSync(outputDir, { recursive: true })

  for (const side of SIDES) {
    for (const animal of ANIMALS) {
      const svg = generateSVG(animal, side)
      const outputPath = path.join(outputDir, `${side}_${animal}.webp`)

      await sharp(Buffer.from(svg))
        .resize(200, 200)
        .webp({ quality: 90 })
        .toFile(outputPath)

      console.log(`✅ ${outputPath}`)
    }
  }

  console.log('\n🎉 所有棋子素材已生成')
}

main().catch(console.error)
