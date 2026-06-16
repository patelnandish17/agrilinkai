import Link from 'next/link';
import { Sprout, Mail, Phone, MapPin, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="col-span-1 md:col-span-1 space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="bg-green-600 text-white p-2 rounded-xl">
                <Sprout className="h-5 w-5" />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">
                Agri<span className="text-green-500">Lens</span> <span className="text-2xs font-semibold bg-green-950 text-green-300 px-1 py-0.5 rounded-md ml-1 border border-green-800">AI</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400">
              Next-generation agricultural intelligence platform. Empowering farmers with AI diagnostics, market connectivity, and government scheme alignments.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Features</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/report" className="hover:text-green-500 transition-colors">
                  AI Diagnostics
                </Link>
              </li>
              <li>
                <Link href="/map" className="hover:text-green-500 transition-colors">
                  Interactive Map
                </Link>
              </li>
              <li>
                <Link href="/marketplace" className="hover:text-green-500 transition-colors">
                  Biomass Marketplace
                </Link>
              </li>
              <li>
                <Link href="/alerts" className="hover:text-green-500 transition-colors">
                  Disease Outbreaks
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Resources</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="https://pmkisan.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:text-green-500 transition-colors">
                  PM-KISAN Portal
                </a>
              </li>
              <li>
                <a href="https://pmfby.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:text-green-500 transition-colors">
                  PMFBY Crop Insurance
                </a>
              </li>
              <li>
                <Link href="/faq" className="hover:text-green-500 transition-colors">
                  Help & FAQs
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-green-500 transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider">Support</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-green-500 shrink-0" />
                <span>support@agrilens.ai</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-green-500 shrink-0" />
                <span>+91 1800-420-6969</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-green-500 shrink-0" />
                <span>Krishi Bhawan, New Delhi, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <div>
            &copy; {new Date().getFullYear()} AgriLens AI. All rights reserved.
          </div>
          <div className="flex items-center gap-1">
            Made with <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500" /> for Indian Agriculture
          </div>
        </div>
      </div>
    </footer>
  );
}
