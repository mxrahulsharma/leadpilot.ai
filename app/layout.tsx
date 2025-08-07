import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Users, Home, Search, User, Settings } from 'lucide-react';

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'LeadPilot.ai',
  description: 'AI-powered lead search and engagement platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen flex bg-gray-50">
          {/* Sidebar/Navbar */}
          <aside className="hidden md:flex flex-col w-1/5 min-w-[200px] max-w-xs bg-white border-r border-gray-200 py-8 px-4 shadow-sm">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-10 h-10 bg-linkedin-blue rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-linkedin-blue">LeadPilot.ai</span>
            </div>
            <nav className="flex flex-col gap-2">
              <a href="/chat" className="flex items-center gap-3 px-3 py-2 rounded-lg text-linkedin-blue bg-linkedin-light font-semibold">
                <Home className="w-5 h-5" /> Dashboard
              </a>
              <a href="/search" className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-linkedin-light">
                <Search className="w-5 h-5" /> Search
              </a>
              <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-linkedin-light">
                <User className="w-5 h-5" /> Leads
              </a>
              <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-linkedin-light">
                <Settings className="w-5 h-5" /> Settings
              </a>
            </nav>
            <div className="mt-auto pt-10 text-xs text-gray-400">© 2024 LeadPilot.ai</div>
          </aside>
          {/* Main Content */}
          <main className="flex-1 w-full md:w-4/5">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
} 