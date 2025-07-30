
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, Star, TrendingUp, Rocket } from 'lucide-react';

const categoriesData = [
  {
    tag: 'AgriTech',
    product: {
      name: 'Hydroponics Revolution',
      image: 'https://images.unsplash.com/photo-1625246333195-78d9c3874449?q=80&w=2070&auto=format&fit=crop',
      stage: 'Beta Testing',
      rating: 5,
      marketSize: '$15.77B by 2025',
      growthRate: '+22.5% CAGR',
      funding: '$2.5M Seed Round',
      description: 'Advanced soilless growing systems for sustainable agriculture. Our solution increases crop yield by up to 3x while using 90% less water than traditional farming. Ideal for urban environments and controlled-climate agriculture.'
    }
  },
  {
    tag: 'HealthTech',
    product: {
      name: 'ECG Smart Monitor',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=2070&auto=format&fit=crop',
      stage: 'Clinical Trials',
      rating: 4,
      marketSize: '$8.3B by 2026',
      growthRate: '+18.2% CAGR',
      funding: '$5M Series A',
      description: 'AI-powered electrocardiogram monitoring systems. Provides real-time heart health data to users and doctors, enabling early detection of cardiac anomalies and potentially life-saving interventions. Integrates seamlessly with smart devices.'
    }
  },
  {
    tag: 'FinTech',
    product: {
      name: 'Decentralized Finance Hub',
      image: 'https://images.unsplash.com/photo-1642145459314-28a15f00a7ac?q=80&w=2070&auto=format&fit=crop',
      stage: 'Launched',
      rating: 5,
      marketSize: '$13.7B by 2026',
      growthRate: '+42.5% CAGR',
      funding: '$10M Series B',
      description: 'A comprehensive platform for accessing decentralized financial services. Users can lend, borrow, and trade digital assets securely without intermediaries, leveraging the power of blockchain technology for transparent and efficient transactions.'
    }
  },
  {
    tag: 'GreenTech',
    product: {
        name: 'Carbon Capture Systems',
        image: 'https://images.unsplash.com/photo-1664929388333-a3a5f59e0487?q=80&w=2070&auto=format&fit=crop',
        stage: 'Pilot Program',
        rating: 4,
        marketSize: '$15.2B by 2027',
        growthRate: '+19.2% CAGR',
        funding: '$8M Grant',
        description: 'Innovative technology to capture CO2 emissions directly from industrial sources. Our modular systems can be retrofitted to existing facilities, helping heavy industries reduce their carbon footprint and meet climate targets.'
    }
  },
  {
    tag: 'MedTech',
    product: {
        name: 'Robotic Surgical Assistants',
        image: 'https://images.unsplash.com/photo-1581093450021-4a7360e9a1c8?q=80&w=2070&auto=format&fit=crop',
        stage: 'FDA Approved',
        rating: 5,
        marketSize: '$12.9B by 2025',
        growthRate: '+14.8% CAGR',
        funding: '$20M Series C',
        description: 'High-precision robotic arms that assist surgeons in complex procedures. Enhances surgical accuracy, reduces recovery times, and enables minimally invasive techniques, improving patient outcomes and hospital efficiency.'
    }
  },
  {
    tag: 'EduTech',
    product: {
        name: 'AI-Powered Learning Platform',
        image: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=2070&auto=format&fit=crop',
        stage: 'Scaling',
        rating: 4,
        marketSize: '$429B by 2027',
        growthRate: '+19.9% CAGR',
        funding: '$15M Series B',
        description: 'A personalized learning experience using artificial intelligence. The platform adapts to each student\'s learning pace and style, providing customized content, interactive exercises, and real-time feedback to maximize educational outcomes.'
    }
  },
];

const CategoryProductCard: React.FC<typeof categoriesData[0]> = ({ tag, product }) => {
    const navigate = useNavigate();
    const [isExpanded, setIsExpanded] = useState(false);

    const colorVariants = {
        'AgriTech': { tagBg: 'bg-green-100', tagText: 'text-green-800', border: 'border-green-500', button: 'bg-green-600 hover:bg-green-700' },
        'HealthTech': { tagBg: 'bg-red-100', tagText: 'text-red-800', border: 'border-red-500', button: 'bg-red-600 hover:bg-red-700' },
        'FinTech': { tagBg: 'bg-blue-100', tagText: 'text-blue-800', border: 'border-blue-500', button: 'bg-blue-600 hover:bg-blue-700' },
        'GreenTech': { tagBg: 'bg-lime-100', tagText: 'text-lime-800', border: 'border-lime-500', button: 'bg-lime-600 hover:bg-lime-700' },
        'MedTech': { tagBg: 'bg-purple-100', tagText: 'text-purple-800', border: 'border-purple-500', button: 'bg-purple-600 hover:bg-purple-700' },
        'EduTech': { tagBg: 'bg-amber-100', tagText: 'text-amber-800', border: 'border-amber-500', button: 'bg-amber-600 hover:bg-amber-700' },
    };
    const variants = colorVariants[tag as keyof typeof colorVariants] || colorVariants.AgriTech;

    return (
        <div className="py-12">
            <div className={`flex items-center gap-4 mb-6 border-l-4 ${variants.border} pl-4`}>
                <div className={`${variants.tagBg} ${variants.tagText} text-sm font-bold px-3 py-1 rounded-full`}>{tag}</div>
                <p className="text-gray-600 text-lg">Revolutionary solutions transforming the industry.</p>
            </div>
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="grid md:grid-cols-2">
                    <div className="relative">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover min-h-[300px]" />
                        <div className={`absolute top-4 left-4 ${variants.tagBg} ${variants.tagText} text-xs font-bold px-3 py-1 rounded-full`}>{product.stage}</div>
                    </div>
                    <div className="p-8 flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="text-4xl font-bold text-gray-900">{product.name}</h3>
                                <div className="flex items-center gap-1">
                                    {[...Array(5)].map((_, i) => <Star key={i} size={20} className={i < product.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'} />)}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                                <div className="flex items-center gap-2"><DollarSign size={16} className="text-gray-400"/> <div><span className="font-bold text-gray-800">Market Size:</span> {product.marketSize}</div></div>
                                <div className="flex items-center gap-2"><TrendingUp size={16} className="text-gray-400"/> <div><span className="font-bold text-gray-800">Growth Rate:</span> {product.growthRate}</div></div>
                                <div className="flex items-center gap-2 col-span-2"><Rocket size={16} className="text-gray-400"/> <div><span className="font-bold text-gray-800">Funding:</span> {product.funding}</div></div>
                            </div>
                            <p className={`text-gray-700 transition-all duration-300 ${isExpanded ? 'max-h-full' : 'max-h-12 overflow-hidden'}`}>
                                {product.description}
                            </p>
                            <button onClick={() => setIsExpanded(!isExpanded)} className="text-indigo-600 font-semibold text-sm hover:underline mt-2">
                                {isExpanded ? 'Read Less' : 'Read More'}
                            </button>
                        </div>
                        <div className="flex items-center gap-4 mt-6">
                            <button onClick={() => navigate('/auth')} className={`${variants.button} text-white font-bold py-3 px-6 rounded-lg shadow-md hover:scale-105 transition-transform`}>Express Interest</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export const ProductsPage: React.FC = () => {
    return (
        <div className="bg-gray-50/50 py-24">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">Our Products</h1>
                    <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">Discover groundbreaking technologies that are reshaping industries and creating unprecedented opportunities.</p>
                </div>
                <div className="space-y-12">
                    {categoriesData.map(category => (
                        <CategoryProductCard key={category.tag} {...category} />
                    ))}
                </div>
            </div>
        </div>
    );
};
