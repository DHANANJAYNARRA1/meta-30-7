import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Rocket, Users, BarChart3, CheckCircle, HelpCircle, DollarSign, X, Video } from 'lucide-react';
import QuerySidebar from '../QuerySidebar';
import MeetingSidebar from '../MeetingSidebar';

// Fallback function for image loading errors
const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fallbackApplied === 'true') return; // avoid infinite loop
    img.dataset.fallbackApplied = 'true';
    img.src = '/placeholder.svg';
    console.log('Image failed to load, using placeholder');
};

const founderFAQs = [
  { q: 'How does the platform help me raise funding?', a: 'We connect you with a curated network of investors and provide tools to streamline your fundraising journey.' },
  { q: 'Can I find mentors for my startup?', a: 'Yes, our Mentor Network matches you with experienced advisors relevant to your industry and stage.' },
  { q: 'What analytics do I get?', a: 'You get real-time insights on investor interest, document status, and funding progress.' },
  { q: 'Is my data secure?', a: 'Absolutely. We use enterprise-grade security and never share your data without consent.' },
];

const infoTags = [
  { label: 'Funding', info: 'Connect with top investors and raise capital efficiently.' },
  { label: 'Mentorship', info: 'Access a network of experienced mentors for guidance.' },
  { label: 'Analytics', info: 'Get real-time business insights and growth metrics.' },
  { label: 'AI Startups', info: 'Leverage AI-driven tools for smarter business decisions.' },
  { label: 'HealthTech', info: 'Tap into the booming health technology sector.' },
  { label: 'Market Access', info: 'Expand your reach with our market access programs.' },
  { label: 'Traction', info: 'Demonstrate your startup’s growth and momentum to attract investors.' },
  { label: 'Assets', info: 'Showcase your company’s valuable assets to strengthen your pitch.' },
  { label: 'Deal Rails', info: 'Streamline deal-making with standardized processes and documentation.' },
  { label: 'ESOP Docs', info: 'Easily manage employee stock option plans and related documents.' },
  { label: 'Term Sheet', info: 'Negotiate and finalize investment terms with clarity and confidence.' },
  { label: 'DD', info: 'Due Diligence: Prepare and organize all necessary documents for investor review.' },
  { label: 'Compliance', info: 'Stay compliant with legal and regulatory requirements effortlessly.' },
  { label: 'Filing', info: 'Automate and track all your business filings in one place.' },
  { label: 'SAFE', info: 'Simple Agreement for Future Equity: A founder-friendly investment instrument.' },
  { label: 'Escrow', info: 'Securely manage funds and assets during transactions.' },
  { label: 'Retention', info: 'Boost team retention with smart incentives and transparent processes.' },
  { label: 'Pitch Deck', info: 'Create and share compelling pitch decks with investors.' },
  { label: 'SHA Design', info: 'Shareholder Agreement design and management made easy.' },
  { label: 'Cheat Sheet', info: 'Quick reference guides for startup best practices.' },
  { label: 'PPL', info: 'Product Pipeline: Track your product development and launches.' },
  { label: 'PLM', info: 'Product Lifecycle Management: Oversee your product from idea to market.' },
];

const floatingTagPositions = [
  { top: '15%', left: '10%', delay: '0s' },    // Funding
  { top: '25%', left: '60%', delay: '1.5s' }, // Mentorship
  { top: '35%', left: '20%', delay: '0.5s' }, // Analytics
  { top: '50%', left: '80%', delay: '2.5s' }, // AI Startups
  { top: '55%', left: '10%', delay: '1s' },   // HealthTech
  { top: '75%', left: '60%', delay: '3s' },   // Market Access
  { top: '20%', left: '30%', delay: '2s' },   // Traction
  { top: '38%', left: '88%', delay: '0.8s' }, // Assets
  { top: '48%', left: '5%', delay: '3.2s' },  // Deal Rails
  { top: '65%', left: '85%', delay: '1.2s' }, // ESOP Docs
  { top: '80%', left: '30%', delay: '2.8s' }, // Term Sheet
    { top: '66%', left: '48%', delay: '0.2s' }, // DD
  { top: '30%', left: '82%', delay: '3.5s' }, // Compliance
  { top: '68%', left: '25%', delay: '1.8s' }, // Filing
  { top: '35%', left: '65%', delay: '0.6s' }, // SAFE
  { top: '65%', left: '55%', delay: '2.2s' }, // Escrow
  { top: '88%', left: '10%', delay: '1.4s' }, // Retention
  { top: '25%', left: '20%', delay: '3.8s' }, // Pitch Deck
  { top: '40%', left: '45%', delay: '1s' },   // SHA Design
  { top: '10%', left: '45%', delay: '0.4s' }, // Cheat Sheet
  { top: '70%', left: '75%', delay: '2.6s' }, // PPL
  { top: '85%', left: '45%', delay: '0s' },   // PLM
];


const productSlides = [
  { name: 'Funding Match', desc: 'Connect instantly with relevant investors based on your startup profile.', image: 'assests/images/f1.jpeg' },
  { name: 'Mentor Network', desc: 'Access a curated network of industry experts and advisors.', image: 'assests/images/f2.jpeg' },
  { name: 'Analytics Suite', desc: 'Track investor interest, document status, and funding progress in real time.', image: 'assests/images/f3.jpeg' },
  { name: 'Document Automation', desc: 'Automate and manage all your fundraising and compliance documents.', image: 'assests/images/f4.jpeg' },
  { name: 'Market Access', desc: 'Expand your reach with our market access programs and global network.', image: 'assests/images/f5.jpeg' },
  { name: 'Investor CRM', desc: 'Manage investor relationships and communications in one place.', image: 'assests/images/f2.jpeg' },
];

export const FoundersPage: React.FC = () => {
  const navigate = useNavigate();
  const [modalInfo, setModalInfo] = useState<string | null>(null);
  const [showMeetings, setShowMeetings] = useState(false);

  return (
    <>
      <style>{`
        @keyframes scroll-x {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .animate-scroll-x {
          animation: scroll-x 40s linear infinite;
          will-change: transform;
        }
        @keyframes floatTag {
            0%, 100% {
                transform: translateY(0px);
            }
            50% {
                transform: translateY(-8px);
            }
        }
        .animate-floatTag {
            animation: floatTag 4s ease-in-out infinite;
            will-change: transform;
        }
        body {
            overflow-x: hidden;
        }
      `}</style>
      {/* Hero Section */}
      <div className="relative min-h-[100vh] flex flex-col items-center justify-center overflow-hidden pt-24 w-full" style={{background: 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 40%, #f0abfc 100%)'}}>
        <div className="relative z-10 text-center w-full max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-4 drop-shadow-lg px-4">Find your next <span className="text-blue-600">investor</span></h1>
          <p className="text-xl md:text-2xl font-semibold text-gray-700 mb-12 drop-shadow px-4">Raise capital, find mentors, and access new markets with our business platform.</p>
        </div>
        
        <div className="absolute inset-0 w-full h-full pointer-events-none">
          {infoTags.map((tag, i) => (
            <span
              key={i}
              onClick={() => setModalInfo(tag.info)}
              className="absolute px-4 py-2 bg-white/90 rounded-xl shadow-lg border border-gray-200 text-sm md:text-base font-semibold text-black hover:bg-blue-100 transition-all cursor-pointer pointer-events-auto animate-floatTag"
              style={{
                top: floatingTagPositions[i % floatingTagPositions.length].top,
                left: floatingTagPositions[i % floatingTagPositions.length].left,
                animationDelay: floatingTagPositions[i % floatingTagPositions.length].delay,
              }}
            >
              {tag.label}
            </span>
          ))}
        </div>

        {modalInfo && (
          <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 p-4" onClick={() => setModalInfo(null)}>
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center relative" onClick={e => e.stopPropagation()}>
              <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700" onClick={() => setModalInfo(null)}><X size={24}/></button>
              <div className="text-xl font-bold text-gray-900 mb-4">What does this mean?</div>
              <div className="text-gray-900 text-lg">{modalInfo}</div>
            </div>
          </div>
        )}
      </div>
      {/* Products Row Section */}
      <div className="w-full py-12 bg-[#231126] flex flex-col items-center overflow-hidden">
        <hr className="w-3/4 border-t border-gray-400/30 mb-10" />
        <div className="w-full overflow-hidden [mask-image:_linear-gradient(to_right,transparent_0,_black_128px,_black_calc(100%-128px),transparent_100%)]">
            <div className="flex animate-scroll-x will-change-transform">
                {[...productSlides, ...productSlides].map((product, idx) => (
                     <div key={idx} className="flex-shrink-0 w-[280px] bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center text-center mx-6">
                      <img 
                        src={product.image} 
                        alt={product.name} 
                        className="w-24 h-24 object-cover rounded-xl mb-4" 
                        onError={handleImageError}
                      />
                      <h3 className="text-lg font-bold mb-2 text-gray-900">{product.name}</h3>
                      <p className="text-gray-700 text-sm">{product.desc}</p>
                    </div>
                ))}
            </div>
        </div>
      </div>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-16 px-4 overflow-x-hidden">
        <div className="max-w-5xl mx-auto w-full">
          {/* Problem & Solution */}
          <div className="grid md:grid-cols-2 gap-12 mb-16">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-blue-700 mb-4 flex items-center gap-2"><HelpCircle className="w-6 h-6" /> The Founder’s Challenge</h2>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Struggling to find the right investors?</li>
                <li>Need expert mentorship and guidance?</li>
                <li>Difficulty accessing new markets?</li>
                <li>Overwhelmed by fundraising paperwork?</li>
              </ul>
            </div>
            <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-purple-700 mb-4 flex items-center gap-2"><CheckCircle className="w-6 h-6" /> Our Solution</h2>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>AI-powered Funding Match tool</li>
                <li>Mentor Network for expert advice</li>
                <li>Market Access programs</li>
                <li>Automated document management</li>
              </ul>
            </div>
          </div>
          {/* Product Showcase */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-blue-900 mb-8 text-center">Key Products for Founders</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white rounded-xl shadow-md p-6 text-center">
                <Rocket className="w-10 h-10 mx-auto text-blue-500 mb-4" />
                <h3 className="text-xl font-bold mb-2">Funding Match</h3>
                <p className="text-gray-600 mb-2">Connect instantly with relevant investors based on your startup profile.</p>
                <span className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">For Founders</span>
              </div>
              <div className="bg-white rounded-xl shadow-md p-6 text-center">
                <Users className="w-10 h-10 mx-auto text-purple-500 mb-4" />
                <h3 className="text-xl font-bold mb-2">Mentor Network</h3>
                <p className="text-gray-600 mb-2">Access a curated network of industry experts and advisors.</p>
                <span className="inline-block bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-semibold">For Founders</span>
              </div>
              <div className="bg-white rounded-xl shadow-md p-6 text-center">
                <BarChart3 className="w-10 h-10 mx-auto text-green-500 mb-4" />
                <h3 className="text-xl font-bold mb-2">Analytics Suite</h3>
                <p className="text-gray-600 mb-2">Track investor interest, document status, and funding progress in real time.</p>
                <span className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">For Founders</span>
              </div>
            </div>
          </div>
          {/* Value Proposition */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-blue-900 mb-6 text-center">Why Choose Us?</h2>
            <ul className="grid md:grid-cols-2 gap-8 text-lg text-gray-700">
              <li className="flex items-start gap-3"><CheckCircle className="w-6 h-6 text-blue-500 mt-1" /> Streamlined fundraising and investor matching</li>
              <li className="flex items-start gap-3"><CheckCircle className="w-6 h-6 text-purple-500 mt-1" /> Access to a global mentor network</li>
              <li className="flex items-start gap-3"><CheckCircle className="w-6 h-6 text-green-500 mt-1" /> Real-time analytics and business insights</li>
              <li className="flex items-start gap-3"><CheckCircle className="w-6 h-6 text-pink-500 mt-1" /> Community support and exclusive events</li>
            </ul>
          </div>
          {/* FAQs */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">Founder FAQs</h2>
            <div className="space-y-4">
              {founderFAQs.map((faq, idx) => (
                <div key={idx} className="bg-white rounded-xl shadow p-4">
                  <div className="font-bold text-lg text-blue-700 mb-2">{faq.q}</div>
                  <div className="text-gray-700">{faq.a}</div>
                </div>
              ))}
            </div>
          </div>
          {/* Business Impact */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">Business Impact</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-gradient-to-br from-blue-100 to-blue-300 rounded-xl p-6 text-center">
                <DollarSign className="w-8 h-8 mx-auto text-blue-700 mb-2" />
                <div className="text-2xl font-bold text-blue-900">$125M+</div>
                <div className="text-gray-700">Funding Raised</div>
              </div>
              <div className="bg-gradient-to-br from-purple-100 to-purple-300 rounded-xl p-6 text-center">
                <Users className="w-8 h-8 mx-auto text-purple-700 mb-2" />
                <div className="text-2xl font-bold text-purple-900">1,250+</div>
                <div className="text-gray-700">Founders Connected</div>
              </div>
              <div className="bg-gradient-to-br from-green-100 to-green-300 rounded-xl p-6 text-center">
                <BarChart3 className="w-8 h-8 mx-auto text-green-700 mb-2" />
                <div className="text-2xl font-bold text-green-900">87%</div>
                <div className="text-gray-700">Success Rate</div>
              </div>
            </div>
          </div>
          {/* CTA */}
          <div className="text-center mt-12">
            <button onClick={() => navigate('/auth')} className="px-10 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl text-2xl shadow-lg hover:from-purple-600 hover:to-blue-600 transition">Sign Up &amp; Grow Your Startup</button>
          </div>

          {/* Meeting Button for Founders */}
         

          {/* Query Sidebar for Founders */}
         
        </div>
      </div>
      <MeetingSidebar isOpen={showMeetings} onClose={() => setShowMeetings(false)} />
    </>
  );
};
