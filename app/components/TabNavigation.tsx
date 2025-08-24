"use client"

import { CheckCircle, History, Info } from "lucide-react"

interface TabNavigationProps {
  activeTab: "check" | "history" | "info"
  onTabChange: (tab: "check" | "history" | "info") => void
}

const tabs = [
  {
    id: "check",
    name: "Check",
    icon: CheckCircle,
    description: "Analisis Website"
  },
  {
    id: "history",
    name: "History",
    icon: History,
    description: "Riwayat Analisis"
  },
  {
    id: "info",
    name: "Info",
    icon: Info,
    description: "Tentang Platform"
  }
]

export default function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
  return (
    <div className="bg-theme-card p-2 rounded-2xl border border-theme shadow-lg">
      <div className="flex gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id as "check" | "history" | "info")}
              className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-xl transition-all duration-300 ${
                isActive
                  ? 'bg-accent-primary text-white shadow-lg scale-105'
                  : 'text-theme-secondary hover:text-theme hover:bg-theme-surface'
              }`}
            >
              <Icon className={`w-6 h-6 ${isActive ? 'text-white' : 'text-current'}`} />
              <div className="text-center">
                <div className={`font-bold text-lg ${isActive ? 'text-white' : 'text-current'}`}>
                  {tab.name}
                </div>
                <div className={`text-xs ${isActive ? 'text-white/80' : 'text-current/70'}`}>
                  {tab.description}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
} 