import { useEffect, useRef } from 'react'

export default function usePolling(
  callback,
  intervalMs = 10000,
  enabled = true,
  options = {},
) {
  const syncStorageWhenHidden = Boolean(options?.syncStorageWhenHidden)
  const savedCallback = useRef(callback)

  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    if (!enabled) return undefined

    let timerId = null

    function start() {
      stop()
      if (document.visibilityState === 'visible') {
        timerId = window.setInterval(() => {
          savedCallback.current()
        }, intervalMs)
      }
    }

    function stop() {
      if (timerId !== null) {
        window.clearInterval(timerId)
        timerId = null
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        savedCallback.current()
        start()
      } else {
        stop()
      }
    }

    function handleWindowFocus() {
      if (document.visibilityState === 'visible') {
        savedCallback.current()
      }
    }

    function handleStorage(event) {
      if (!syncStorageWhenHidden && document.visibilityState !== 'visible') return
      if (event.key === null || String(event.key).startsWith('smartcampus-')) {
        savedCallback.current()
      }
    }

    start()
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', handleWindowFocus)
    window.addEventListener('storage', handleStorage)

    return () => {
      stop()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', handleWindowFocus)
      window.removeEventListener('storage', handleStorage)
    }
  }, [intervalMs, enabled, syncStorageWhenHidden])
}
