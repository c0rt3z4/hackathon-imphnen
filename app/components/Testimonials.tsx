"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight, Star, Quote } from "lucide-react"
import Image from "next/image"

interface Testimonial {
  id: number
  name: string
  role: string
  company: string
  content: string
  rating: number
  avatar: string
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Satoshi Nakamoto",
    role: "Bitcoin Engginer & Creator",
    company: "SarangWalet Encryot",
    content: "GarudaShield memberikan analisis keamanan website yang sangat akurat dan detail. Platform ini sangat membantu tim kami dalam mendeteksi ancaman siber secara real-time.",
    rating: 5,
    avatar: "https://h.uguu.se/eLmuCygx.jpeg"
  },
  {
    id: 2,
    name: "Ciph3r",
    role: "Hacker Profesional",
    company: "HaloDev",
    content: "Web ini sangat berguna bagi Hacker seperti saya.",
    rating: 5,
    avatar: "https://o.uguu.se/eUGkmPBs.jpeg"
  },
  {
    id: 3,
    name: "DeathSec",
    role: "Hacker Profesional",
    company: "KokCyber",
    content: "Akurasi deteksi yang tinggi dan laporan yang komprehensif. GarudaShield membantu kami melindungi infrastruktur digital dari berbagai ancaman.",
    rating: 5,
    avatar: "https://n.uguu.se/GDahjLrL.jpeg"
  },
  {
    id: 4,
    name: "Joe Goldberg",
    role: "Cybersecurity Consultant",
    company: "L.D.S",
    content: "Platform yang sangat reliable untuk analisis keamanan website. Integrasi AI dan ML memberikan hasil yang konsisten dan dapat dipercaya.",
    rating: 5,
    avatar: "https://n.uguu.se/YHuPpaRg.jpeg"
  },
  {
    id: 5,
    name: "Elliot",
    role: "Security Engginer",
    company: "Hardsoft ICS",
    content: "GarudaShield adalah solusi keamanan siber terbaik yang pernah saya gunakan. Interface yang intuitif dan fitur yang lengkap.",
    rating: 5,
    avatar: "https://d.uguu.se/UOGyFUOM.jpeg"
  }
]

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  const goToTestimonial = (index: number) => {
    setCurrentIndex(index)
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ))
  }

  return (
    <div className="py-16 bg-gradient-to-b from-theme-surface/30 to-transparent">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-theme mb-4">Testimoni Pengguna</h2>
        <p className="text-theme-secondary text-lg">
          Dengar langsung dari Pengguna yang menggunakan GarudaShield
        </p>
      </div>

      <div className="max-w-4xl mx-auto relative">
        <div className="bg-theme-card border border-theme rounded-2xl p-8 shadow-xl">
          <div className="flex items-center justify-center mb-6">
            <Quote className="w-12 h-12 text-accent-primary/30" />
          </div>

          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              {renderStars(testimonials[currentIndex].rating)}
            </div>
            <p className="text-lg text-theme leading-relaxed italic">
              "{testimonials[currentIndex].content}"
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full overflow-hidden border-2 border-accent-primary/20">
              <Image
                src={testimonials[currentIndex].avatar}
                alt={testimonials[currentIndex].name}
                width={64}
                height={64}
                className="w-full h-full object-cover"
              />
            </div>
            <h3 className="font-bold text-theme text-lg">
              {testimonials[currentIndex].name}
            </h3>
            <p className="text-accent-primary font-medium">
              {testimonials[currentIndex].role}
            </p>
            <p className="text-theme-secondary text-sm">
              {testimonials[currentIndex].company}
            </p>
          </div>
        </div>

        <button
          onClick={prevTestimonial}
          className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 bg-theme-card border border-theme rounded-full p-3 hover:bg-theme-surface transition-all duration-200 shadow-lg hover:scale-110"
        >
          <ChevronLeft className="w-6 h-6 text-theme" />
        </button>

        <button
          onClick={nextTestimonial}
          className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 bg-theme-card border border-theme rounded-full p-3 hover:bg-theme-surface transition-all duration-200 shadow-lg hover:scale-110"
        >
          <ChevronRight className="w-6 h-6 text-theme" />
        </button>
      </div>

      <div className="flex justify-center mt-8 gap-2">
        {testimonials.map((_, index) => (
          <button
            key={index}
            onClick={() => goToTestimonial(index)}
            className={`w-3 h-3 rounded-full transition-all duration-200 ${
              index === currentIndex
                ? 'bg-accent-primary scale-125'
                : 'bg-theme-secondary hover:bg-theme'
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-4xl mx-auto">
        <div className="text-center p-6 bg-theme-surface border border-theme rounded-xl hover:border-accent-primary/50 transition-all duration-300 hover:scale-105">
          <div className="text-3xl font-bold text-accent-primary mb-2">98%</div>
          <div className="text-theme font-medium">Akurasi Deteksi</div>
          <div className="text-theme-secondary text-sm">Tingkat akurasi dalam mendeteksi ancaman</div>
        </div>
        
        <div className="text-center p-6 bg-theme-surface border border-theme rounded-xl hover:border-accent-primary/50 transition-all duration-300 hover:scale-105">
          <div className="text-3xl font-bold text-accent-primary mb-2">10K+</div>
          <div className="text-theme font-medium">Website Dianalisis</div>
          <div className="text-theme-secondary text-sm">Total website yang telah dianalisis</div>
        </div>
        
        <div className="text-center p-6 bg-theme-surface border border-theme rounded-xl hover:border-accent-primary/50 transition-all duration-300 hover:scale-105">
          <div className="text-3xl font-bold text-accent-primary mb-2">4.9/5</div>
          <div className="text-theme font-medium">Rating Pengguna</div>
          <div className="text-theme-secondary text-sm">Rata-rata rating dari pengguna aktif</div>
        </div>
      </div>
    </div>
  )
} 