import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { KeepAwake } from '@capacitor-community/keep-awake'
import { App as CapacitorApp } from '@capacitor/app'

let webWakeLock: WakeLockSentinel | null = null

export async function syncStatusBarTheme(isDarkMode: boolean): Promise<void> {
  const themeMeta = document.querySelector('meta[name="theme-color"]')
  if (themeMeta) {
    themeMeta.setAttribute('content', isDarkMode ? '#0F172A' : '#F8FAFC')
  }

  if (!Capacitor.isNativePlatform()) return

  try {
    await StatusBar.setStyle({
      style: isDarkMode ? Style.Dark : Style.Light
    })
    await StatusBar.setBackgroundColor({
      color: isDarkMode ? '#0F172A' : '#F8FAFC'
    })
  } catch (error) {
    console.warn('StatusBar sync unavailable:', error)
  }
}

export async function setScreenKeepAwake(shouldKeepAwake: boolean): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      if (shouldKeepAwake) {
        await KeepAwake.keepAwake()
      } else {
        await KeepAwake.allowSleep()
      }
      return
    } catch (error) {
      console.warn('KeepAwake plugin error:', error)
    }
  }

  if (typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
    try {
      if (shouldKeepAwake && !webWakeLock) {
        webWakeLock = await navigator.wakeLock.request('screen')
        webWakeLock.addEventListener('release', () => {
          webWakeLock = null
        })
      } else if (!shouldKeepAwake && webWakeLock) {
        await webWakeLock.release()
        webWakeLock = null
      }
    } catch (error) {
      console.warn('Web WakeLock error:', error)
    }
  }
}

export function registerAndroidBackHandler(onBack: () => boolean): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => undefined
  }

  const listenerPromise = CapacitorApp.addListener('backButton', ({ canGoBack }) => {
    const handled = onBack()
    if (!handled && !canGoBack) {
      void CapacitorApp.exitApp()
    }
  })

  return () => {
    void listenerPromise.then((handle) => handle.remove())
  }
}
