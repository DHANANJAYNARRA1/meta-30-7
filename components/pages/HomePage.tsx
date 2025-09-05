import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, DollarSign, Target, Award, TrendingUp, Star, Rocket, Trees, Droplets, HeartPulse, Cpu, Users, Linkedin, Instagram, Facebook, Mail, Phone, Sparkles, Heart, Eye, EyeOff, X, TrendingDown } from 'lucide-react';
import LikeButton from '../LikeButton';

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

// Auth Popup Component - Same as AuthPage but in popup format
const AuthPopup: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [signupSuccess, setSignupSuccess] = useState(false);

  return (
    <div className="min-h-[500px] flex items-center justify-center py-4 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl">
        <div className="flex justify-center mb-6">
          <div className="bg-gray-200 rounded-lg p-1 flex">
            <button
              onClick={() => { setIsLogin(true); setSignupSuccess(false); }}
              className={`px-6 py-2 text-base font-semibold rounded-md transition-all duration-300 ${isLogin ? 'bg-indigo-600 text-white shadow' : 'bg-transparent text-gray-700'}`}
            >Login</button>
            <button
              onClick={() => setIsLogin(false)}
              className={`px-6 py-2 text-base font-semibold rounded-md transition-all duration-300 ${!isLogin ? 'bg-indigo-600 text-white shadow' : 'bg-transparent text-gray-700'}`}
            >Sign Up</button>
          </div>
        </div>

        {signupSuccess && isLogin && (
          <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded-md mx-6" role="alert">
            <p className="font-bold">Registration Successful</p>
            <p>You can now log in with your new account.</p>
          </div>
        )}

        {isLogin ? <LoginSectionPopup setIsLogin={setIsLogin} onClose={onClose} /> : <SignUpSectionPopup setIsLogin={setIsLogin} setSignupSuccess={setSignupSuccess} onClose={onClose} />}
      </div>
    </div>
  );
};

const LoginSectionPopup: React.FC<{ setIsLogin: (isLogin: boolean) => void, onClose: () => void }> = ({ setIsLogin, onClose }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let res;
      try {
        res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      } catch (primaryErr: any) {
        const status = primaryErr?.response?.status;
        if (status === 404) {
          try {
            res = await fetch('/api/auth/login-admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
          } catch (adminErr: any) {
            throw new Error(adminErr?.response?.data?.message || 'Admin login failed');
          }
        } else {
          throw new Error(primaryErr?.response?.data?.message || 'Login failed');
        }
      }

      const data = await res.json();
      const { token, name, userType, profileImage, _id, uniqueId } = data;
      localStorage.setItem('userInfo', JSON.stringify({ token, name, userType, profileImage, _id, uniqueId }));

      // Log activity
      try {
        await fetch('/api/activity/log', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ activityType: 'login', page: '/auth', details: { method: 'regular_login' } })
        });
      } catch {}

      // Redirect based on user type
      let dashboardPath = '/';
      switch (userType) {
        case 'Founder': dashboardPath = '/founder-dashboard'; break;
        case 'Investor': dashboardPath = '/investor-dashboard'; break;
        case 'Knowledge Investor': dashboardPath = '/knowledge-investor-dashboard'; break;
        case 'Finance Investor': dashboardPath = '/finance-investor-dashboard'; break;
        case 'Mentor': dashboardPath = '/mentor-dashboard'; break;
        case 'Admin': dashboardPath = '/admin-dashboard'; break;
        case 'SuperAdmin': dashboardPath = '/superadmin-dashboard'; break;
        case 'Organization': dashboardPath = '/organization-dashboard'; break;
      }

      navigate(dashboardPath, { replace: true });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
      setLoading(false);
    }
  };

  return (
    <div className="px-6">
      <h2 className="text-center text-2xl font-extrabold text-gray-900 mb-6">Sign in to Your Account</h2>
      {error && <p className="text-center text-red-500 bg-red-100 p-2 rounded-lg mb-4">{error}</p>}
      <form className="space-y-6" onSubmit={handleLogin}>
        <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} required className="auth-input text-black w-full px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition" />
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            className="auth-input text-black w-full px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-800"
          >
            {showPassword ? <EyeOff /> : <Eye />}
          </button>
        </div>
        <button type="submit" disabled={loading} className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-blue-500 text-white font-semibold rounded-lg shadow-md hover:from-indigo-700 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed">{loading ? 'Signing In...' : 'Sign In'}</button>
        <div className="text-center text-sm text-gray-600"><p>Don't have an account? <button type="button" onClick={() => setIsLogin(false)} className="font-medium text-indigo-600 hover:text-indigo-500">Sign Up</button></p></div>
      </form>
    </div>
  );
};

const SignUpSectionPopup: React.FC<{ setIsLogin: (isLogin: boolean) => void, setSignupSuccess: (success: boolean) => void, onClose: () => void }> = ({ setIsLogin, setSignupSuccess, onClose }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState<any>({
    userType: '', name: '', email: '', contact: '', password: '', confirmPassword: ''
  });
  const [dynamicFields, setDynamicFields] = useState<any>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const userTypes = ['Founder', 'Investor', 'Organization', 'Knowledge Investor', 'Finance Investor', 'Other'];
  const orgTypeOptions = ["LLC", "Corporation", "Non-Profit", "Partnership"];
  const orgSizeOptions = ["1-10 employees", "11-50 employees", "51-200 employees", "201+ employees"];
  const roleOptions = ["CEO", "CTO", "Lead Developer", "Marketing Head", "Product Manager"];
  const investmentRangeOptions = ["$10k - $50k", "$50k - $250k", "$250k - $1M", "$1M+"];
  const investmentTimelineOptions = ["0-6 months", "6-12 months", "1-2 years", "2+ years"];
  const industryFocusOptions = ["AgriTech", "HealthTech", "FinTech", "GreenTech", "SaaS", "DeepTech"];
  const fundingStageOptions = ["Pre-Seed", "Seed", "Series A", "Series B+", "Bootstrapped"];
  const productCategoryOptions = ["B2B", "B2C", "SaaS", "Hardware", "Marketplace"];
  const incubationStatusOptions = ["Not Incubated", "Incubated", "Accelerated"];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({ ...prev, [name]: value }));

    if (name === 'userType') {
      switch (value) {
        case 'Organization': setDynamicFields({ organizationType: '', organizationSize: '' }); break;
        case 'Mentor': setDynamicFields({ professionalRole: '', industryExpertise: '' }); break;
        case 'Investor': case 'Knowledge Investor': case 'Finance Investor':
          setDynamicFields({ investmentRange: '', investmentTimeline: '', industryFocus: '' }); break;
        case 'Founder': setDynamicFields({ fundingStage: '', productCategory: '', fundingRangeNeeded: '', incubationStatus: '' }); break;
        default: setDynamicFields({});
      }
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, ...dynamicFields }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Registration failed (${response.status})`);
      }

      setSignupSuccess(true);
      setIsLogin(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const renderDynamicFields = () => {
    const commonInputClass = "auth-input text-black w-full px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition";
    switch (formData.userType) {
      case 'Organization': return (<>
        <select name="organizationType" onChange={handleInputChange} required className={commonInputClass}><option value="">Organization Type</option>{orgTypeOptions.map(o=><option key={o} value={o}>{o}</option>)}</select>
        <select name="organizationSize" onChange={handleInputChange} required className={commonInputClass}><option value="">Organization Size</option>{orgSizeOptions.map(o=><option key={o} value={o}>{o}</option>)}</select>
      </>);
      case 'Mentor': return (<>
        <select name="professionalRole" onChange={handleInputChange} required className={commonInputClass}><option value="">Professional Role</option>{roleOptions.map(o=><option key={o} value={o}>{o}</option>)}</select>
        <input type="text" name="industryExpertise" placeholder="e.g. FinTech, AI, Marketing" onChange={handleInputChange} required className={commonInputClass} />
      </>);
      case 'Investor': case 'Knowledge Investor': case 'Finance Investor': return (<>
        <select name="investmentRange" onChange={handleInputChange} required className={commonInputClass}><option value="">Investment Range</option>{investmentRangeOptions.map(o=><option key={o} value={o}>{o}</option>)}</select>
        <select name="investmentTimeline" onChange={handleInputChange} required className={commonInputClass}><option value="">Investment Timeline</option>{investmentTimelineOptions.map(o=><option key={o} value={o}>{o}</option>)}</select>
        <select name="industryFocus" onChange={handleInputChange} required className={commonInputClass}><option value="">Industry Focus</option>{industryFocusOptions.map(o=><option key={o} value={o}>{o}</option>)}</select>
      </>);
      case 'Founder': return (<>
        <select name="fundingStage" onChange={handleInputChange} required className={commonInputClass}><option value="">Funding Stage</option>{fundingStageOptions.map(o=><option key={o} value={o}>{o}</option>)}</select>
        <select name="productCategory" onChange={handleInputChange} required className={commonInputClass}><option value="">Product Category</option>{productCategoryOptions.map(o=><option key={o} value={o}>{o}</option>)}</select>
        <select name="fundingRangeNeeded" onChange={handleInputChange} required className={commonInputClass}><option value="">Funding Range Needed</option>{investmentRangeOptions.map(o=><option key={o} value={o}>{o}</option>)}</select>
        <select name="incubationStatus" onChange={handleInputChange} required className={commonInputClass}><option value="">Incubation Status</option>{incubationStatusOptions.map(o=><option key={o} value={o}>{o}</option>)}</select>
      </>);
      default: return null;
    }
  };

  const inputClass = "auth-input text-black w-full px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition";

  return (
    <div className="px-6">
      <h2 className="text-center text-2xl font-extrabold text-gray-900 mb-6">Create an Account</h2>
      {error && <p className="text-center text-red-500 bg-red-100 p-2 rounded-lg mb-4">{error}</p>}
      <form className="space-y-4" onSubmit={handleRegister}>
        <select name="userType" value={formData.userType} onChange={handleInputChange} required className={inputClass}>
          <option value="" disabled>Select User Type</option>
          {userTypes.map(type => <option key={type} value={type}>{type}</option>)}
        </select>
        <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleInputChange} required className={inputClass} />
        <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleInputChange} required className={inputClass} />
        <input type="tel" name="contact" placeholder="Contact Number" value={formData.contact} onChange={handleInputChange} required className={inputClass} />
        <div className="relative">
          <input type={showPassword ? "text" : "password"} name="password" placeholder="Password" value={formData.password} onChange={handleInputChange} required className={inputClass} />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-800">{showPassword ? <EyeOff /> : <Eye />}</button>
        </div>
        <div className="relative">
          <input type={showConfirmPassword ? "text" : "password"} name="confirmPassword" placeholder="Confirm Password" value={formData.confirmPassword} onChange={handleInputChange} required className={inputClass} />
          <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-800">{showConfirmPassword ? <EyeOff /> : <Eye />}</button>
        </div>
        {renderDynamicFields()}
        <button type="submit" disabled={loading} className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-500 text-white font-semibold rounded-lg shadow-md hover:from-indigo-700 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed">{loading ? 'Creating Account...' : 'Create Account'}</button>
        <div className="text-center text-sm text-gray-600"><p>Already have an account? <button type="button" onClick={() => setIsLogin(true)} className="font-medium text-indigo-600 hover:text-indigo-500">Sign In</button></p></div>
      </form>
    </div>
  );
};

const solutionsData = [
    { title: "Hydroponics", icon: <Droplets className="w-6 h-6 text-green-500" />, problem: "Traditional soil-based agriculture faces challenges including water wastage, soil degradation, and limited growing space.", solution: "Our hydroponic systems use 90% less water than traditional farming, eliminate soil issues, and can be set up in urban environments with limited space. These systems provide faster plant growth and higher yields year-round.", benefits: ["90% water conservation compared to traditional farming.", "Year-round crop production regardless of weather.", "Higher yields in smaller spaces.", "Pesticide-free and organic produce.", "Reduced transportation costs for urban areas."], image: "/assests/images/hydro1.webp", color: "green" },
    { title: "ECG", icon: <HeartPulse className="w-6 h-6 text-red-500" />, problem: "Conventional ECG monitoring is often limited to clinical settings, expensive to deploy, and lacks real-time data analysis capabilities.", solution: "Our portable ECG solutions offer continuous monitoring outside hospitals. A-powered early warning systems and remote physician access. This technology helps identify cardiac events before they become life-threatening.", benefits: ["24/7 continuous cardiac monitoring at home.", "AI-powered early detection of irregularities.", "Instant alerts to healthcare providers.", "Reduced hospital visits and healthcare costs.", "Peace of mind for patients and families."], image: "/assests/images/ecg2.jpg", color: "red" },
    { title: "HPS Systems", icon: <Cpu className="w-6 h-6 text-blue-500" />, problem: "Traditional computing systems often lack the power and efficiency needed for complex enterprise operations and data processing.", solution: "Our HPS systems provide advanced computing power with optimized energy efficiency, scalable architecture, and integrated security features for modern enterprise needs.", benefits: ["Enhanced processing power for complex operations.", "Energy-efficient computing solutions.", "Scalable architecture for growing businesses.", "Advanced security and data protection.", "Reduced operational costs and downtime."], image: "/assests/images/t2.webp", color: "blue" },
    { title: "Terrace Garden", icon: <Trees className="w-6 h-6 text-emerald-500" />, problem: "Urban residents often lack access to fresh produce and green spaces, leading to poor nutrition and a disconnection from nature.", solution: "Our terrace garden solutions enable urban dwellers to grow fresh produce at home using smart irrigation, monitoring systems, and space-efficient designs.", benefits: ["Fresh, organic produce at home.", "Automated irrigation and monitoring.", "Space-efficient vertical growing systems.", "Educational value for families.", "Reduced carbon footprint from food transport."], image: "/assests/images/t1.jpeg", color: "emerald" },
];

const aboutValues = [
    { icon: <Target className="w-10 h-10 text-blue-500" />, title: "Innovation", description: "Pushing boundaries with cutting-edge technology solutions that address real-world challenges." },
    { icon: <Users className="w-10 h-10 text-gray-500" />, title: "Collaboration", description: "Building strong partnerships with founders, investors, and communities worldwide." },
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

const ProductsSection: React.FC = () => {

    const CategoryProductCard: React.FC<typeof categoriesData[0]> = ({ tag, product }) => {
      const [showExpressPopup, setShowExpressPopup] = useState(false);
  
      const colorVariants = {
        'AgriTech': { tagBg: 'bg-green-100', tagText: 'text-green-800', border: 'border-green-500', button: 'bg-blue-600 hover:bg-blue-700' },
        'HealthTech': { tagBg: 'bg-red-100', tagText: 'text-red-800', border: 'border-red-500', button: 'bg-blue-600 hover:bg-blue-700' },
        'FinTech': { tagBg: 'bg-blue-100', tagText: 'text-blue-800', border: 'border-blue-500', button: 'bg-blue-600 hover:bg-blue-700' },
        'GreenTech': { tagBg: 'bg-lime-100', tagText: 'text-lime-800', border: 'border-lime-500', button: 'bg-blue-600 hover:bg-blue-700' },
        'MedTech': { tagBg: 'bg-purple-100', tagText: 'text-purple-800', border: 'border-purple-500', button: 'bg-blue-600 hover:bg-blue-700' },
        'EduTech': { tagBg: 'bg-amber-100', tagText: 'text-amber-800', border: 'border-amber-500', button: 'bg-blue-600 hover:bg-blue-700' },
      } as const;
      const variants = (colorVariants as any)[tag] || colorVariants.AgriTech;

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
                                <p className="text-gray-700 leading-relaxed">
                                        {product.description}
                                    </p>
                                </div>
                                <div className="flex items-center justify-center mt-6">
                                    <button
                                        onClick={() => setShowExpressPopup(true)}
                                        className={`${variants.button} text-white font-bold py-3 px-8 rounded-lg shadow-md hover:scale-105 transition-transform flex items-center gap-2`}
                                    >
                                        <TrendingDown size={20} />
                                        Express Interest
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
            </div>
        )
    }

    return (
        <section id="products" className="py-24">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4">Categories</h2>
                </div>

                <div className="grid grid-cols-1 gap-12">
                     {categoriesData.map((category, index) => (
                         <CategoryProductCard
                             key={category.tag}
                             tag={category.tag}
                             product={category.product}
                         />
                     ))}
                 </div>
            </div>
        </section>
    );
};

const SolutionsSection: React.FC = () => {
    const SolutionCard: React.FC<{ solution: typeof solutionsData[0]; isReversed: boolean }> = ({ solution, isReversed }) => {
        const navigate = useNavigate();
        const colorVariants: { [key: string]: { text: string; bg: string; hoverBg: string } } = {
            green: { text: 'text-green-600', bg: 'bg-green-500', hoverBg: 'hover:bg-green-600' },
            red: { text: 'text-red-600', bg: 'bg-red-500', hoverBg: 'hover:bg-red-600' },
            blue: { text: 'text-blue-600', bg: 'bg-blue-500', hoverBg: 'hover:bg-blue-600' },
            emerald: { text: 'text-emerald-600', bg: 'bg-emerald-500', hoverBg: 'hover:bg-emerald-600' },
        };
        const variants = colorVariants[(solution as any).color] || colorVariants.green;
        return (
            <div className={`flex flex-col md:flex-row items-center gap-8 ${isReversed ? 'md:flex-row-reverse' : ''}`}>
                <div className="md:w-1/2 w-full">
                    <img 
                        src={solution.image} 
                        alt={solution.title} 
                        className="w-full h-64 md:h-80 object-cover rounded-2xl shadow-lg" 
                        onError={handleImageError}
                    />
                </div>
                <div className="md:w-1/2 w-full p-6">
                    <div className="space-y-6">
                        <div>
                            <h4 className="font-semibold text-red-600 mb-2">The Problem</h4>
                            <p className="text-gray-600">{solution.problem}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-green-600 mb-2">Our Solution</h4>
                            <p className="text-gray-600">{solution.solution}</p>
                        </div>
                        <div>
                            <h4 className={`font-semibold ${variants.text} mb-3`}>Key Benefits</h4>
                            <ul className="space-y-2 list-disc pl-5">
                                {solution.benefits.map((benefit, i) => (
                                    <li key={i} className="text-gray-700">{benefit}</li>
                                ))}
                            </ul>
                        </div>
                        <button onClick={() => navigate('/auth')} className={`mt-2 ${variants.bg} text-white font-bold py-2 px-6 rounded-lg ${variants.hoverBg} transition-colors`}>
                            Learn More
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <section id="solutions" className="py-24 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4">Tailored Solutions for Every Challenge</h2>
                    <p className="text-lg md:text-xl text-gray-600">Discover how our innovative solutions can address your specific needs.</p>
                </div>
                <div className="space-y-16">
                    {solutionsData.map((solution, index) => (
                        <SolutionCard key={index} solution={solution} isReversed={index % 2 !== 0} />
                    ))}
                </div>
            </div>
        </section>
    );
};
const AboutPage: React.FC = () => {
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

const useCounter = (end: number, duration: number = 2000) => {
    const [count, setCount] = useState(0);
    const safeEnd = Math.max(0, Math.floor(end) || 0);
    const stepTime = safeEnd > 0 ? Math.max(10, Math.floor(duration / safeEnd)) : duration;
    useEffect(() => {
        if (safeEnd === 0) {
            setCount(0);
            return;
        }
        let current = 0;
        const timer = setInterval(() => {
            current += 1;
            setCount(current);
            if (current >= safeEnd) {
                clearInterval(timer);
            }
        }, stepTime);
        return () => clearInterval(timer);
    }, [safeEnd, stepTime]);
    return count;
};

const ImpactSection: React.FC = () => {
    const [stats, setStats] = useState({ founders: 0, investors: 0, registered: 0, active: 0 });
    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch('/api/users/stats');
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const data = await response.json();
                setStats({
                    founders: data.totalFounders || 0,
                    investors: data.totalInvestors || 0,
                    registered: data.totalUsers || 0,
                    active: data.activeUsers || 0
                });
            } catch (error) {
                console.error("Failed to fetch user stats:", error);
            }
        };
        fetchData();
    }, []);

    const animatedStats = {
        founders: useCounter(stats.founders),
        investors: useCounter(stats.investors),
        registered: useCounter(stats.registered),
        active: useCounter(stats.active)
    };

    return (
        <section id="impact" className="py-24 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4">Our Impact</h2>
                    <p className="text-lg md:text-xl text-gray-600">See how we are making a difference across various sectors.</p>
                </div>
                <div className="grid md:grid-cols-4 gap-12">
                    <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                        <h3 className="text-5xl font-bold text-blue-500 mb-2">{animatedStats.founders}</h3>
                        <p className="text-gray-600 text-lg">Founders</p>
                    </div>
                    <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                        <h3 className="text-5xl font-bold text-green-500 mb-2">{animatedStats.investors}</h3>
                        <p className="text-gray-600 text-lg">Investors</p>
                    </div>
                    <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                        <h3 className="text-5xl font-bold text-amber-500 mb-2">{animatedStats.active}</h3>
                        <p className="text-gray-600 text-lg">Active Users</p>
                    </div>
                    <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                        <h3 className="text-5xl font-bold text-purple-500 mb-2">{animatedStats.registered}</h3>
                        <p className="text-gray-600 text-lg">Registered Users</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

// --- MAIN COMPONENT --- //

export const HomePage: React.FC = () => {
    const [showAuthModal, setShowAuthModal] = useState(false);

    // Auto-scroll to section if ?section= is present
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const section = params.get('section');
        const id = section || 'home';
        const el = document.getElementById(id);
        if (el) {
            setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 50);
        }
    }, [window.location.search]);

    const openModal = (type: string) => {
        if (type === 'founder' || type === 'investor') {
            setShowAuthModal(true);
        }
    };

    return (
        <div>
          <HeroCarousel />
          <ProductsSection />
          <SolutionsSection />
          <AboutPage />
          <ImpactSection />



          {/* Auth Modal */}
          {showAuthModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-hidden shadow-2xl">
                <div className="flex justify-between items-center p-6 border-b">
                  <h2 className="text-2xl font-bold text-gray-900">Sign In / Sign Up to Connect</h2>
                  <button onClick={() => setShowAuthModal(false)} className="text-gray-400 hover:text-gray-600">
                    <X size={24} />
                  </button>
                </div>
                <div className="max-h-[80vh] overflow-y-auto">
                  <AuthPopup onClose={() => setShowAuthModal(false)} />
                </div>
              </div>
            </div>
          )}
        </div>
      );
};

export default HomePage;
