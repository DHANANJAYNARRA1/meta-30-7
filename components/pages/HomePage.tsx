
import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Leaf, Heart, Shield, Sun, Stethoscope, GraduationCap, Sparkles, Users, DollarSign, Target, Globe, Award, Mail, Facebook, Linkedin, Instagram, TrendingUp, Star, Rocket, Droplets, HeartPulse, Cpu, Trees, Check, AlertTriangle, Phone, MapPin, Twitter, Info, Package, Wrench } from 'lucide-react';

// --- DATA --- //

const slides = [
    { imageUrl: "https://images.unsplash.com/photo-1466611653911-9598618f85ce?q=80&w=2070&auto=format&fit=crop", title: "Green Solutions", category: "AgriTech" },
    { imageUrl: "https://images.unsplash.com/photo-1597362925123-518d175a181d?q=80&w=1932&auto=format&fit=crop", title: "Agrarian Revolution", category: "AgriTech" },
    { imageUrl: "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?q=80&w=2070&auto=format&fit=crop", title: "ECG Smart Monitor", category: "GreenTech" },
    { imageUrl: "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?q=80&w=2148&auto=format&fit=crop", title: "Terrace Garden Solutions", category: "HealthTech" }
];

const categoriesData = [
  { tag: 'AgriTech', product: { name: 'Hydroponics Revolution', image: 'https://images.unsplash.com/photo-1625246333195-78d9c3874449?q=80&w=2070&auto=format&fit=crop', stage: 'Beta Testing', rating: 5, marketSize: '$15.77B by 2025', growthRate: '+22.5% CAGR', funding: '$2.5M Seed Round', description: 'Advanced soilless growing systems for sustainable agriculture. Our solution increases crop yield by up to 3x while using 90% less water than traditional farming. Ideal for urban environments and controlled-climate agriculture.' } },
  { tag: 'HealthTech', product: { name: 'ECG Smart Monitor', image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=2070&auto=format&fit=crop', stage: 'Clinical Trials', rating: 4, marketSize: '$8.3B by 2026', growthRate: '+18.2% CAGR', funding: '$5M Series A', description: 'AI-powered electrocardiogram monitoring systems. Provides real-time heart health data to users and doctors, enabling early detection of cardiac anomalies and potentially life-saving interventions. Integrates seamlessly with smart devices.' } },
  { tag: 'FinTech', product: { name: 'Decentralized Finance Hub', image: 'https://images.unsplash.com/photo-1642145459314-28a15f00a7ac?q=80&w=2070&auto=format&fit=crop', stage: 'Launched', rating: 5, marketSize: '$13.7B by 2026', growthRate: '+42.5% CAGR', funding: '$10M Series B', description: 'A comprehensive platform for accessing decentralized financial services. Users can lend, borrow, and trade digital assets securely without intermediaries, leveraging the power of blockchain technology for transparent and efficient transactions.' } },
  { tag: 'GreenTech', product: { name: 'Carbon Capture Systems', image: 'https://images.unsplash.com/photo-1664929388333-a3a5f59e0487?q=80&w=2070&auto=format&fit=crop', stage: 'Pilot Program', rating: 4, marketSize: '$15.2B by 2027', growthRate: '+19.2% CAGR', funding: '$8M Grant', description: 'Innovative technology to capture CO2 emissions directly from industrial sources. Our modular systems can be retrofitted to existing facilities, helping heavy industries reduce their carbon footprint and meet climate targets.' } },
  { tag: 'MedTech', product: { name: 'Robotic Surgical Assistants', image: 'https://images.unsplash.com/photo-1581093450021-4a7360e9a1c8?q=80&w=2070&auto=format&fit=crop', stage: 'FDA Approved', rating: 5, marketSize: '$12.9B by 2025', growthRate: '+14.8% CAGR', funding: '$20M Series C', description: 'High-precision robotic arms that assist surgeons in complex procedures. Enhances surgical accuracy, reduces recovery times, and enables minimally invasive techniques, improving patient outcomes and hospital efficiency.' } },
  { tag: 'EduTech', product: { name: 'AI-Powered Learning Platform', image: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=2070&auto=format&fit=crop', stage: 'Scaling', rating: 4, marketSize: '$429B by 2027', growthRate: '+19.9% CAGR', funding: '$15M Series B', description: 'A personalized learning experience using artificial intelligence. The platform adapts to each student\'s learning pace and style, providing customized content, interactive exercises, and real-time feedback to maximize educational outcomes.' } },
];

const solutionsData = [
    { title: "Hydroponics", icon: <Droplets className="w-6 h-6 text-green-500" />, problem: "Traditional soil-based agriculture faces challenges including water wastage, soil degradation, and limited growing space.", solution: "Our hydroponic systems use 90% less water than traditional farming, eliminate soil issues, and can be set up in urban environments with limited space. These systems provide faster plant growth and higher yields year-round.", benefits: ["90% water conservation compared to traditional farming.", "Year-round crop production regardless of weather.", "Higher yields in smaller spaces.", "Pesticide-free and organic produce.", "Reduced transportation costs for urban areas."], image: "https://images.unsplash.com/photo-1615565184994-13f683238a43?q=80&w=1974&auto=format&fit=crop", color: "green" },
    { title: "ECG", icon: <HeartPulse className="w-6 h-6 text-red-500" />, problem: "Conventional ECG monitoring is often limited to clinical settings, expensive to deploy, and lacks real-time data analysis capabilities.", solution: "Our portable ECG solutions offer continuous monitoring outside hospitals. A-powered early warning systems and remote physician access. This technology helps identify cardiac events before they become life-threatening.", benefits: ["24/7 continuous cardiac monitoring at home.", "AI-powered early detection of irregularities.", "Instant alerts to healthcare providers.", "Reduced hospital visits and healthcare costs.", "Peace of mind for patients and families."], image: "https://images.unsplash.com/photo-1505751172876-6661e074565e?q=80&w=2070&auto=format&fit=crop", color: "red" },
    { title: "HPS Systems", icon: <Cpu className="w-6 h-6 text-blue-500" />, problem: "Traditional computing systems often lack the power and efficiency needed for complex enterprise operations and data processing.", solution: "Our HPS systems provide advanced computing power with optimized energy efficiency, scalable architecture, and integrated security features for modern enterprise needs.", benefits: ["Enhanced processing power for complex operations.", "Energy-efficient computing solutions.", "Scalable architecture for growing businesses.", "Advanced security and data protection.", "Reduced operational costs and downtime."], image: "https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?q=80&w=1932&auto=format&fit=crop", color: "blue" },
    { title: "Terrace Garden", icon: <Trees className="w-6 h-6 text-emerald-500" />, problem: "Urban residents often lack access to fresh produce and green spaces, leading to poor nutrition and a disconnection from nature.", solution: "Our terrace garden solutions enable urban dwellers to grow fresh produce at home using smart irrigation, monitoring systems, and space-efficient designs.", benefits: ["Fresh, organic produce at home.", "Automated irrigation and monitoring.", "Space-efficient vertical growing systems.", "Educational value for families.", "Reduced carbon footprint from food transport."], image: "https://images.unsplash.com/photo-1466611653911-9598618f85ce?q=80&w=2070&auto=format&fit=crop", color: "emerald" },
];

const aboutValues = [
    { icon: <Target className="w-10 h-10 text-blue-500" />, title: "Innovation", description: "Pushing boundaries with cutting-edge technology solutions that address real-world challenges." },
    { icon: <Users className="w-10 h-10 text-green-500" />, title: "Collaboration", description: "Building strong partnerships with founders, investors, and communities worldwide." },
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
                    <img src={slide.imageUrl} alt={slide.title} className="w-full h-full object-cover" />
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
        const navigate = useNavigate();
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
                        <div className="relative"><img src={product.image} alt={product.name} className="w-full h-full object-cover min-h-[300px]" /><div className={`absolute top-4 left-4 ${variants.tagBg} ${variants.tagText} text-xs font-bold px-3 py-1 rounded-full`}>{product.stage}</div></div>
                        <div className="p-8 flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-2"><h3 className="text-4xl font-bold text-gray-900">{product.name}</h3><div className="flex items-center gap-1">{[...Array(5)].map((_, i) => <Star key={i} size={20} className={i < product.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'} />)}</div></div>
                                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                                    <div className="flex items-center gap-2"><DollarSign size={16} className="text-gray-400"/> <div><span className="font-bold text-gray-800">Market Size:</span> {product.marketSize}</div></div>
                                    <div className="flex items-center gap-2"><TrendingUp size={16} className="text-gray-400"/> <div><span className="font-bold text-gray-800">Growth Rate:</span> {product.growthRate}</div></div>
                                    <div className="flex items-center gap-2 col-span-2"><Rocket size={16} className="text-gray-400"/> <div><span className="font-bold text-gray-800">Funding:</span> {product.funding}</div></div>
                                </div>
                                <p className={`text-gray-700 transition-all duration-300 ${isExpanded ? 'max-h-full' : 'max-h-12 overflow-hidden'}`}>{product.description}</p>
                                <button onClick={() => setIsExpanded(!isExpanded)} className="text-indigo-600 font-semibold text-sm hover:underline mt-2">{isExpanded ? 'Read Less' : 'Read More'}</button>
                            </div>
                            <div className="flex items-center gap-4 mt-6"><button onClick={() => navigate('/auth')} className={`${variants.button} text-white font-bold py-3 px-6 rounded-lg shadow-md hover:scale-105 transition-transform`}>Express Interest</button></div>
                        </div>
                    </div>
                </div>
            </div>
        )
    };
    return (
        <section id="products" className="bg-gray-50/50 py-24">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">Our Products</h1>
                    <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">Discover groundbreaking technologies that are reshaping industries and creating unprecedented opportunities.</p>
                </div>
                <div className="space-y-12">
                    {categoriesData.map(category => <CategoryProductCard key={category.tag} {...category} />)}
                </div>
            </div>
        </section>
    );
};

const SolutionsSection: React.FC = () => {
    const SolutionCard: React.FC<{ solution: typeof solutionsData[0]; isReversed: boolean }> = ({ solution, isReversed }) => {
        const navigate = useNavigate();
        const colorVariants: { [key: string]: { text: string; bg: string; hoverBg: string } } = { green: { text: 'text-green-600', bg: 'bg-green-500', hoverBg: 'hover:bg-green-600' }, red: { text: 'text-red-600', bg: 'bg-red-500', hoverBg: 'hover:bg-red-600' }, blue: { text: 'text-blue-600', bg: 'bg-blue-500', hoverBg: 'hover:bg-blue-600' }, emerald: { text: 'text-emerald-600', bg: 'bg-emerald-500', hoverBg: 'hover:bg-emerald-600' } };
        const variants = colorVariants[solution.color] || colorVariants.green;
        return (
            <div className={`flex flex-col md:flex-row items-center gap-8 ${isReversed ? 'md:flex-row-reverse' : ''}`}>
                 <div className="md:w-1/2 w-full"><img src={solution.image} alt={solution.title} className="w-full h-full object-cover rounded-2xl shadow-lg min-h-[300px]"/></div>
                <div className="md:w-1/2 w-full p-6">
                    <div className="space-y-6">
                        <div><h4 className="font-semibold text-red-600 mb-2 flex items-center gap-2"><AlertTriangle className="w-5 h-5"/>The Problem</h4><p className="text-gray-600">{solution.problem}</p></div>
                         <div><h4 className="font-semibold text-green-600 mb-2 flex items-center gap-2"><Check className="w-5 h-5 bg-green-100 rounded-full p-0.5"/>Our Solution</h4><p className="text-gray-600">{solution.solution}</p></div>
                        <div>
                            <h4 className={`font-semibold ${variants.text} mb-3 flex items-center gap-2`}><Rocket className="w-5 h-5"/>Key Benefits</h4>
                            <ul className="space-y-2">{solution.benefits.map((benefit, i) => <li key={i} className="flex items-start text-gray-600"><div className={`w-1.5 h-1.5 mr-3 mt-2 rounded-full ${variants.bg} flex-shrink-0`}></div><span>{benefit}</span></li>)}</ul>
                        </div>
                        <button onClick={() => navigate('/auth')} className={`mt-4 ${variants.bg} text-white font-bold py-2 px-6 rounded-lg ${variants.hoverBg} transition-colors`}>Learn More</button>
                    </div>
                </div>
            </div>
        );
    };
    return (
        <section id="solutions" className="bg-white py-24">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <span className="inline-block bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full mb-3">Innovation Solutions</span>
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900">Our Solutions</h1>
                    <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">Discover how our innovative products solve real-world problems with environmentally conscious and cutting-edge solutions.</p>
                </div>
                 <div className="space-y-16">
                    {solutionsData.map((sol, index) => <SolutionCard key={sol.title} solution={sol} isReversed={index % 2 !== 0} />)}
                </div>
            </div>
        </section>
    );
};

const AboutSection: React.FC = () => {
    const SocialIcon: React.FC<{ href: string; icon: React.ReactNode, gradient: string }> = ({ href, icon, gradient }) => ( <a href={href} target="_blank" rel="noopener noreferrer" className={`text-white p-3 rounded-full hover:scale-110 transition-transform duration-300 shadow-lg ${gradient}`}> {icon} </a> );
    return (
        <section id="about" className="bg-white">
            <div className="container mx-auto px-6 py-24">
                <div className="text-center mb-16">
                    <div className="flex justify-center items-center gap-3 mb-4">
                        <Sparkles className="w-10 h-10 text-indigo-500" />
                        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900">About MetaVertex</h1>
                    </div>
                    <p className="text-xl text-gray-600 max-w-3xl mx-auto">Pioneering the future of sustainable technology, where innovation meets environmental responsibility since 2015.</p>
                </div>
                <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-800 mb-4">Our Story</h2>
                        <div className="space-y-4 text-gray-600">
                            <p><strong className="text-green-600">Founded in 2015</strong>, MetaVertex emerged from a simple yet powerful vision: to develop innovative, sustainable technologies that improve lives while reducing environmental impact.</p>
                            <p>Our diverse team of engineers, healthcare professionals, and agricultural experts work together to create integrated solutions for modern challenges.</p>
                            <p>We believe in a future where <strong className="text-blue-600">technology and sustainability</strong> go hand in hand, and we're dedicated to making that future a reality through every innovation we create.</p>
                        </div>
                        <div className="mt-8">
                             <h3 className="text-xl font-semibold mb-3">Connect With Us</h3>
                             <div className="space-y-2">
                                <p className="flex items-center text-gray-700"><Mail className="w-5 h-5 mr-3 text-gray-500"/> info@metavertex.co.uk</p>
                                <p className="flex items-center text-gray-700"><Phone className="w-5 h-5 mr-3 text-gray-500"/> +911252789000</p>
                             </div>
                             <div className="flex space-x-4 mt-6">
                                <SocialIcon href="https://facebook.com" icon={<Facebook size={20} />} gradient="bg-blue-600" />
                                <SocialIcon href="https://linkedin.com" icon={<Linkedin size={20} />} gradient="bg-sky-500" />
                                <SocialIcon href="https://instagram.com" icon={<Instagram size={20} />} gradient="bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285AEB_90%)]" />
                                <SocialIcon href="mailto:info@metavertex.co.uk" icon={<Mail size={20} />} gradient="bg-gray-700" />
                            </div>
                        </div>
                    </div>
                    <div className="relative">
                        <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop" alt="Our team" className="rounded-2xl shadow-xl w-full" />
                        <div className="absolute -bottom-4 -right-4 bg-white p-4 rounded-lg shadow-lg"><p className="text-3xl font-bold text-green-500">50+</p><p className="text-gray-500">Innovations</p></div>
                        <div className="absolute -top-4 -left-4 bg-white p-4 rounded-lg shadow-lg"><p className="text-3xl font-bold text-blue-500">2015</p><p className="text-gray-500">Founded</p></div>
                    </div>
                </div>
                <div className="py-20 bg-gray-50 rounded-2xl">
                    <div className="text-center mb-12"><h2 className="text-3xl font-bold text-gray-800">Our Core Values</h2></div>
                    <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {aboutValues.map(value => <div key={value.title} className="text-center p-6 bg-white rounded-xl shadow-md"><div className="flex justify-center mb-4">{value.icon}</div><h3 className="text-xl font-bold mb-2">{value.title}</h3><p className="text-gray-600">{value.description}</p></div>)}
                    </div>
                </div>
            </div>
        </section>
    );
};

const ImpactSection: React.FC = () => {
    const [isVisible, setIsVisible] = useState(false);
    const sectionRef = useRef<HTMLDivElement>(null);

    const stats = [
        { icon: Users, value: 1250, label: 'Registered Founders', suffix: '+', color: 'from-blue-500 to-blue-600', trend: null },
        { icon: TrendingUp, value: 485, label: 'Active Investors', suffix: '+', color: 'from-green-500 to-green-600', trend: null },
        { icon: DollarSign, value: 125, label: 'Million Funded', suffix: 'M+', color: 'from-purple-500 to-purple-600', trend: { value: '+8.1%', color: 'text-green-600' } },
        { icon: Award, value: 850, label: 'Successful Matches', suffix: '+', color: 'from-pink-500 to-red-500', trend: { value: '+12.5%', color: 'text-green-600' } },
    ];

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => { setIsVisible(entry.isIntersecting); }, { threshold: 0.1 });
        if (sectionRef.current) observer.observe(sectionRef.current);
        return () => { if (sectionRef.current) observer.unobserve(sectionRef.current); };
    }, []);

    const AnimatedCounter: React.FC<{ value: number; suffix: string; duration?: number }> = ({ value, suffix, duration = 2000 }) => {
        const [count, setCount] = useState(0);
        useEffect(() => {
            if (!isVisible) return;
            let start = 0;
            const end = value;
            if (start === end) return;
            const totalFrames = duration / (1000 / 60);
            const increment = end / totalFrames;
            let current = 0;
            const timer = setInterval(() => {
                current += increment;
                if (current >= end) { setCount(end); clearInterval(timer); } else { setCount(Math.floor(current)); }
            }, 1000/60);
            return () => clearInterval(timer);
        }, [isVisible, value, duration]);
        return <span className="stat-number">{count.toLocaleString()}{suffix}</span>;
    };

    return (
        <section ref={sectionRef} className="py-20 bg-white">
            <div className="container mx-auto px-6 text-center">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                    {stats.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <div key={index} className="stat-card hover-lift bg-gray-50/70 p-6 rounded-2xl shadow-lg border border-gray-100">
                                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4 mx-auto shadow-inner`}><Icon className="w-8 h-8 text-white" /></div>
                                <div className="text-4xl font-extrabold text-gray-800"><AnimatedCounter value={stat.value} suffix={stat.suffix} /></div>
                                <div className="text-gray-500 font-semibold mt-1">{stat.label}</div>
                                {stat.trend && (
                                    <div className={`text-xs ${stat.trend.color} flex items-center justify-center mt-2 font-semibold`}>
                                        <TrendingUp size={14} className="mr-1" />
                                        <span>{stat.trend.value} this month</span>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};


// --- MAIN COMPONENT --- //

export const HomePage: React.FC = () => {
    const location = useLocation();

    useEffect(() => {
        if (location.hash) {
            const id = location.hash.replace('#', '');
            setTimeout(() => {
                const element = document.getElementById(id);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 100);
        }
    }, [location]);

    return (
        <div className="bg-white text-gray-900">
            <HeroCarousel />
            <ProductsSection />
            <SolutionsSection />
            <AboutSection />
            <ImpactSection />
        </div>
    );
};
