
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { HelpCircle, CheckCircle, Briefcase, BarChart, FileCheck, BarChart3, Users, DollarSign, Video } from 'lucide-react';
import QuerySidebar from '../QuerySidebar';
import MeetingSidebar from '../MeetingSidebar';

// Fallback function for image loading errors
const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = '/images/placeholder.svg';
    console.log('Image failed to load, using placeholder');
};


const investorFAQs = [
  { q: 'How are startups vetted?', a: 'All startups undergo a rigorous screening process to ensure quality and potential.' },
  { q: 'What sectors are available?', a: 'We offer opportunities across FinTech, HealthTech, GreenTech, and more.' },
  { q: 'How do I track my investments?', a: 'Our Portfolio Dashboard provides real-time tracking and analytics.' },
  { q: 'Is my investment secure?', a: 'We use secure transaction management and due diligence tools to protect your investments.' },
];

const investorProducts = [
    {
      name: 'Deal Flow Dashboard',
      desc: 'Monitor and evaluate live startup opportunities in real time.',
      image: '/assests/images/image1.jpg',
    },
    {
      name: 'Due Diligence Suite',
      desc: 'Streamline your analysis with automated document review and risk scoring.',
      image: '/assests/images/image2.jpg',
    },
    {
      name: 'Portfolio Analytics',
      desc: 'Track your investments and returns with advanced analytics tools.',
      image: '/assests/images/image3.jpg',
    },
];

// Use local image path instead of Unsplash URL to avoid net::ERR_BLOCKED_BY_ORB errors
const image2 = "/assests/images/image2.jpg";

export const InvestorsPage: React.FC = () => {
  const navigate = useNavigate();
  const [uploadedTopFile, setUploadedTopFile] = useState<string | null>(null);
  const [topFileType, setTopFileType] = useState<'video' | 'image' | null>(null);
  const [uploadedFile1, setUploadedFile1] = useState<string | null>(null);
  const [fileType1, setFileType1] = useState<'video' | 'image' | null>(null);
  const [uploadedFile2, setUploadedFile2] = useState<string | null>(null);
  const [fileType2, setFileType2] = useState<'video' | 'image' | null>(null);
  const [showMeetings, setShowMeetings] = useState(false);
  const fileInputRefTop = useRef<HTMLInputElement | null>(null);
  const fileInputRef1 = useRef<HTMLInputElement | null>(null);
  const fileInputRef2 = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>, 
    setFile: React.Dispatch<React.SetStateAction<string | null>>,
    setType: React.Dispatch<React.SetStateAction<'video' | 'image' | null>>  
  ) => {
      const file = e.target.files?.[0];
      if (file) {
        // Create object URL for uploaded file
        const url = URL.createObjectURL(file);
        if (file.type.startsWith('image/')) {
          setFile(url);
          setType('image');
        } else if (file.type.startsWith('video/')) {
          setFile(url);
          setType('video');
        }
      } else {
        // If no file is selected, you can use a local asset instead
        // This is just a fallback option
        const localAssets = [
          '/assests/images/image1.jpg',
          '/assests/images/image2.jpg',
          '/assests/images/image3.jpg',
          '/placeholder.svg'
        ];
        // All assets are images, so we can simplify this logic
        const randomAsset = localAssets[Math.floor(Math.random() * localAssets.length)];
        setFile(randomAsset);
        setType('image');
      }
  };
  
  // Function to select local assets without file upload dialog
  const selectLocalAsset = (
    assetPath: string,
    assetType: 'video' | 'image',
    setFile: React.Dispatch<React.SetStateAction<string | null>>,
    setType: React.Dispatch<React.SetStateAction<'video' | 'image' | null>>
  ) => {
    setFile(assetPath);
    setType(assetType);
  };

  // Function to browse local assets from the assets directory
  const browseLocalAssets = (
    setFile: React.Dispatch<React.SetStateAction<string | null>>,
    setType: React.Dispatch<React.SetStateAction<'video' | 'image' | null>>
  ) => {
    // List of available local assets
    const localAssets = [
      { path: '/assests/images/image1.jpg', type: 'image' },
      { path: '/assests/images/image2.jpg', type: 'image' },
      { path: '/assests/images/image3.jpg', type: 'image' },
      { path: '/assests/images/Hydroponic.webp', type: 'image' }
    ];
    
    // For demonstration purposes, we'll just select a random asset
    // In a real application, you might show a modal with thumbnails for selection
    const randomAsset = localAssets[Math.floor(Math.random() * localAssets.length)];
    selectLocalAsset(randomAsset.path, randomAsset.type as 'video' | 'image', setFile, setType);
  };


  return (
    <>
      <div className="pt-20 overflow-x-hidden w-full min-h-screen" style={{maxWidth: '100vw'}}> {/* Padding to offset fixed header */}
      <div className="w-full flex flex-col items-center bg-gradient-to-br from-blue-50 to-green-50 py-20 overflow-hidden">
        <div className="relative group mb-4 w-full max-w-4xl">
            <div className="w-full aspect-video rounded-3xl shadow-2xl border-4 border-blue-200 overflow-hidden cursor-pointer" onClick={() => fileInputRefTop.current?.click()}>
              {uploadedTopFile ? (
                topFileType === 'video' ? (
                  <video src={uploadedTopFile} autoPlay loop muted playsInline className="w-full h-full object-cover group-hover:opacity-80 transition" />
                ) : (
                  <img src={uploadedTopFile} alt="Uploaded Hero" className="w-full h-full object-cover group-hover:opacity-80 transition" />
                )
              ) : (
                <img src="/assests/images/image1.jpg" alt="Investing charts" className="w-full h-full object-cover" onError={handleImageError} />
              )}
            </div>
          <input type="file" accept="video/*,image/*" ref={fileInputRefTop} style={{ display: 'none' }} onChange={(e) => handleFileChange(e, setUploadedTopFile, setTopFileType)} />
          <div className="flex justify-center mt-2">
            <button 
              onClick={() => browseLocalAssets(setUploadedTopFile, setTopFileType)} 
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition">
              Browse Local Assets
            </button>
          </div>
        </div>
      </div>
      
      <div className="w-full flex justify-center mt-16">
        <button onClick={() => navigate('/auth')} className="px-12 py-5 bg-gradient-to-r from-green-600 to-blue-600 text-white font-extrabold rounded-2xl text-xl md:text-3xl shadow-2xl hover:from-blue-600 hover:to-green-600 transition mb-8">
          Sign Up & Start Investing
        </button>
      </div>
      
      <div className="w-full bg-white py-12 flex justify-center overflow-hidden">
        <div className="flex flex-col md:flex-row items-center max-w-6xl w-full gap-8 md:gap-16 px-4 mx-auto" style={{minHeight: '500px'}}>
          <div className="flex-1 flex flex-col items-center justify-center">
             <div className="relative group mb-4 w-full aspect-square max-w-lg">
                <div className="w-full h-full rounded-3xl shadow-2xl border-4 border-blue-200 overflow-hidden cursor-pointer" onClick={() => fileInputRef1.current?.click()}>
                  {uploadedFile1 ? (
                      fileType1 === 'video' ? (
                          <video src={uploadedFile1} autoPlay loop muted playsInline className="w-full h-full object-cover group-hover:opacity-80 transition" />
                      ) : (
                          <img src={uploadedFile1} alt="Uploaded Media 1" className="w-full h-full object-cover group-hover:opacity-80 transition"/>
                      )
                  ) : (
                      <img src="/assests/images/image2.jpg" alt="Finance" className="w-full h-full object-cover" onError={handleImageError}/>
                  )}
                </div>
              <input type="file" accept="video/*,image/*" ref={fileInputRef1} style={{ display: 'none' }} onChange={(e) => handleFileChange(e, setUploadedFile1, setFileType1)}/>
              <div className="flex justify-center mt-2">
                <button 
                  onClick={() => browseLocalAssets(setUploadedFile1, setFileType1)} 
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition">
                  Browse Local Assets
                </button>
              </div>
            </div>
          </div>
          <div className="flex-1 flex flex-col items-start justify-center px-4">
            <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 mb-6 drop-shadow-lg">Invest with Confidence</h1>
            <p className="text-xl md:text-2xl text-gray-700 mb-8 max-w-xl">
              Access real-time analytics, expert insights, and high-potential opportunities. Grow your wealth with our secure, modern platform.
            </p>
            <button className="px-10 py-4 bg-gradient-to-r from-green-600 to-blue-600 text-white font-bold rounded-xl text-lg md:text-2xl shadow-lg hover:from-blue-600 hover:to-green-600 transition" onClick={() => navigate('/auth')}>
              Get Started
            </button>
          </div>
        </div>
      </div>
      
      <div className="w-full bg-white py-16 flex justify-center overflow-hidden">
        <div className="flex flex-col md:flex-row-reverse items-center max-w-6xl w-full gap-8 md:gap-16 px-4 mx-auto">
          <div className="flex-1 flex flex-col items-center justify-center">
             <div className="relative group mb-4 w-full aspect-square max-w-lg">
                <div className="w-full h-full rounded-3xl shadow-2xl border-4 border-green-200 overflow-hidden cursor-pointer" onClick={() => fileInputRef2.current?.click()}>
                    {uploadedFile2 ? (
                        fileType2 === 'video' ? (
                            <video src={uploadedFile2} autoPlay loop muted playsInline className="w-full h-full object-cover group-hover:opacity-80 transition" />
                        ) : (
                            <img src={uploadedFile2} alt="Uploaded Media 2" className="w-full h-full object-cover group-hover:opacity-80 transition"/>
                        )
                    ) : (
                        <img src={image2} alt="Default Hero 2" className="w-full h-full object-cover group-hover:opacity-80 transition" />
                    )}
                </div>
              <input type="file" accept="video/*,image/*" ref={fileInputRef2} style={{ display: 'none' }} onChange={(e) => handleFileChange(e, setUploadedFile2, setFileType2)}/>
              <div className="flex justify-center mt-2">
                <button 
                  onClick={() => browseLocalAssets(setUploadedFile2, setFileType2)} 
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition">
                  Browse Local Assets
                </button>
              </div>
            </div>
          </div>
          <div className="flex-1 flex flex-col items-start justify-center px-4">
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-6">For your investing and trading</h2>
            <hr className="w-16 border-t-2 border-gray-300 mb-8" />
            <div className="mb-10">
              <div className="text-xs font-semibold text-gray-500 mb-2">SELF-DIRECTED INVESTING</div>
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">Take full control of your trades</h3>
              <p className="text-gray-700 mb-4 text-base md:text-lg">Whether you’re looking for 100% coverage of all common stocks across Canadian and US markets, low-fee options trading, or margin interest rates lower than your bank, we’ve got you covered. Plus, buy, sell, and stake 100+ cryptocurrencies.</p>
              <button className="px-6 py-2 bg-gray-900 text-white rounded-full font-semibold text-base md:text-lg shadow hover:bg-gray-800 transition">Start trading</button>
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-500 mb-2">MANAGED INVESTING</div>
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">Custom portfolios, designed by experts</h3>
              <p className="text-gray-700 mb-4 text-base md:text-lg">Professionally managed and tailored to your goals, we’ll diversify your investments to maximize returns and minimize risk.</p>
              <button className="px-6 py-2 bg-gray-900 text-white rounded-full font-semibold text-base md:text-lg shadow hover:bg-gray-800 transition">Make me a portfolio</button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-16 px-4 overflow-x-hidden">
        <div className="max-w-5xl mx-auto w-full">
          <div className="grid md:grid-cols-2 gap-12 mb-16">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-green-700 mb-4 flex items-center gap-2"><HelpCircle className="w-6 h-6" /> Why Invest Here?</h2>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Exclusive access to early-stage, high-potential startups</li>
                <li>Curated deal flow across diverse sectors</li>
                <li>Advanced analytics and due diligence tools</li>
                <li>Secure, transparent transactions</li>
              </ul>
            </div>
            <div className="bg-gradient-to-br from-green-100 to-blue-100 rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-blue-700 mb-4 flex items-center gap-2"><CheckCircle className="w-6 h-6" /> Your Advantage</h2>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Deal Flow Dashboard for real-time insights</li>
                <li>Due Diligence Suite for streamlined analysis</li>
                <li>Portfolio tracking and performance metrics</li>
                <li>Direct access to founders and teams</li>
              </ul>
            </div>
          </div>
          
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-green-900 mb-8 text-center">Key Products for Investors</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {investorProducts.map((product, idx) => (
                <div key={idx} className="bg-white rounded-xl shadow-md p-6 text-center flex flex-col items-center">
                  <img src={product.image} alt={product.name} className="w-32 h-32 object-cover rounded-xl mb-4 shadow-lg"/>
                  <h3 className="text-xl font-bold mb-2">{product.name}</h3>
                  <p className="text-gray-600 mb-2">{product.desc}</p>
                  <span className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">For Investors</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-green-900 mb-6 text-center">Why Choose Us?</h2>
            <ul className="grid md:grid-cols-2 gap-8 text-lg text-gray-700">
              <li className="flex items-start gap-3"><CheckCircle className="w-6 h-6 text-green-500 mt-1" /> Curated, high-quality deal flow</li>
              <li className="flex items-start gap-3"><CheckCircle className="w-6 h-6 text-blue-500 mt-1" /> Advanced analytics and due diligence</li>
              <li className="flex items-start gap-3"><CheckCircle className="w-6 h-6 text-purple-500 mt-1" /> Secure, transparent transactions</li>
              <li className="flex items-start gap-3"><CheckCircle className="w-6 h-6 text-pink-500 mt-1" /> Direct access to founders and teams</li>
            </ul>
          </div>
          
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-green-900 mb-6 text-center">Investor FAQs</h2>
            <div className="space-y-4">
              {investorFAQs.map((faq, idx) => (
                <div key={idx} className="bg-white rounded-xl shadow p-4">
                  <div className="font-bold text-lg text-green-700 mb-2">{faq.q}</div>
                  <div className="text-gray-700">{faq.a}</div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-green-900 mb-6 text-center">Market Insights</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-gradient-to-br from-green-100 to-green-300 rounded-xl p-6 text-center">
                <DollarSign className="w-8 h-8 mx-auto text-green-700 mb-2" />
                <div className="text-2xl font-bold text-green-900">$125M+</div>
                <div className="text-gray-700">Total Funding on Platform</div>
              </div>
              <div className="bg-gradient-to-br from-blue-100 to-blue-300 rounded-xl p-6 text-center">
                <Users className="w-8 h-8 mx-auto text-blue-700 mb-2" />
                <div className="text-2xl font-bold text-blue-900">1,250+</div>
                <div className="text-gray-700">Active Investors</div>
              </div>
              <div className="bg-gradient-to-br from-purple-100 to-purple-300 rounded-xl p-6 text-center">
                <BarChart3 className="w-8 h-8 mx-auto text-purple-700 mb-2" />
                <div className="text-2xl font-bold text-purple-900">87%</div>
                <div className="text-gray-700">Success Rate</div>
              </div>
            </div>
          </div>
          
          <div className="text-center mt-12">
            <button onClick={() => navigate('/auth')} className="px-10 py-4 bg-gradient-to-r from-green-600 to-blue-600 text-white font-bold rounded-xl text-xl md:text-2xl shadow-lg hover:from-blue-600 hover:to-green-600 transition">Sign Up & Start Investing</button>
          </div>

      
        </div>
      </div>
    </div>
    <MeetingSidebar isOpen={showMeetings} onClose={() => setShowMeetings(false)} />
    </>
  );
};
