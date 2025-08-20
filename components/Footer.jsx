import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Linkedin, Instagram, Mail, Phone, MapPin } from 'lucide-react';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    {
      title: 'Company',
      links: [
        { name: 'About Us', path: '/about' },
        { name: 'Careers', path: '/careers' },
        { name: 'Contact', path: '/contact' },
        { name: 'Blog', path: '/blog' },
      ],
    },
    {
      title: 'Solutions',
      links: [
        { name: 'For Founders', path: '/founders' },
        { name: 'For Investors', path: '/investors' },
        { name: 'Products', path: '/products' },
        { name: 'Services', path: '/services' },
      ],
    },
    {
      title: 'Resources',
      links: [
        { name: 'Documentation', path: '/docs' },
        { name: 'Support', path: '/support' },
        { name: 'FAQ', path: '/faq' },
        { name: 'Privacy Policy', path: '/privacy' },
      ],
    },
  ];

  const socialLinks = [
    { icon: <Facebook size={18} />, url: 'https://facebook.com' },
    { icon: <Twitter size={18} />, url: 'https://twitter.com' },
    { icon: <Linkedin size={18} />, url: 'https://linkedin.com' },
    { icon: <Instagram size={18} />, url: 'https://instagram.com' },
  ];

  return (
    <footer className="bg-gray-900 text-white pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-block mb-6">
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                MetaVertex
              </span>
            </Link>
            <p className="text-gray-400 mb-6 max-w-md">
              Empowering founders and investors with innovative solutions for the future of technology and business.
            </p>
            <div className="flex space-x-4 mb-8">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gray-800 p-2 rounded-full hover:bg-blue-600 transition-colors"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Footer Links */}
          {footerLinks.map((section) => (
            <div key={section.title}>
              <h3 className="text-lg font-semibold mb-4">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-500 text-sm mb-4 md:mb-0">
              © {currentYear} MetaVertex. All rights reserved.
            </div>
            <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-6 text-sm text-gray-500">
              <a href="mailto:info@metavertex.co.uk" className="hover:text-white flex items-center">
                <Mail size={14} className="mr-2" /> info@metavertex.co.uk
              </a>
              <a href="tel:+441234567890" className="hover:text-white flex items-center">
                <Phone size={14} className="mr-2" /> +44 123 456 7890
              </a>
              <span className="flex items-center">
                <MapPin size={14} className="mr-2" /> London, UK
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};