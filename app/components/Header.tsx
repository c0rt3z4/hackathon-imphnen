"use client"

import { useState } from "react"
import { Menu, Sun, Moon, Palette } from "lucide-react"
import { useTheme } from "./ThemeProvider"
import MobileMenuPopup from "./MobileMenuPopup"

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { theme, setTheme, accentColor, setAccentColor } = useTheme()

  const getThemeIcon = () => {
    switch (theme) {
      case 'light': return <Sun className="w-5 h-5" />
      case 'dark': return <Moon className="w-5 h-5" />
      default: return <Palette className="w-5 h-5" />
    }
  }

  const getThemeName = () => {
    switch (theme) {
      case 'light': return 'Terang'
      case 'dark': return 'Gelap'
      default: return 'Default'
    }
  }

  return (
    <header className="bg-theme-card border-b border-theme sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-3">
            <div className="flex items-center">
              <span className="text-2xl font-extrabold text-accent-primary tracking-tight" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                GarudaShield
              </span>
            </div>
          </div>

                    <nav className="hidden md:flex items-center space-x-8">
            <a href="#home" className="text-theme hover:text-accent-primary transition-colors font-medium">
              Beranda
            </a>
            <a href="#features" className="text-theme hover:text-accent-primary transition-colors font-medium">
              Fitur
            </a>
            <a href="#about" className="text-theme hover:text-accent-primary transition-colors font-medium">
              Tentang
            </a>
            <a href="#contact" className="text-theme hover:text-accent-primary transition-colors font-medium">
              Kontak
            </a>
          </nav>

                    <div className="hidden md:flex items-center space-x-4">
                        <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : theme === 'dark' ? 'default' : 'light')}
              className="p-2 rounded-lg bg-theme-surface border border-theme hover:bg-theme-card transition-colors duration-200"
              title={`Tema: ${getThemeName()}`}
            >
              {getThemeIcon()}
            </button>

                        <div className="flex items-center space-x-2">
              <button
                onClick={() => setAccentColor('blue')}
                className={`w-6 h-6 rounded-full border transition-all duration-200 ${
                  accentColor === 'blue' ? 'border-theme scale-110 shadow-md' : 'border-transparent hover:border-theme-secondary'
                }`}
                style={{ backgroundColor: '#3b82f6' }}
                title="Biru"
              />
              <button
                onClick={() => setAccentColor('green')}
                className={`w-6 h-6 rounded-full border transition-all duration-200 ${
                  accentColor === 'green' ? 'border-theme scale-110 shadow-md' : 'border-transparent hover:border-theme-secondary'
                }`}
                style={{ backgroundColor: '#10b981' }}
                title="Hijau"
              />
              <button
                onClick={() => setAccentColor('purple')}
                className={`w-6 h-6 rounded-full border transition-all duration-200 ${
                  accentColor === 'purple' ? 'border-theme scale-110 shadow-md' : 'border-transparent hover:border-theme-secondary'
                }`}
                style={{ backgroundColor: '#8b5cf6' }}
                title="Ungu"
              />
              <button
                onClick={() => setAccentColor('orange')}
                className={`w-6 h-6 rounded-full border transition-all duration-200 ${
                  accentColor === 'orange' ? 'border-theme scale-110 shadow-md' : 'border-transparent hover:border-theme-secondary'
                }`}
                style={{ backgroundColor: '#f59e0b' }}
                title="Oranye"
              />
            </div>
          </div>

                    <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden p-2 rounded-lg bg-theme-surface border border-theme hover:bg-theme-card transition-colors duration-200"
          >
            <Menu className="w-5 h-5 text-theme" />
          </button>
        </div>
      </div>

            <MobileMenuPopup
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </header>
  )
} 