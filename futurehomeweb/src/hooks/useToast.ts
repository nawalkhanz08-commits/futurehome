import { useState, useCallback } from 'react'

interface Toast {
  id: string
  title: string
  description?: string
  variant?: 'default' | 'destructive' | 'success'
}

interface ToastOptions {
  title: string
  description?: string
  variant?: 'default' | 'destructive' | 'success'
  duration?: number
}

// Simple toast state management (without a provider for simplicity)
let toastListeners: Array<(toast: Toast) => void> = []

export function toast(options: ToastOptions) {
  const id = Math.random().toString(36).slice(2)
  const newToast: Toast = {
    id,
    title: options.title,
    description: options.description,
    variant: options.variant ?? 'default',
  }
  toastListeners.forEach((listener) => listener(newToast))
  return id
}

export function useToastListener(callback: (toast: Toast) => void) {
  toastListeners.push(callback)
  return () => {
    toastListeners = toastListeners.filter((l) => l !== callback)
  }
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((newToast: Toast) => {
    setToasts((prev) => [...prev, newToast])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id))
    }, 5000)
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return { toasts, addToast, removeToast, toast }
}
