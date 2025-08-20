import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, DollarSign, Target, Award, TrendingUp, Star, Rocket, Trees, Droplets, HeartPulse, Cpu } from 'lucide-react';

// --- DATA --- //

// Using local placeholder images to avoid ORB blocking issues
const slides = [
    { imageUrl: "/assests/images/hydro2.jpg", title: "HYDROPONICS", category: "AgriTech" },
    { imageUrl: "/assests/images/ecg.png", title: "ECG", category: "HealthTech" },
    { imageUrl: "/assests/images/generated-image.png", title: "TERRACE GARDEN", category: "GreenTech" },
    { imageUrl: "/assests/images/open1.png", title: "OPEN FARM", category: "FinTech" }
];

// Fallback function for image loading errors
const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = '/placeholder.svg';
    console.log('Image failed to load, using placeholder');
};

const categoriesData = [
  { tag: 'AgriTech', product: { name: 'Hydroponics', image: '/assests/images/Hydroponic.webp', stage: 'Beta Testing', rating: 5, marketSize: '$15.77B by 2025', growthRate: '+22.5% CAGR', funding: '$2.5M Seed Round', description: 'Advanced soilless growing systems for sustainable agriculture. Our solution increases crop yield by up to 3x while using 90% less water than traditional farming. Ideal for urban environments and controlled-climate agriculture.' } },
  { tag: 'HealthTech', product: { name: 'ECG Smart Monitor', image: '/assests/images/ecg1.jpg', stage: 'Clinical Trials', rating: 4, marketSize: '$8.3B by 2026', growthRate: '+18.2% CAGR', funding: '$5M Series A', description: 'AI-powered electrocardiogram monitoring systems. Provides real-time heart health data to users and doctors, enabling early detection of cardiac anomalies and potentially life-saving interventions. Integrates seamlessly with smart devices.' } },
  { tag: 'FinTech', product: { name: 'HPS', image: '/assests/images/open.png', stage: 'Launched', rating: 5, marketSize: '$13.7B by 2026', growthRate: '+42.5% CAGR', funding: '$10M Series B', description: 'A comprehensive platform for accessing decentralized financial services. Users can lend, borrow, and trade digital assets securely without intermediaries, leveraging the power of blockchain technology for transparent and efficient transactions.' } },
  { tag: 'GreenTech', product: { name: 'Terrace Garden', image: '/assests/images/t.jpeg', stage: 'Pilot Program', rating: 4, marketSize: '$15.2B by 2027', growthRate: '+19.2% CAGR', funding: '$8M Grant', description: 'Innovative technology to capture CO2 emissions directly from industrial sources. Our modular systems can be retrofitted to existing facilities, helping heavy industries reduce their carbon footprint and meet climate targets.' } },
  { tag: 'MedTech', product: { name: 'Med360', image: '/assests/images/med.png', stage: 'FDA Approved', rating: 5, marketSize: '$12.9B by 2025', growthRate: '+14.8% CAGR', funding: '$20M Series C', description: 'High-precision robotic arms that assist surgeons in complex procedures. Enhances surgical accuracy, reduces recovery times, and enables minimally invasive techniques, improving patient outcomes and hospital efficiency.' } },
  { tag: 'EduTech', product: { name: 'D School', image: '/assests/images/dschool.png', stage: 'Scaling', rating: 4, marketSize: '$429B by 2027', growthRate: '+19.9% CAGR', funding: '$15M Series B', description: 'A personalized learning experience using artificial intelligence. The platform adapts to each student\'s learning pace and style, providing customized content, interactive exercises, and real-time feedback to maximize educational outcomes.' } },
];

const solutionsData = [
    { title: "Hydroponics", icon: <Droplets className="w-6 h-6 text-green-500" />, problem: "Traditional soil-based agriculture faces challenges including water wastage, soil degradation, and limited growing space.", solution: "Our hydroponic systems use 90% less water than traditional farming, eliminate soil issues, and can be set up in urban environments with limited space. These systems provide faster plant growth and higher yields year-round.", benefits: ["90% water conservation compared to traditional farming.", "Year-round crop production regardless of weather.", "Higher yields in smaller spaces.", "Pesticide-free and organic produce.", "Reduced transportation costs for urban areas."], image: "/assests/images/hydro1.webp", color: "green" },
    { title: "ECG", icon: <HeartPulse className="w-6 h-6 text-red-500" />, problem: "Conventional ECG monitoring is often limited to clinical settings, expensive to deploy, and lacks real-time data analysis capabilities.", solution: "Our portable ECG solutions offer continuous monitoring outside hospitals. A-powered early warning systems and remote physician access. This technology helps identify cardiac events before they become life-threatening.", benefits: ["24/7 continuous cardiac monitoring at home.", "AI-powered early detection of irregularities.", "Instant alerts to healthcare providers.", "Reduced hospital visits and healthcare costs.", "Peace of mind for patients and families."], image: "/assests/images/ecg2.jpg", color: "red" },
    { title: "HPS Systems", icon: <Cpu className="w-6 h-6 text-blue-500" />, problem: "Traditional computing systems often lack the power and efficiency needed for complex enterprise operations and data processing.", solution: "Our HPS systems provide advanced computing power with optimized energy efficiency, scalable architecture, and integrated security features for modern enterprise needs.", benefits: ["Enhanced processing power for complex operations.", "Energy-efficient computing solutions.", "Scalable architecture for growing businesses.", "Advanced security and data protection.", "Reduced operational costs and downtime."], image: "/assests/images/t2.webp", color: "blue" },
    { title: "Terrace Garden", icon: <Trees className="w-6 h-6 text-emerald-500" />, problem: "Urban residents often lack access to fresh produce and green spaces, leading to poor nutrition and a disconnection from nature.", solution: "Our terrace garden solutions enable urban dwellers to grow fresh produce at home using smart irrigation, monitoring systems, and space-efficient designs.", benefits: ["Fresh, organic produce at home.", "Automated irrigation and monitoring.", "Space-efficient vertical growing systems.", "Educational value for families.", "Reduced carbon footprint from food transport."], image: "/assests/images/t1.jpeg", color: "emerald" },
];

const aboutValues = [
    { icon: <Target className="w-10 h-10 text-blue-500" />, title: "Innovation", description: "Pushing boundaries with cutting-edge technology solutions that address real-world challenges." },
    { icon: <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse" />, title: "Collaboration", description: "Building strong partnerships with founders, investors, and communities worldwide." },
    { icon: <Award className="w-10 h-10 text-purple-500" />, title: "Excellence", description: "Committed to delivering the highest quality results that exceed expectations." },
];

// --- SUB-COMPONENTS --- //

const HeroCarousel = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const nextSlide = () => setCurrentIndex(prev => (prev === slides.length - 1 ? 0 : prev + 1));
    const prevSlide = () => setCurrentIndex(prev => (prev === 0 ? slides.length - 1 : prev - 1));
    useEffect(() => {
        const timer = setTimeout(nextSlide, 5000);
        return () => clearTimeout(timer);
    }, [currentIndex]);

    return (
         <section id="home" className="relative h-screen w-full">
            {slides.map((slide, index) => (
                 <div key={index} className={`absolute top-0 left-0 w-full h-full transition-opacity duration-1000 ${index === currentIndex ? 'opacity-100' : 'opacity-0'}`}>
                    <img 
                        src={slide.imageUrl} 
                        alt={slide.title} 
                        className="w-full h-full object-cover" 
                        onError={handleImageError}
                    />
                    <div className="absolute inset-0 bg-black/50"></div>
                 </div>
            ))}
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 text-center text-white p-4">
                <p className="text-xl md:text-2xl font-light hero-text-shadow mb-2">{slides[currentIndex].category}</p>
                <h1 className="text-5xl md:text-7xl font-bold hero-text-shadow">{slides[currentIndex].title}</h1>
            </div>
             <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex space-x-3">
                {slides.map((_, index) => (
                    <button key={index} onClick={() => setCurrentIndex(index)} className={`w-3 h-3 rounded-full transition-all duration-300 ${currentIndex === index ? 'bg-white scale-125' : 'bg-white/50 hover:bg-white'}`}></button>
                ))}
            </div>
            <button onClick={prevSlide} className="absolute top-1/2 left-5 -translate-y-1/2 bg-white/20 text-white p-2 rounded-full hover:bg-white/40 transition-colors duration-300"><ChevronLeft size={24} /></button>
            <button onClick={nextSlide} className="absolute top-1/2 right-5 -translate-y-1/2 bg-white/20 text-white p-2 rounded-full hover:bg-white/40 transition-colors duration-300"><ChevronRight size={24} /></button>
        </section>
    );
};

const ProductsSection: React.FC = () => {
    const CategoryProductCard: React.FC<typeof categoriesData[0]> = ({ tag, product }) => {
        const [isExpanded, setIsExpanded] = useState(false);
        const colorVariants = { 'AgriTech': { tagBg: 'bg-green-100', tagText: 'text-green-800', border: 'border-green-500', button: 'bg-green-600 hover:bg-green-700' }, 'HealthTech': { tagBg: 'bg-red-100', tagText: 'text-red-800', border: 'border-red-500', button: 'bg-red-600 hover:bg-red-700' }, 'FinTech': { tagBg: 'bg-blue-100', tagText: 'text-blue-800', border: 'border-blue-500', button: 'bg-blue-600 hover:bg-blue-700' }, 'GreenTech': { tagBg: 'bg-lime-100', tagText: 'text-lime-800', border: 'border-lime-500', button: 'bg-lime-600 hover:bg-lime-700' }, 'MedTech': { tagBg: 'bg-purple-100', tagText: 'text-purple-800', border: 'border-purple-500', button: 'bg-purple-600 hover:bg-purple-700' }, 'EduTech': { tagBg: 'bg-amber-100', tagText: 'text-amber-800', border: 'border-amber-500', button: 'bg-amber-600 hover:bg-amber-700' } };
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
                            <img 
                                src={product.image} 
                                alt={product.name} 
                                className="w-full h-auto object-contain" 
                                onError={handleImageError}
                            />
                            <div className={`absolute top-4 left-4 ${variants.tagBg} ${variants.tagText} text-xs font-bold px-3 py-1 rounded-full`}>{product.stage}</div>
                        </div>
                        <div className="p-8 flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-2"><h3 className="text-4xl font-bold text-gray-900">{product.name}</h3><div className="flex items-center gap-1">{[...Array(5)].map((_, i) => <Star key={i} size={20} className={i < product.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'} />)}</div></div>
                                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                                    <div className="flex items-center gap-2"><DollarSign size={16} className="text-gray-400"/> <div><span className="font-bold text-gray-800">Market Size:</span> {product.marketSize}</div></div>
                                    <div className="flex items-center gap-2"><TrendingUp size={16} className="text-gray-400"/> <div><span className="font-bold text-gray-800">Growth Rate:</span> {product.growthRate}</div></div>
                                    <div className="flex items-center gap-2 col-span-2"><Rocket size={16} className="text-gray-400"/> <div><span className="font-bold text-gray-800">Funding:</span> {product.funding}</div></div>
                                </div>
                                <p className={`text-gray-700 transition-all duration-300 ${isExpanded ? 'max-h-full' : 'max-h-12 overflow-hidden'}`}>{product.description}</p>
                                <button onClick={() => setIsExpanded(!isExpanded)} className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors duration-300">{isExpanded ? 'Show Less' : 'Learn More'}</button>
                            </div>
                            <div className="mt-4">
                                <button onClick={() => {}} className={`w-full py-3 text-center rounded-full font-semibold transition-all duration-300 ${variants.button} text-white`}>
                                    Explore {tag} Solutions
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <section id="products" className="py-24">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4">Our Innovative Products</h2>
                    <p className="text-lg md:text-xl text-gray-600">Cutting-edge solutions designed to transform industries and improve lives.</p>
                </div>
                <div className="grid md:grid-cols-2 gap-12">
                    {categoriesData.map((category, index) => (
                        <CategoryProductCard key={index} {...category} />
                    ))}
                </div>
            </div>
        </section>
    );
};

const SolutionsSection: React.FC = () => {
    return (
        <section id="solutions" className="py-24 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4">Tailored Solutions for Every Challenge</h2>
                    <p className="text-lg md:text-xl text-gray-600">Discover how our innovative solutions can address your specific needs.</p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
                    {solutionsData.map((solution, index) => (
                        <div key={index} className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                            <div className="p-8">
                                <div className="flex items-center mb-4">
                                    {solution.icon}
                                    <h3 className="text-2xl font-bold text-gray-900 ml-3">{solution.title}</h3>
                                </div>
                                <p className="text-gray-600 mb-4">{solution.problem}</p>
                                <p className="text-gray-700 mb-4">{solution.solution}</p>
                                <ul className="list-disc list-inside mb-4">
                                    {solution.benefits.map((benefit, i) => (
                                        <li key={i} className="text-gray-700">{benefit}</li>
                                    ))}
                                </ul>
                            </div>
                            <div className="relative">
                                <img 
                                    src={solution.image} 
                                    alt={solution.title} 
                                    className="w-full h-auto object-cover" 
                                    onError={handleImageError}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

const AboutSection: React.FC = () => {
    return (
        <section id="about" className="py-24">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4">About Us</h2>
                    <p className="text-lg md:text-xl text-gray-600">Learn more about our mission, vision, and values.</p>
                </div>
                <div className="grid md:grid-cols-3 gap-12">
                    {aboutValues.map((value, index) => (
                        <div key={index} className="bg-white rounded-2xl shadow-xl p-8 text-center">
                            <div className="mb-4">
                                {value.icon}
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">{value.title}</h3>
                            <p className="text-gray-600">{value.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

const ImpactSection: React.FC = () => {
    return (
        <section id="impact" className="py-24 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4">Our Impact</h2>
                    <p className="text-lg md:text-xl text-gray-600">See how we are making a difference across various sectors.</p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
                    <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                        <div className="mb-4">
                            <img src="/assests/icons/agritech.svg" alt="AgriTech" className="w-16 h-16 mx-auto" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">AgriTech</h3>
                        <p className="text-gray-600">Transforming agriculture with innovative technologies for sustainable farming.</p>
                    </div>
                    <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                        <div className="mb-4">
                            <img src="/assests/icons/healthtech.svg" alt="HealthTech" className="w-16 h-16 mx-auto" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">HealthTech</h3>
                        <p className="text-gray-600">Revolutionizing healthcare through advanced medical technologies and AI.</p>
                    </div>
                    <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                        <div className="mb-4">
                            <img src="/assests/icons/fintech.svg" alt="FinTech" className="w-16 h-16 mx-auto" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">FinTech</h3>
                        <p className="text-gray-600">Innovating financial services with blockchain technology and decentralized finance.</p>
                    </div>
                    <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                        <div className="mb-4">
                            <img src="/assests/icons/greentech.svg" alt="GreenTech" className="w-16 h-16 mx-auto" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">GreenTech</h3>
                        <p className="text-gray-600">Leading the way in environmental sustainability with cutting-edge green technologies.</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

// --- MAIN COMPONENT --- //

export const HomePage: React.FC = () => {
    return (
        <div>
          <HeroCarousel />
          <ProductsSection />
          <SolutionsSection />
          <AboutSection />
          <ImpactSection />
        </div>
      );
};

export default HomePage;
