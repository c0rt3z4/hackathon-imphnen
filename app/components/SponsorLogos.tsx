"use client"

import { useEffect, useState } from "react"

interface Sponsor {
  id: number
  name: string
  color: string
}

const sponsors: Sponsor[] = [
  {
    id: 1,
    name: "Unli.dev",
    color: "from-blue-500 to-cyan-500"
  },
  {
    id: 2,
    name: "Imphnen",
    color: "from-purple-500 to-pink-500"
  },
  {
    id: 3,
    name: "Lunos.tech",
    color: "from-green-500 to-emerald-500"
  },
  {
    id: 4,
    name: "Mailry.co",
    color: "from-orange-500 to-red-500"
  }
]

export default function SponsorLogos() {
  const [scrollPosition, setScrollPosition] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setScrollPosition((prev) => (prev + 0.5) % 100)
    }, 100)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="py-16 bg-gradient-to-b from-theme-surface/50 to-transparent">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-theme mb-4">Sponsor & Partner</h2>
        <p className="text-theme-secondary text-lg">
          Kami berterima kasih kepada sponsor dan partner kami
        </p>
      </div>

      <div className="relative h-32 overflow-hidden">
        <div 
          className="flex items-center gap-16 absolute top-0 left-0 transition-transform duration-3000 ease-linear"
          style={{
            transform: `translateX(-${scrollPosition}%)`,
            width: `${sponsors.length * 300}px`
          }}
        >
          {sponsors.map((sponsor) => (
            <div
              key={sponsor.id}
              className="flex items-center justify-center min-w-[200px] h-24 bg-theme-card border border-theme rounded-xl p-6 hover:shadow-2xl transition-all duration-500 hover:scale-110 group"
            >
              <div className="text-center">
                <div className={`text-2xl font-black bg-gradient-to-r ${sponsor.color} bg-clip-text text-transparent tracking-wider group-hover:scale-110 transition-transform duration-300`}>
                  {sponsor.name}
                </div>
              </div>
            </div>
          ))}
          
          {sponsors.map((sponsor) => (
            <div
              key={`${sponsor.id}-duplicate`}
              className="flex items-center justify-center min-w-[200px] h-24 bg-theme-card border border-theme rounded-xl p-6 hover:shadow-2xl transition-all duration-500 hover:scale-110 group"
            >
              <div className="text-center">
                <div className={`text-2xl font-black bg-gradient-to-r ${sponsor.color} bg-clip-text text-transparent tracking-wider group-hover:scale-110 transition-transform duration-300`}>
                  {sponsor.name}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
} 