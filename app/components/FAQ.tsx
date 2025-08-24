"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react"

interface FAQItem {
  question: string
  answer: string
  category: string
}

const faqData: FAQItem[] = [
  {
    question: "Apa itu GarudaShield?",
    answer: "GarudaShield adalah platform keamanan siber yang dirancang khusus untuk mendeteksi website mencurigakan dan aktivitas kriminal online. Platform ini menggunakan teknologi AI canggih untuk menganalisis konten website secara real-time.",
    category: "Umum"
  },
  {
    question: "Bagaimana cara kerja analisis website?",
    answer: "Sistem kami menggunakan kombinasi web crawling, analisis konten, dan AI untuk memeriksa website. Proses dimulai dengan mengambil konten website, kemudian menganalisis teks, link, script, dan metadata untuk mendeteksi indikator keamanan.",
    category: "Teknis"
  },
  {
    question: "Apa saja kategori ancaman yang dideteksi?",
    answer: "Kami mendeteksi berbagai kategori ancaman termasuk phishing, malware, scam, perjudian online, konten dewasa, kekerasan, narkoba, terorisme, penipuan, dan spam. Setiap kategori dianalisis dengan algoritma khusus.",
    category: "Keamanan"
  },
  {
    question: "Apakah data website saya aman?",
    answer: "Ya, semua data yang dianalisis dienkripsi dan disimpan dengan aman. Kami tidak membagikan informasi pribadi atau data sensitif kepada pihak ketiga. Keamanan data adalah prioritas utama kami.",
    category: "Privasi"
  },
  {
    question: "Berapa lama waktu yang dibutuhkan untuk analisis?",
    answer: "Waktu analisis bervariasi tergantung kompleksitas website, biasanya antara 30 detik hingga 2 menit. Website sederhana akan selesai lebih cepat, sementara website kompleks membutuhkan waktu lebih lama untuk analisis mendalam.",
    category: "Teknis"
  },
  {
    question: "Bisakah saya melihat riwayat analisis sebelumnya?",
    answer: "Ya, semua analisis disimpan dalam riwayat yang dapat diakses melalui tab History. Anda dapat melihat, mencari, dan mengelola semua hasil analisis sebelumnya, serta mengirim laporan via email.",
    category: "Fitur"
  },
  {
    question: "Apakah ada batasan jumlah analisis?",
    answer: "Saat ini tidak ada batasan jumlah analisis yang dapat dilakukan. Anda dapat menganalisis website sebanyak yang diperlukan untuk memastikan keamanan digital Anda.",
    category: "Fitur"
  },
  {
    question: "Bagaimana cara mengirim laporan via email?",
    answer: "Setelah analisis selesai, klik tombol 'Send Report' pada hasil analisis atau di halaman riwayat. Masukkan alamat email Anda dan laporan lengkap akan dikirim ke inbox email Anda.",
    category: "Fitur"
  },
  {
    question: "Apakah platform ini mendukung bahasa Indonesia?",
    answer: "Ya, platform ini dirancang khusus untuk hackathon kemerdekaan Indonesia dan mendukung bahasa Indonesia sebagai bahasa utama. AI analysis juga dapat memberikan hasil dalam bahasa Indonesia yang mudah dipahami.",
    category: "Umum"
  },
  {
    question: "Bagaimana jika website yang dianalisis aman?",
    answer: "Jika website dinyatakan aman, Anda akan menerima skor risiko rendah dan indikator keamanan positif. Ini membantu memverifikasi bahwa website yang Anda kunjungi tidak menimbulkan ancaman.",
    category: "Keamanan"
  }
]

export default function FAQ() {
  const [openItems, setOpenItems] = useState<number[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua")

  const categories = ["Semua", ...Array.from(new Set(faqData.map(item => item.category)))]

  const filteredFAQ = selectedCategory === "Semua" 
    ? faqData 
    : faqData.filter(item => item.category === selectedCategory)

  const toggleItem = (index: number) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    )
  }

  return (
    <div className="bg-theme-card border border-theme rounded-xl p-6 shadow-lg">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <HelpCircle className="w-8 h-8 text-accent-primary" />
          <h2 className="text-3xl font-bold text-theme">Pertanyaan yang Sering Diajukan</h2>
        </div>
        <p className="text-theme-secondary text-lg">Temukan jawaban untuk pertanyaan umum seputar GarudaShield</p>
      </div>

            <div className="flex flex-wrap justify-center gap-3 mb-8">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
              selectedCategory === category
                ? 'bg-accent-primary text-white shadow-lg'
                : 'bg-theme-surface text-theme border border-theme hover:bg-theme-card'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

            <div className="space-y-4">
        {filteredFAQ.map((item, index) => (
          <div key={index} className="border border-theme rounded-lg overflow-hidden">
            <button
              onClick={() => toggleItem(index)}
              className="w-full px-6 py-4 text-left bg-theme-surface hover:bg-theme-card transition-colors duration-200 flex items-center justify-between"
            >
              <span className="font-medium text-theme pr-4">{item.question}</span>
              {openItems.includes(index) ? (
                <ChevronUp className="w-5 h-5 text-accent-primary flex-shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-accent-primary flex-shrink-0" />
              )}
            </button>
            
            {openItems.includes(index) && (
              <div className="px-6 py-4 bg-theme-card border-t border-theme">
                <p className="text-theme-secondary leading-relaxed">{item.answer}</p>
                <div className="mt-3">
                  <span className="inline-block px-3 py-1 bg-theme-surface text-accent-primary text-xs font-medium rounded-full border border-theme">
                    {item.category}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

            <div className="mt-8 text-center p-6 bg-theme-surface border border-theme rounded-lg hover:border-accent-primary/50 transition-all duration-300">
        <h3 className="font-semibold text-theme mb-2">Masih punya pertanyaan?</h3>
        <p className="text-theme-secondary mb-3">
          Jika pertanyaan Anda tidak terjawab di atas, jangan ragu untuk menghubungi tim support kami.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <span className="text-sm text-theme-secondary">
            📧 contact@lunox.io
          </span>
          <span className="text-sm text-theme-secondary">
            📱 +62 8123-4567-8910
          </span>
        </div>
      </div>
    </div>
  )
} 