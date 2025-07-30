
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Facebook, Twitter, Linkedin, Instagram, MapPin, Mail, Phone } from 'lucide-react';

const Logo = () => (
    <span className="text-3xl font-black tracking-tighter text-white">METAVERTEX</span>
);

const SocialIcon: React.FC<{ href: string; icon: React.ReactNode }> = ({ href, icon }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors duration-300 border border-gray-700 rounded-full p-2 hover:bg-indigo-600 hover:border-indigo-600">
        {icon}
    </a>
);

export const Footer: React.FC = () => {
    return (
        <footer className="bg-gray-900 text-white relative overflow-hidden">
            <div className="absolute inset-0 z-0 opacity-10">
                {/* Simplified particle background */}
                <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-indigo-500 rounded-full filter blur-3xl animate-blob"></div>
                <div className="absolute top-1/2 right-1/4 w-32 h-32 bg-purple-500 rounded-full filter blur-3xl animate-blob animation-delay-2000"></div>
                <div className="absolute bottom-1/4 left-1/3 w-32 h-32 bg-blue-500 rounded-full filter blur-3xl animate-blob animation-delay-4000"></div>
            </div>
             <style>{`
                @keyframes blob {
                    0% { transform: translate(0px, 0px) scale(1); }
                    33% { transform: translate(30px, -50px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.9); }
                    100% { transform: translate(0px, 0px) scale(1); }
                }
                .animate-blob { animation: blob 7s infinite; }
                .animation-delay-2000 { animation-delay: 2s; }
                .animation-delay-4000 { animation-delay: 4s; }
            `}</style>

            <div className="container mx-auto px-6 pt-16 pb-8 relative z-10">
                <div className="text-center mb-12">
                     <div className="flex items-center justify-center gap-2 mb-4">
                        <Logo />
                    </div>
                    <p className="text-gray-400 max-w-2xl mx-auto">Innovative sustainable solutions for a better tomorrow. Join our community and stay connected across all platforms.</p>
                     <div className="flex justify-center space-x-4 mt-6">
                        <SocialIcon href="https://facebook.com" icon={<Facebook size={20} />} />
                        <SocialIcon href="https://twitter.com" icon={<Twitter size={20} />} />
                        <SocialIcon href="https://linkedin.com" icon={<Linkedin size={20} />} />
                        <SocialIcon href="https://instagram.com" icon={<Instagram size={20} />} />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                    {/* Products */}
                    <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                        <h3 className="font-bold text-white mb-4 tracking-wide text-lg border-b-2 border-indigo-500 pb-2 inline-block">Products</h3>
                        <ul className="space-y-3 text-gray-400">
                            <li><a href="#products" className="hover:text-white transition-colors">Hydroponics</a></li>
                            <li><a href="#products" className="hover:text-white transition-colors">ECG Monitoring</a></li>
                             <li><a href="#products" className="hover:text-white transition-colors">Health Parameter Systems</a></li>
                            <li><a href="#products" className="hover:text-white transition-colors">Terrace Garden Solutions</a></li>
                        </ul>
                    </div>
                    {/* Partnerships */}
                    <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                        <h3 className="font-bold text-white mb-4 tracking-wide text-lg border-b-2 border-purple-500 pb-2 inline-block">Our Partnerships</h3>
                        <ul className="space-y-3 text-gray-400">
                            <li><a href="#" className="hover:text-white transition-colors">Nabbad</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">V Hub</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Ozones</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">D School</a></li>
                        </ul>
                    </div>
                     {/* Company */}
                    <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                        <h3 className="font-bold text-white mb-4 tracking-wide text-lg border-b-2 border-green-500 pb-2 inline-block">Company</h3>
                        <ul className="space-y-3 text-gray-400">
                            <li><a href="#about" className="hover:text-white transition-colors">About Us</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                             <li><a href="#" className="hover:text-white transition-colors">Partners</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                        </ul>
                    </div>
                     {/* Contact */}
                    <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                        <h3 className="font-bold text-white mb-4 tracking-wide text-lg border-b-2 border-sky-500 pb-2 inline-block">Contact</h3>
                        <ul className="space-y-3 text-gray-400">
                           <li className="flex items-start gap-3"><MapPin size={16} className="mt-1 flex-shrink-0" /><span>123 Green Street, Eco City, SC 12345</span></li>
                           <li className="flex items-start gap-3"><Mail size={16} className="mt-1 flex-shrink-0" /><span>info@metavertex.co.uk</span></li>
                           <li className="flex items-start gap-3"><Phone size={16} className="mt-1 flex-shrink-0" /><span>+911252789000</span></li>
                        </ul>
                    </div>
                </div>

                {/* Stay Updated */}
                <div className="bg-gradient-to-r from-indigo-600/30 to-purple-600/30 p-8 rounded-xl border border-gray-700 text-center">
                    <h3 className="text-2xl font-bold text-white mb-2">Stay Updated</h3>
                    <p className="text-gray-400 mb-6">Get the latest news and updates from Metavertex.</p>
                    <form className="flex flex-col sm:flex-row justify-center max-w-lg mx-auto gap-3">
                        <input type="email" placeholder="Enter your email" className="flex-grow px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none" />
                        <button type="submit" className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors">Subscribe</button>
                    </form>
                </div>

                <div className="mt-12 border-t border-gray-700 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
                    <p>&copy; {new Date().getFullYear()} MetaVertex.co.uk. All rights reserved.</p>
                    <div className="flex space-x-4 mt-4 md:mt-0">
                        <a href="#" className="hover:text-white">Privacy Policy</a>
                        <a href="#" className="hover:text-white">Terms of Service</a>
                         <a href="#" className="hover:text-white">Cookie Policy</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};
