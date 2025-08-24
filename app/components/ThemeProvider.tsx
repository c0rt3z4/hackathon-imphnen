"use client"

import { createContext, useContext, useEffect, useState } from 'react'

type Theme = 'light' | 'dark' | 'default'
type AccentColor = 'blue' | 'green' | 'purple' | 'orange' | 'red'

interface ThemeContextType {
  theme: Theme
  accentColor: AccentColor
  setTheme: (theme: Theme) => void
  setAccentColor: (color: AccentColor) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('default')
  const [accentColor, setAccentColorState] = useState<AccentColor>('blue')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    
    const savedTheme = localStorage.getItem('cyber-detector-theme') as Theme
    const savedAccentColor = localStorage.getItem('cyber-detector-accent-color') as AccentColor
    
    if (savedTheme) {
      setThemeState(savedTheme)
    }
    
    if (savedAccentColor) {
      setAccentColorState(savedAccentColor)
    }
    
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    
    localStorage.setItem('cyber-detector-theme', theme)
    
    
    document.documentElement.setAttribute('data-theme', theme)
    
    
    const root = document.documentElement
    root.style.setProperty('--theme', theme)
  }, [theme, mounted])

  useEffect(() => {
    if (!mounted) return

    
    localStorage.setItem('cyber-detector-accent-color', accentColor)
    
    
    const root = document.documentElement
    const accentColors = {
      blue: {
        primary: '#3b82f6',
        secondary: '#1d4ed8',
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444'
      },
      green: {
        primary: '#10b981',
        secondary: '#059669',
        success: '#059669',
        warning: '#f59e0b',
        danger: '#ef4444'
      },
      purple: {
        primary: '#8b5cf6',
        secondary: '#7c3aed',
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444'
      },
      orange: {
        primary: '#f97316',
        secondary: '#ea580c',
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444'
      },
      red: {
        primary: '#ef4444',
        secondary: '#dc2626',
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#dc2626'
      }
    }

    const colors = accentColors[accentColor]
    Object.entries(colors).forEach(([key, value]) => {
      root.style.setProperty(`--accent-${key}`, value)
    })
  }, [accentColor, mounted])

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme)
  }

  const setAccentColor = (newColor: AccentColor) => {
    setAccentColorState(newColor)
  }

  const toggleTheme = () => {
    
    setThemeState(prev => {
      if (prev === 'default') return 'light'
      if (prev === 'light') return 'dark'
      return 'default'
    })
  }

  if (!mounted) {
    return null
  }

  return (
    <ThemeContext.Provider value={{
      theme,
      accentColor,
      setTheme,
      setAccentColor,
      toggleTheme
    }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
} 