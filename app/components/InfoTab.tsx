"use client"

import { useState } from "react"
import { Shield, CheckCircle, Zap, Lock, Server, Bug, Mail, Target, Award, Users, Building2, Mail as MailIcon, Info, Settings, Cpu, Phone } from "lucide-react"

type SubTab = "tentang" | "fitur" | "teknologi" | "kontak"

export default function InfoTab() {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>("tentang")

  const subTabs = [
    { id: "tentang", name: "Tentang", icon: Info, description: "Platform Overview" },
    { id: "fitur", name: "Fitur", icon: Settings, description: "Platform Features" },
    { id: "teknologi", name: "Teknologi", icon: Cpu, description: "Tech Stack" },
    { id: "kontak", name: "Kontak", icon: Phone, description: "Contact Info" }
  ]

  return (
    <div className="space-y-8">
            <div className="bg-theme-card p-2 rounded-2xl border border-theme shadow-lg">
        <div className="flex gap-2">
          {subTabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeSubTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as SubTab)}
                className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-xl transition-all duration-300 ${
                  isActive
                    ? 'bg-accent-primary text-white shadow-lg scale-105'
                    : 'text-theme-secondary hover:text-theme hover:bg-theme-surface'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-current'}`} />
                <div className="text-center">
                  <div className={`font-bold text-sm ${isActive ? 'text-white' : 'text-current'}`}>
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

            {activeSubTab === "tentang" && (
        <div className="space-y-8">
                    <div className="bg-theme-card border border-theme rounded-2xl p-8 shadow-lg">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-accent-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Shield className="w-10 h-10 text-accent-primary" />
              </div>
              <h2 className="text-3xl font-bold text-theme mb-4">Tentang GarudaShield</h2>
              <p className="text-lg text-theme-secondary max-w-3xl mx-auto leading-relaxed">
                Platform keamanan siber yang dirancang khusus untuk hackathon kemerdekaan Indonesia dengan 
                komitmen melindungi masyarakat digital Indonesia dari ancaman online.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div>
                <h3 className="text-2xl font-bold text-theme mb-6 flex items-center gap-3">
                  <div className="w-12 h-12 bg-accent-primary/20 rounded-xl flex items-center justify-center">
                    <Target className="w-6 h-6 text-accent-primary" />
                  </div>
                  Misi Kami
                </h3>
                <div className="space-y-4 text-theme-secondary leading-relaxed">
                  <p>
                    Melindungi masyarakat Indonesia dari ancaman keamanan siber dengan menyediakan 
                    platform deteksi website mencurigakan yang mudah digunakan, akurat, dan dapat dipercaya.
                  </p>
                  <p>
                    Menggunakan teknologi AI canggih dari Lunos Tech dan Unli Dev untuk menganalisis konten website secara real-time 
                    dan memberikan hasil yang komprehensif dengan bahasa yang mudah dipahami.
                  </p>
                  <p>
                    Mempunyai fitur analisis canggih dengan ML Analysis Memory serta fitur Send Report via Email
                    yang disponsori oleh Mailry.
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-theme mb-6 flex items-center gap-3">
                  <div className="w-12 h-12 bg-accent-success/20 rounded-xl flex items-center justify-center">
                    <Award className="w-6 h-6 text-accent-success" />
                  </div>
                  Keunggulan
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-theme-secondary">
                    <CheckCircle className="w-5 h-5 text-accent-success flex-shrink-0" />
                    <span>AI analysis dengan akurasi 99.8% dan pemahaman konteks mendalam</span>
                  </div>
                  <div className="flex items-center gap-3 text-theme-secondary">
                    <CheckCircle className="w-5 h-5 text-accent-success flex-shrink-0" />
                    <span>Real-time threat detection dengan teknologi web crawling canggih</span>
                  </div>
                  <div className="flex items-center gap-3 text-theme-secondary">
                    <CheckCircle className="w-5 h-5 text-accent-success flex-shrink-0" />
                    <span>Comprehensive security analysis mencakup semua aspek keamanan</span>
                  </div>
                  <div className="flex items-center gap-3 text-theme-secondary">
                    <CheckCircle className="w-5 h-5 text-accent-success flex-shrink-0" />
                    <span>User-friendly interface yang Simple dan Mudah digunakan</span>
                  </div>
                  <div className="flex items-center gap-3 text-theme-secondary">
                    <CheckCircle className="w-5 h-5 text-accent-success flex-shrink-0" />
                    <span>Support 3 Bahasa (Indonesia, English, dan Malaysia)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === "fitur" && (
        <div className="space-y-8">
                    <div className="bg-theme-card border border-theme rounded-2xl p-8 shadow-lg">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-theme mb-6">Fitur Lengkap</h2>
              <p className="text-lg text-theme-secondary max-w-3xl mx-auto">
                Platform kami dilengkapi dengan berbagai fitur canggih untuk menganalisis web
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="p-6 bg-theme-surface rounded-xl border border-theme hover:shadow-lg transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-accent-primary/20 to-accent-primary/10 rounded-xl flex items-center justify-center mb-4">
                  <Zap className="w-8 h-8 text-accent-primary" />
                </div>
                <h3 className="text-xl font-bold text-theme mb-3">AI Analysis</h3>
                <p className="text-theme-secondary text-sm leading-relaxed">
                  Analisis cerdas menggunakan teknologi AI untuk mendeteksi ancaman dengan akurasi tinggi dan pemahaman konteks yang mendalam
                </p>
              </div>

              <div className="p-6 bg-theme-surface rounded-xl border border-theme hover:shadow-lg transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-accent-success/20 to-accent-success/10 rounded-xl flex items-center justify-center mb-4">
                  <Shield className="w-8 h-8 text-accent-success" />
                </div>
                <h3 className="text-xl font-bold text-theme mb-3">Real-time Detection</h3>
                <p className="text-theme-secondary text-sm leading-relaxed">
                  Deteksi ancaman secara real-time dengan teknologi web crawling canggih dan analisis konten yang responsif
                </p>
              </div>

              <div className="p-6 bg-theme-surface rounded-xl border border-theme hover:shadow-lg transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-accent-warning/20 to-accent-warning/10 rounded-xl flex items-center justify-center mb-4">
                  <Lock className="w-8 h-8 text-accent-warning" />
                </div>
                <h3 className="text-xl font-bold text-theme mb-3">Security Analysis</h3>
                <p className="text-theme-secondary text-sm leading-relaxed">
                  Analisis keamanan menyeluruh termasuk SSL, scripts, external links, dan indikator keamanan lainnya
                </p>
              </div>

              <div className="p-6 bg-theme-surface rounded-xl border border-theme hover:shadow-lg transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-accent-secondary/20 to-accent-secondary/10 rounded-xl flex items-center justify-center mb-4">
                  <Server className="w-8 h-8 text-accent-secondary" />
                </div>
                <h3 className="text-xl font-bold text-theme mb-3">Technical Analysis</h3>
                <p className="text-theme-secondary text-sm leading-relaxed">
                  Informasi teknis lengkap termasuk WHOIS, framework detection, dan metadata website
                </p>
              </div>

              <div className="p-6 bg-theme-surface rounded-xl border border-theme hover:shadow-lg transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-accent-danger/20 to-accent-danger/10 rounded-xl flex items-center justify-center mb-4">
                  <Bug className="w-8 h-8 text-accent-danger" />
                </div>
                <h3 className="text-xl font-bold text-theme mb-3">Threat Detection</h3>
                <p className="text-theme-secondary text-sm leading-relaxed">
                  Deteksi 10 kategori ancaman termasuk phishing, malware, scam, dan aktivitas mencurigakan lainnya
                </p>
              </div>

              <div className="p-6 bg-theme-surface rounded-xl border border-theme hover:shadow-lg transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-accent-primary/20 to-accent-primary/10 rounded-xl flex items-center justify-center mb-4">
                  <Mail className="w-8 h-8 text-accent-primary" />
                </div>
                <h3 className="text-xl font-bold text-theme mb-3">Email Reports</h3>
                <p className="text-theme-secondary text-sm leading-relaxed">
                  Kirim laporan analisis lengkap ke email untuk dokumentasi, sharing, dan arsip keamanan
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === "teknologi" && (
        <div className="space-y-8">
                    <div className="bg-theme-card border border-theme rounded-2xl p-8 shadow-lg">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-theme mb-6">Teknologi yang Digunakan</h2>
              <p className="text-lg text-theme-secondary max-w-3xl mx-auto">
                Platform ini dibangun dengan teknologi modern dan terdepan untuk memastikan performa dan keamanan optimal
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center p-6 bg-theme-surface rounded-xl border border-theme">
                <div className="w-16 h-16 bg-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-blue-500">AI</span>
                </div>
                <h3 className="font-bold text-theme mb-2">Artificial Intelligence</h3>
                <p className="text-sm text-theme-secondary">Machine Learning untuk analisis konten</p>
              </div>

              <div className="text-center p-6 bg-theme-surface rounded-xl border border-theme">
                <div className="w-16 h-16 bg-green-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-green-500">ML</span>
                </div>
                <h3 className="font-bold text-theme mb-2">Machine Learning</h3>
                <p className="text-sm text-theme-secondary">Pattern recognition untuk deteksi ancaman</p>
              </div>

              <div className="text-center p-6 bg-theme-surface rounded-xl border border-theme">
                <div className="w-16 h-16 bg-purple-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-purple-500">API</span>
                </div>
                <h3 className="font-bold text-theme mb-2">RESTful APIs</h3>
                <p className="text-sm text-theme-secondary">Integrasi dengan berbagai layanan eksternal</p>
              </div>

              <div className="text-center p-6 bg-theme-surface rounded-xl border border-theme">
                <div className="w-16 h-16 bg-orange-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-orange-500">DB</span>
                </div>
                <h3 className="font-bold text-theme mb-2">Database</h3>
                <p className="text-sm text-theme-secondary">MongoDB untuk penyimpanan data yang scalable</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === "kontak" && (
        <div className="space-y-8">
                    <div className="bg-gradient-to-br from-theme-card to-theme-surface rounded-2xl p-8 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-theme mb-6">Hubungi Kami</h2>
            <p className="text-lg text-theme-secondary mb-8 max-w-3xl mx-auto">
              Punya pertanyaan atau ingin berkolaborasi? Jangan ragu untuk menghubungi tim kami. 
              Kami siap membantu dan mendukung kebutuhan keamanan siber Anda.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-theme-card rounded-xl border border-theme hover:shadow-lg transition-all duration-300">
                <div className="w-16 h-16 bg-accent-primary/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <MailIcon className="w-8 h-8 text-accent-primary" />
                </div>
                <h3 className="text-xl font-bold text-theme mb-2">Email</h3>
                <p className="text-theme-secondary">contact@lunox.io</p>
              </div>
              <div className="p-6 bg-theme-card rounded-xl border border-theme hover:shadow-lg transition-all duration-300">
                <div className="w-16 h-16 bg-accent-secondary/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-accent-secondary" />
                </div>
                <h3 className="text-xl font-bold text-theme mb-2">Support</h3>
                <p className="text-theme-secondary">support@lunox.io</p>
              </div>
              <div className="p-6 bg-theme-card rounded-xl border border-theme hover:shadow-lg transition-all duration-300">
                <div className="w-16 h-16 bg-accent-warning/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-8 h-8 text-accent-warning" />
                </div>
                <h3 className="text-xl font-bold text-theme mb-2">Partnership</h3>
                <p className="text-theme-secondary">partnership@lunox.io</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 