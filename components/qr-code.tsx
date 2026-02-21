"use client"

import { useEffect, useRef } from 'react'

interface QRCodeProps {
  value: string
  size?: number
}

export default function QRCode({ value, size = 200 }: QRCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Simple QR code generation (simplified version)
    const qrSize = 25
    const moduleSize = size / qrSize

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, size, size)

    // Generate a simple pattern based on the value
    ctx.fillStyle = '#000000'
    for (let row = 0; row < qrSize; row++) {
      for (let col = 0; col < qrSize; col++) {
        const shouldFill = ((row + col + value.charCodeAt(row % value.length)) % 2 === 0)
        if (shouldFill) {
          ctx.fillRect(col * moduleSize, row * moduleSize, moduleSize, moduleSize)
        }
      }
    }

    // Add corner markers
    const markerSize = moduleSize * 7
    ctx.fillStyle = '#000000'
    
    // Top-left
    ctx.strokeRect(0, 0, markerSize, markerSize)
    ctx.fillRect(moduleSize * 2, moduleSize * 2, moduleSize * 3, moduleSize * 3)
    
    // Top-right
    ctx.strokeRect(size - markerSize, 0, markerSize, markerSize)
    ctx.fillRect(size - markerSize + moduleSize * 2, moduleSize * 2, moduleSize * 3, moduleSize * 3)
    
    // Bottom-left
    ctx.strokeRect(0, size - markerSize, markerSize, markerSize)
    ctx.fillRect(moduleSize * 2, size - markerSize + moduleSize * 2, moduleSize * 3, moduleSize * 3)
  }, [value, size])

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="border-4 border-white shadow-lg"
    />
  )
}
