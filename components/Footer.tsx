import React from 'react';
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin, Leaf, Handshake, Building, Phone as PhoneIcon, ExternalLink } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white relative overflow-hidden">
      {/* Starry Background Effect */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-10 left-10 w-2 h-2 bg-white rounded-full animate-pulse"></div>
        <div className="absolute top-20 right-20 w-1 h-1 bg-blue-300 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-1/4 w-1.5 h-1.5 bg-purple-300 rounded-full animate-pulse delay-500"></div>
        <div className="absolute top-1/3 right-10 w-1 h-1 bg-pink-300 rounded-full animate-pulse delay-1500"></div>
        <div className="absolute bottom-10 right-1/3 w-2 h-2 bg-indigo-300 rounded-full animate-pulse delay-2000"></div>
      </div>

      {/* Main Footer Content */}
      <div className="relative z-10 container mx-auto px-6 py-12">
        {/* Top Section - Brand and Tagline */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 bg-clip-text text-transparent mb-4">
            MetaVertex
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Innovative sustainable solutions for a better tomorrow. Join our community and stay connected across all platforms.
          </p>
        </div>

        {/* Social Media Icons */}
        <div className="flex justify-center space-x-6 mb-12">
           <a href="#" className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-all duration-300 hover:scale-110 hover:shadow-lg">
             <Facebook size={20} />
           </a>
           <a href="#" className="w-12 h-12 bg-blue-400 rounded-full flex items-center justify-center hover:bg-blue-500 transition-all duration-300 hover:scale-110 hover:shadow-lg">
             <Twitter size={20} />
           </a>
           <a href="#" className="w-12 h-12 bg-pink-600 rounded-full flex items-center justify-center hover:bg-pink-700 transition-all duration-300 hover:scale-110 hover:shadow-lg">
             <Instagram size={20} />
           </a>
           <a href="#" className="w-12 h-12 bg-blue-700 rounded-full flex items-center justify-center hover:bg-blue-800 transition-all duration-300 hover:scale-110 hover:shadow-lg">
             <Linkedin size={20} />
           </a>
         </div>

        {/* Four Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Products Column */}
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 hover:bg-white/10 transition-all duration-300 border border-white/10">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center mr-3">
                <Leaf size={16} className="text-white" />
              </div>
              <h3 className="text-lg font-semibold text-green-400">Products</h3>
            </div>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-300 hover:text-green-400 transition-colors duration-200">Hydroponics</a></li>
              <li><a href="#" className="text-gray-300 hover:text-green-400 transition-colors duration-200">ECG Monitoring</a></li>
              <li><a href="#" className="text-gray-300 hover:text-green-400 transition-colors duration-200">Health Parameter Systems</a></li>
              <li><a href="#" className="text-gray-300 hover:text-green-400 transition-colors duration-200">Terrace Garden Solutions</a></li>
            </ul>
          </div>

          {/* Partnerships Column */}
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 hover:bg-white/10 transition-all duration-300 border border-white/10">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center mr-3">
                <Handshake size={16} className="text-white" />
              </div>
              <h3 className="text-lg font-semibold text-yellow-400">Our Partnerships</h3>
            </div>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-300 hover:text-yellow-400 transition-colors duration-200">Nabbad</a></li>
              <li><a href="#" className="text-gray-300 hover:text-yellow-400 transition-colors duration-200">V Hub</a></li>
              <li><a href="#" className="text-gray-300 hover:text-yellow-400 transition-colors duration-200">Ozones</a></li>
              <li><a href="#" className="text-gray-300 hover:text-yellow-400 transition-colors duration-200">D School</a></li>
            </ul>
          </div>

          {/* Company Column */}
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 hover:bg-white/10 transition-all duration-300 border border-white/10">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-gray-500 rounded-lg flex items-center justify-center mr-3">
                <Building size={16} className="text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-400">Company</h3>
            </div>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-300 hover:text-gray-400 transition-colors duration-200">About Us</a></li>
              <li><a href="#" className="text-gray-300 hover:text-gray-400 transition-colors duration-200">Careers</a></li>
              <li><a href="#" className="text-gray-300 hover:text-gray-400 transition-colors duration-200">Partners</a></li>
              <li><a href="#" className="text-gray-300 hover:text-gray-400 transition-colors duration-200">Blog</a></li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 hover:bg-white/10 transition-all duration-300 border border-white/10">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center mr-3">
                <PhoneIcon size={16} className="text-white" />
              </div>
              <h3 className="text-lg font-semibold text-pink-400">Contact</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <MapPin size={16} className="text-pink-400 mt-1 flex-shrink-0" />
                <div className="text-sm text-gray-300">
                  <p>123 Green Street,</p>
                  <p>Eco City, EC 12345</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Mail size={16} className="text-pink-400 flex-shrink-0" />
                <a href="mailto:cfie@sims.healthcare" className="text-sm text-gray-300 hover:text-pink-400 transition-colors duration-200">
                  cfie@sims.healthcare
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <PhoneIcon size={16} className="text-pink-400 flex-shrink-0" />
                <a href="tel:+917527866666" className="text-sm text-gray-300 hover:text-pink-400 transition-colors duration-200">
                  +91 7527866666
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Stay Updated Section */}
       

        {/* Bottom Section */}
        <div className="border-t border-white/20 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-center md:text-left mb-4 md:mb-0">
              <p className="text-gray-400 text-sm">
                © 2025 MetaVertex.co.uk. All rights reserved.
              </p>
            </div>
            <div className="flex flex-wrap justify-center md:justify-end gap-6 text-sm">
              <a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Privacy Policy</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Terms of Service</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Cookie Policy</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
