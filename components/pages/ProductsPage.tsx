import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, Star, TrendingUp, Rocket, Heart, Eye, X, CheckCircle, TrendingDown } from 'lucide-react';

const categoriesData = [
  {
    tag: 'AgriTech',
    product: {
      name: 'Hydroponics Revolution',
      image: '/images/hydroponics.jpg',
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
      image: '/images/ecg-smart-monitor.jpg',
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

// Express Interest Popup Component
const ExpressInterestPopup: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void; 
  productName: string;
  tag: string;
}> = ({ isOpen, onClose, productName, tag }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleFund = () => {
    navigate('/founders');
    window.scrollTo(0, 0);
    onClose();
  };

  const handleInvest = () => {
    navigate('/investors');
    window.scrollTo(0, 0);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">Express Interest in {productName}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>
        <div className="p-6">
          <p className="text-gray-600 mb-6 text-center">
            Choose how you'd like to engage with this {tag} product:
          </p>
          <div className="space-y-4">
            <button
              onClick={handleFund}
              className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg transition-colors"
            >
              <Rocket size={20} />
              Fund - I want to support this project
            </button>
            <button
              onClick={handleInvest}
              className="w-full flex items-center justify-center gap-3 bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-lg transition-colors"
            >
              <DollarSign size={20} />
              Invest - I want to invest in this opportunity
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Product Detail Popup Component
const ProductDetailPopup: React.FC<{
    product: any;
    tag: string;
    isOpen: boolean;
    onClose: () => void;
    onLike: (productId: string) => void;
    isLiked: boolean;
    likeCount: number;
}> = ({ product, tag, isOpen, onClose, onLike, isLiked, likeCount }) => {
    if (!isOpen) return null;

    const colorVariants = {
        'AgriTech': { tagBg: 'bg-green-100', tagText: 'text-green-800', border: 'border-green-500', button: 'bg-green-600 hover:bg-green-700' },
        'HealthTech': { tagBg: 'bg-red-100', tagText: 'text-red-800', border: 'border-red-500', button: 'bg-red-600 hover:bg-red-700' },
        'FinTech': { tagBg: 'bg-blue-100', tagText: 'text-blue-800', border: 'border-blue-500', button: 'bg-blue-600 hover:bg-blue-700' },
        'GreenTech': { tagBg: 'bg-lime-100', tagText: 'text-lime-800', border: 'border-lime-500', button: 'bg-lime-600 hover:bg-lime-700' },
        'MedTech': { tagBg: 'bg-purple-100', tagText: 'text-purple-800', border: 'border-purple-500', button: 'bg-purple-600 hover:bg-purple-700' },
        'EduTech': { tagBg: 'bg-amber-100', tagText: 'text-amber-800', border: 'border-amber-500', button: 'bg-amber-600 hover:bg-amber-700' },
    } as const;
    const variants = (colorVariants as any)[tag] || colorVariants.AgriTech;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
                <div className="flex justify-between items-center p-6 border-b">
                    <h2 className="text-2xl font-bold text-gray-900">{product.name}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>

                <div className="grid md:grid-cols-2">
                    <div className="relative">
                        <img src={product.image} alt={product.name} className="w-full h-96 object-cover" />
                        <div className={`absolute top-4 left-4 ${variants.tagBg} ${variants.tagText} text-xs font-bold px-3 py-1 rounded-full`}>
                            {product.stage || 'Active'}
                        </div>
                        <div className={`absolute top-4 right-4 ${variants.tagBg} ${variants.tagText} text-xs font-bold px-3 py-1 rounded-full`}>
                            {tag}
                        </div>
                    </div>

                    <div className="p-6 flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => onLike(product._id || product.name)}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                                            isLiked
                                                ? 'bg-red-100 text-red-600 hover:bg-red-200'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        <Heart size={20} className={isLiked ? 'fill-current' : ''} />
                                        <span className="font-semibold">{likeCount}</span>
                                    </button>
                                </div>
                                <div className="flex items-center gap-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} size={20} className={i < (product.rating || 5) ? 'text-yellow-400 fill-current' : 'text-gray-300'} />
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                                <div className="flex items-center gap-2">
                                    <DollarSign size={16} className="text-gray-400" />
                                    <div>
                                        <span className="font-bold text-gray-800">Market Size:</span>
                                        <br />{product.marketSize || 'N/A'}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <TrendingUp size={16} className="text-gray-400" />
                                    <div>
                                        <span className="font-bold text-gray-800">Growth Rate:</span>
                                        <br />{product.growthRate || 'N/A'}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 col-span-2">
                                    <Rocket size={16} className="text-gray-400" />
                                    <div>
                                        <span className="font-bold text-gray-800">Funding:</span>
                                        <br />{product.funding || 'N/A'}
                                    </div>
                                </div>
                            </div>

                            <div className="mb-4">
                                <h4 className="font-semibold text-gray-800 mb-2">Description</h4>
                                <p className="text-gray-700 leading-relaxed">{product.description}</p>
                            </div>

                            {product.features && product.features.length > 0 && (
                                <div className="mb-4">
                                    <h4 className="font-semibold text-gray-800 mb-2">Key Features</h4>
                                    <ul className="list-disc list-inside text-gray-700 space-y-1">
                                        {product.features.map((feature: string, index: number) => (
                                            <li key={index}>{feature}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-4 mt-6">
                            <button
                                onClick={() => onLike(product._id || product.name)}
                                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${
                                    isLiked
                                        ? 'bg-red-600 text-white hover:bg-red-700'
                                        : 'bg-gray-600 text-white hover:bg-gray-700'
                                }`}
                            >
                                <Heart size={20} className={isLiked ? 'fill-current' : ''} />
                                {isLiked ? 'Liked' : 'Like Product'}
                            </button>
                            <button
                                onClick={() => window.open(product.pitchDeckUrl || '#', '_blank')}
                                className={`${variants.button} text-white font-bold py-3 px-6 rounded-lg shadow-md hover:scale-105 transition-transform flex items-center gap-2`}
                                disabled={!product.pitchDeckUrl}
                            >
                                <Eye size={20} />
                                View Pitch Deck
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CategoryProductCard: React.FC<typeof categoriesData[0] & {
    onLike: (productId: string) => void;
    likedProducts: string[];
    likeCounts: { [key: string]: number };
}> = ({ tag, product, onLike, likedProducts, likeCounts }) => {
    const navigate = useNavigate();
    const [isExpanded, setIsExpanded] = useState(false);
    const [showDetailPopup, setShowDetailPopup] = useState(false);
    const [showExpressPopup, setShowExpressPopup] = useState(false);

    const colorVariants = {
        'AgriTech': { tagBg: 'bg-green-100', tagText: 'text-green-800', border: 'border-green-500', button: 'bg-green-600 hover:bg-green-700' },
        'HealthTech': { tagBg: 'bg-red-100', tagText: 'text-red-800', border: 'border-red-500', button: 'bg-red-600 hover:bg-red-700' },
        'FinTech': { tagBg: 'bg-blue-100', tagText: 'text-blue-800', border: 'border-blue-500', button: 'bg-blue-600 hover:bg-blue-700' },
        'GreenTech': { tagBg: 'bg-lime-100', tagText: 'text-lime-800', border: 'border-lime-500', button: 'bg-lime-600 hover:bg-lime-700' },
        'MedTech': { tagBg: 'bg-purple-100', tagText: 'text-purple-800', border: 'border-purple-500', button: 'bg-purple-600 hover:bg-purple-700' },
        'EduTech': { tagBg: 'bg-amber-100', tagText: 'text-amber-800', border: 'border-amber-500', button: 'bg-amber-600 hover:bg-amber-700' },
    } as const;
    const variants = (colorVariants as any)[tag] || colorVariants.AgriTech;

    const productId = product.name; // Use name as identifier for static data
    const isLiked = likedProducts.includes(productId);
    const likeCount = likeCounts[productId] || 0;

    return (
        <div className="py-12">
            <div className={`flex items-center gap-4 mb-6 border-l-4 ${variants.border} pl-4`}>
                <div className={`${variants.tagBg} ${variants.tagText} text-2xl font-bold px-4 py-2 rounded-full`}>{tag}</div>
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
                                <h3 className="text-2xl font-bold text-gray-900">{product.name}</h3>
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
                            <button
                                onClick={() => setShowExpressPopup(true)}
                                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${variants.button} text-white hover:scale-105`}
                            >
                                <TrendingDown size={20} />
                                Express Interest
                            </button>
                            <button
                                onClick={() => setShowDetailPopup(true)}
                                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all bg-gray-600 hover:bg-gray-700 text-white hover:scale-105`}
                            >
                                <Eye size={20} />
                                View Details
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Express Interest Popup */}
            <ExpressInterestPopup
                isOpen={showExpressPopup}
                onClose={() => setShowExpressPopup(false)}
                productName={product.name}
                tag={tag}
            />

            {/* Product Detail Popup */}
            <ProductDetailPopup
                product={product}
                tag={tag}
                isOpen={showDetailPopup}
                onClose={() => setShowDetailPopup(false)}
                onLike={onLike}
                isLiked={isLiked}
                likeCount={likeCount}
            />
        </div>
    )
}

export const ProductsPage: React.FC = () => {
    const [likedProducts, setLikedProducts] = useState<string[]>([]);
    const [likeCounts, setLikeCounts] = useState<{ [key: string]: number }>({});
    const [userToken, setUserToken] = useState<string | null>(null);

    useEffect(() => {
        // Get user token for API calls
        const token = localStorage.getItem('userInfo')
            ? JSON.parse(localStorage.getItem('userInfo') || '{}').token
            : null;
        setUserToken(token);

        // Load user's liked products if logged in
        if (token) {
            fetchUserLikes(token);
        }

        // Load persistent like data from localStorage
        const storedLikes = localStorage.getItem('productLikes');
        const storedCounts = localStorage.getItem('productLikeCounts');

        if (storedLikes) {
            setLikedProducts(JSON.parse(storedLikes));
        }

        if (storedCounts) {
            setLikeCounts(JSON.parse(storedCounts));
        } else {
            // Initialize like counts for static data if not in localStorage
            const initialCounts: { [key: string]: number } = {};
            categoriesData.forEach(category => {
                initialCounts[category.product.name] = Math.floor(Math.random() * 50) + 10;
            });
            setLikeCounts(initialCounts);
            localStorage.setItem('productLikeCounts', JSON.stringify(initialCounts));
        }
    }, []);

    const fetchUserLikes = async (token: string) => {
        try {
            const response = await fetch('/api/product-interest/my-interests', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                const likedProductIds = data.interests?.map((interest: any) =>
                    interest.product?.name || interest.product
                ) || [];
                setLikedProducts(likedProductIds);
            }
        } catch (error) {
            console.error('Error fetching user likes:', error);
        }
    };

    const handleLike = async (productId: string) => {
        const isCurrentlyLiked = likedProducts.includes(productId);
        const newLikedProducts = isCurrentlyLiked
            ? likedProducts.filter(id => id !== productId)
            : [...likedProducts, productId];

        const newLikeCounts = {
            ...likeCounts,
            [productId]: isCurrentlyLiked
                ? Math.max(0, (likeCounts[productId] || 0) - 1)
                : (likeCounts[productId] || 0) + 1
        };

        // Update state immediately for UI responsiveness
        setLikedProducts(newLikedProducts);
        setLikeCounts(newLikeCounts);

        // Persist to localStorage
        localStorage.setItem('productLikes', JSON.stringify(newLikedProducts));
        localStorage.setItem('productLikeCounts', JSON.stringify(newLikeCounts));

        // If user is logged in, also update server
        if (userToken) {
            try {
                if (isCurrentlyLiked) {
                    // Unlike the product
                    await fetch(`/api/product-interest/${productId}`, {
                        method: 'DELETE',
                        headers: {
                            'Authorization': `Bearer ${userToken}`
                        }
                    });
                } else {
                    // Like the product
                    await fetch('/api/product-interest/log', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${userToken}`
                        },
                        body: JSON.stringify({
                            product: productId,
                            category: categoriesData.find(cat => cat.product.name === productId)?.tag || 'General',
                            source: 'Platform'
                        })
                    });
                }
            } catch (error) {
                console.error('Error updating like on server:', error);
                // Don't show error to user since localStorage update succeeded
            }
        }
    };

    return (
        <div className="bg-gray-50/50 py-24">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">Our Products</h1>
                </div>
                <div className="space-y-12">
                    {categoriesData.map(category => (
                        <CategoryProductCard
                            key={category.tag}
                            {...category}
                            onLike={handleLike}
                            likedProducts={likedProducts}
                            likeCounts={likeCounts}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};
