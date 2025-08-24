"use client"

import { X, Sun, Moon, Palette } from "lucide-react"
import { useTheme } from "./ThemeProvider"

interface MobileMenuPopupProps {
  isOpen: boolean
  onClose: () => void
}

export default function MobileMenuPopup({ isOpen, onClose }: MobileMenuPopupProps) {
  const { theme, setTheme, accentColor, setAccentColor } = useTheme()

  if (!isOpen) return null

  const getThemeIcon = (themeName: string) => {
    switch (themeName) {
      case 'light': return <Sun className="w-5 h-5" />
      case 'dark': return <Moon className="w-5 h-5" />
      default: return <Palette className="w-5 h-5" />
    }
  }

  const getThemeName = (themeName: string) => {
    switch (themeName) {
      case 'light': return 'Terang'
      case 'dark': return 'Gelap'
      default: return 'Default'
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 md:hidden">
      <div className="absolute right-0 top-0 h-full w-full max-w-sm bg-theme-card border-l border-theme shadow-2xl flex flex-col">
        <div className="flex-shrink-0 p-4 border-b border-theme">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-theme">Menu</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-theme-surface rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-theme" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-4 space-y-6">
            
            <div>
              <h3 className="text-sm font-semibold text-theme-secondary mb-3 uppercase tracking-wide">Navigasi</h3>
              <nav className="space-y-2">
                <a
                  href="#home"
                  onClick={onClose}
                  className="block p-3 text-theme hover:bg-theme-surface rounded-lg transition-colors font-medium"
                >
                  Beranda
                </a>
                <a
                  href="#features"
                  onClick={onClose}
                  className="block p-3 text-theme hover:bg-theme-surface rounded-lg transition-colors font-medium"
                >
                  Fitur
                </a>
                <a
                  href="#about"
                  onClick={onClose}
                  className="block p-3 text-theme hover:bg-theme-surface rounded-lg transition-colors font-medium"
                >
                  Tentang
                </a>
                <a
                  href="#contact"
                  onClick={onClose}
                  className="block p-3 text-theme hover:bg-theme-surface rounded-lg transition-colors font-medium"
                >
                  Kontak
                </a>
              </nav>
            </div>

            
            <div>
              <h3 className="text-sm font-semibold text-theme-secondary mb-3 uppercase tracking-wide">Pilih Tema</h3>
              <div className="space-y-2">
                {(['light', 'dark', 'default'] as const).map((themeOption) => (
                  <button
                    key={themeOption}
                    onClick={() => setTheme(themeOption)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all duration-200 ${
                      theme === themeOption
                        ? 'bg-accent-primary text-white border-accent-primary'
                        : 'bg-theme-surface text-theme border-theme hover:bg-theme-card'
                    }`}
                  >
                    {getThemeIcon(themeOption)}
                    <span className="font-medium">{getThemeName(themeOption)}</span>
                  </button>
                ))}
              </div>
            </div>

            
            <div>
              <h3 className="text-sm font-semibold text-theme-secondary mb-3 uppercase tracking-wide">Warna Aksen</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setAccentColor('blue')}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                    accentColor === 'blue' ? 'border-theme scale-105' : 'border-theme-secondary'
                  }`}
                  style={{ backgroundColor: '#3b82f6' }}
                >
                  <span className="text-white font-medium text-sm">Biru</span>
                </button>
                <button
                  onClick={() => setAccentColor('green')}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                    accentColor === 'green' ? 'border-theme scale-105' : 'border-theme-secondary'
                  }`}
                  style={{ backgroundColor: '#10b981' }}
                >
                  <span className="text-white font-medium text-sm">Hijau</span>
                </button>
                <button
                  onClick={() => setAccentColor('purple')}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                    accentColor === 'purple' ? 'border-theme scale-105' : 'border-theme-secondary'
                  }`}
                  style={{ backgroundColor: '#8b5cf6' }}
                >
                  <span className="text-white font-medium text-sm">Ungu</span>
                </button>
                <button
                  onClick={() => setAccentColor('orange')}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                    accentColor === 'orange' ? 'border-theme scale-105' : 'border-theme-secondary'
                  }`}
                  style={{ backgroundColor: '#f59e0b' }}
                >
                  <span className="text-white font-medium text-sm">Oranye</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 