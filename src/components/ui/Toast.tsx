'use client'

import { useEffect } from 'react'

interface ToastProps {
  message: string
  type: 'success' | 'error'
  onClose: () => void
}

export default function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [onClose])

  const colorClasses =
    type === 'success'
      ? 'bg-green-600 text-white'
      : 'bg-red-600 text-white'

  const icon = type === 'success' ? '✓' : '✕'

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`fixed right-4 top-4 z-50 flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg ${colorClasses} animate-fade-in max-w-sm`}
    >
      <span className="text-lg font-bold" aria-hidden="true">{icon}</span>
      <p className="text-sm font-medium">{message}</p>
      <button
        onClick={onClose}
        aria-label="알림 닫기"
        className="ml-auto text-white/80 hover:text-white transition-colors"
      >
        ✕
      </button>
    </div>
  )
}
