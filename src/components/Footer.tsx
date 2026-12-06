import { ArrowRight, Instagram, Linkedin, Twitter } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#0A0A0B] text-white border-t border-white/10 pt-16 pb-8">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        
        {/* Top Section: Logo & Newsletter */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 pb-12 border-b border-white/10">
          <div>
            <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-white mb-2">
              EV<span className="text-[#D4FF00]">RENTAL</span>
            </h2>
            <p className="text-sm text-gray-400 max-w-sm">
              India's premium electric rental fleet. Zero emissions, zero fuel costs, and instant doorstep drop in Mumbai, Bengaluru, Delhi, Pune & Goa.
            </p>
          </div>
          
          <div className="w-full md:w-auto">
            <p className="text-xs font-bold uppercase tracking-wider text-[#D4FF00] mb-2">Join the Club</p>
            <div className="flex gap-2">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="px-4 py-3 bg-[#18181B] border border-white/20 rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-[#D4FF00] w-full sm:w-64"
              />
              <button className="px-6 py-3 bg-[#D4FF00] text-[#0A0A0B] rounded-lg font-bold uppercase tracking-wider text-sm hover:bg-[#c2eb00] transition-colors flex items-center justify-center">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Links Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 py-12 text-left">
          
          {/* Column 1: Fleet */}
          <div className="flex flex-col items-start">
            <h3 className="font-mono text-sm font-bold text-[#D4FF00] uppercase tracking-wider mb-4">
              Fleet & Categories
            </h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white transition-colors">All Electric Two-Wheelers</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Electric Scooters (Ather, Ola, TVS)</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Electric Motorcycles (Ultraviolette, Revolt)</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Electric Cycles (EMotorad)</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Weekly & Monthly Subscriptions</a></li>
            </ul>
          </div>

          {/* Column 2: Company */}
          <div className="flex flex-col items-start">
            <h3 className="font-mono text-sm font-bold text-[#D4FF00] uppercase tracking-wider mb-4">
              Company
            </h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">How It Works</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Locations</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact Support</a></li>
            </ul>
          </div>

          {/* Column 3: Policies */}
          <div className="flex flex-col items-start">
            <h3 className="font-mono text-sm font-bold text-[#D4FF00] uppercase tracking-wider mb-4">
              Policies
            </h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Refund & Cancellation</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Shipping & Delivery</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Damage Policy</a></li>
            </ul>
          </div>

          {/* Column 4: Contact & Social */}
          <div className="flex flex-col items-start">
            <h3 className="font-mono text-sm font-bold text-[#D4FF00] uppercase tracking-wider mb-4">
              Get in Touch
            </h3>
            <ul className="space-y-3 text-sm text-gray-400 mb-6">
              <li>support@evrental.com</li>
              <li>+91 98765 43210</li>
              <li>Mon-Sat: 9AM - 8PM</li>
            </ul>
            <div className="flex gap-4">
              <a href="#" className="p-2 bg-[#18181B] rounded-full hover:bg-[#D4FF00] hover:text-[#0A0A0B] transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-[#18181B] rounded-full hover:bg-[#D4FF00] hover:text-[#0A0A0B] transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-[#18181B] rounded-full hover:bg-[#D4FF00] hover:text-[#0A0A0B] transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p>© 2026 EVRental India. All rights reserved.</p>
          <p>Made with ⚡ for a greener tomorrow.</p>
        </div>

      </div>
    </footer>
  );
}
