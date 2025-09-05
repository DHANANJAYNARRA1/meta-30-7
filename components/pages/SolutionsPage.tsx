
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Droplets, HeartPulse, Cpu, Trees, Check, AlertTriangle, Rocket } from 'lucide-react';

// Fallback function for image loading errors
const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = '/assests/images/placeholder.jpg';
    console.log('Image failed to load, using placeholder');
};

const solutionsData = [
    {
        title: "Hydroponics",
        icon: <Droplets className="w-6 h-6 text-green-500" />,
        problem: "Traditional soil-based agriculture faces challenges including water wastage, soil degradation, and limited growing space.",
        solution: "Our hydroponic systems use 90% less water than traditional farming, eliminate soil issues, and can be set up in urban environments with limited space. These systems provide faster plant growth and higher yields year-round.",
        benefits: ["90% water conservation compared to traditional farming.", "Year-round crop production regardless of weather.", "Higher yields in smaller spaces.", "Pesticide-free and organic produce.", "Reduced transportation costs for urban areas."],
        image: "assests/images/hydro1.webp",
        color: "green"
    },
    {
        title: "ECG",
        icon: <HeartPulse className="w-6 h-6 text-red-500" />,
        problem: "Conventional ECG monitoring is often limited to clinical settings, expensive to deploy, and lacks real-time data analysis capabilities.",
        solution: "Our portable ECG solutions offer continuous monitoring outside hospitals. A-powered early warning systems and remote physician access. This technology helps identify cardiac events before they become life-threatening.",
        benefits: ["24/7 continuous cardiac monitoring at home.", "AI-powered early detection of irregularities.", "Instant alerts to healthcare providers.", "Reduced hospital visits and healthcare costs.", "Peace of mind for patients and families."],
        image: "assests/images/ecg1.jpg",
        color: "red"
    },
    {
        title: "HPS Systems",
        icon: <Cpu className="w-6 h-6 text-blue-500" />,
        problem: "Traditional computing systems often lack the power and efficiency needed for complex enterprise operations and data processing.",
        solution: "Our HPS systems provide advanced computing power with optimized energy efficiency, scalable architecture, and integrated security features for modern enterprise needs.",
        benefits: ["Enhanced processing power for complex operations.", "Energy-efficient computing solutions.", "Scalable architecture for growing businesses.", "Advanced security and data protection.", "Reduced operational costs and downtime."],
        image: "assests/images/image2.jpg",
        color: "blue"
    },
    {
        title: "Terrace Garden",
        icon: <Trees className="w-6 h-6 text-emerald-500" />,
        problem: "Urban residents often lack access to fresh produce and green spaces, leading to poor nutrition and a disconnection from nature.",
        solution: "Our terrace garden solutions enable urban dwellers to grow fresh produce at home using smart irrigation, monitoring systems, and space-efficient designs.",
        benefits: ["Fresh, organic produce at home.", "Automated irrigation and monitoring.", "Space-efficient vertical growing systems.", "Educational value for families.", "Reduced carbon footprint from food transport."],
        image: "assests/images/t1.jpeg",
        color: "emerald"
    },
];

const SolutionCard: React.FC<{ solution: typeof solutionsData[0] }> = ({ solution }) => {
    const navigate = useNavigate();
    const colorVariants: { [key: string]: { text: string; bg: string; hoverBg: string } } = {
        green: { text: 'text-green-600', bg: 'bg-green-500', hoverBg: 'hover:bg-green-600' },
        red: { text: 'text-red-600', bg: 'bg-red-500', hoverBg: 'hover:bg-red-600' },
        blue: { text: 'text-blue-600', bg: 'bg-blue-500', hoverBg: 'hover:bg-blue-600' },
        emerald: { text: 'text-emerald-600', bg: 'bg-emerald-500', hoverBg: 'hover:bg-emerald-600' },
    };
    const variants = colorVariants[solution.color] || colorVariants.green;
    return (
        <div className="flex flex-col md:flex-row items-center gap-8">
             <div className="md:w-1/2 w-full">
                <h3 className={`text-2xl font-bold ${variants.text} mb-4 text-center`}>{solution.title}</h3>
                <img 
                    src={solution.image} 
                    alt={solution.title} 
                    className="w-full object-contain rounded-2xl shadow-lg h-[300px]" 
                    onError={handleImageError}
                />
            </div>
            <div className="md:w-1/2 w-full p-6">
                <div className="space-y-6">
                    <div>
                        <h4 className="font-semibold text-red-600 mb-2 flex items-center gap-2"><AlertTriangle className="w-5 h-5"/>The Problem</h4>
                        <p className="text-gray-600">{solution.problem}</p>
                    </div>
                     <div>
                        <h4 className="font-semibold text-green-600 mb-2 flex items-center gap-2"><Check className="w-5 h-5 bg-green-100 rounded-full p-0.5"/>Our Solution</h4>
                        <p className="text-gray-600">{solution.solution}</p>
                    </div>
                    <div>
                        <h4 className={`font-semibold ${variants.text} mb-3 flex items-center gap-2`}><Rocket className="w-5 h-5"/>Key Benefits</h4>
                        <ul className="space-y-2">
                            {solution.benefits.map((benefit, i) => (
                                <li key={i} className="flex items-start text-gray-600">
                                    <div className={`w-1.5 h-1.5 mr-3 mt-2 rounded-full ${variants.bg} flex-shrink-0`}></div>
                                    <span>{benefit}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <button onClick={() => navigate('/auth')} className={`mt-4 ${variants.bg} text-white font-bold py-2 px-6 rounded-lg ${variants.hoverBg} transition-colors`}>Learn More</button>
                </div>
            </div>
        </div>
    );
}

export const SolutionsPage: React.FC = () => {
    return (
        <div className="bg-white py-24">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <span className="inline-block bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full mb-3">Innovation Solutions</span>
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900">Our Solutions</h1>
                    <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">Discover how our innovative products solve real-world problems with environmentally conscious and cutting-edge solutions.</p>
                </div>
                 <div className="space-y-12">
                    {solutionsData.map((sol) => (
                        <div key={sol.title} className="bg-white rounded-2xl shadow-md p-6">
                            <SolutionCard solution={sol} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
