import { useEffect } from 'react'

interface ToastProps {
  message: string
  type: 'success' | 'info' | 'warning'
  onDismiss: () => void
  duration?: number
}

const typeClasses: Record<ToastProps['type'], string> = {
  success: 'bg-green-500 text-white',
  info: 'bg-blue-500 text-white',
  warning: 'bg-yellow-500 text-gray-900',
}

export function Toast({ message, type, onDismiss, duration = 3000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, duration)
    return () => clearTimeout(timer)
  }, [onDismiss, duration])

  return (
    <div
      className={[
        'fixed bottom-4 right-4 z-50',
        'flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg',
        'max-w-sm w-full sm:w-auto',
        'transition-all duration-200',
        typeClasses[type],
      ].join(' ')}
    >
      <span className="flex-1 text-sm font-medium">{message}</span>
      <button
        onClick={onDismiss}
        className="ml-2 text-current opacity-70 hover:opacity-100 transition-opacity"
        aria-label="Dismiss"
      >
        ✕
      </button>
    </div>
  )
}
