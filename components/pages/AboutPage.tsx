import React from 'react';
import { Mail, Phone, MapPin, Target, Users, Award, Facebook, Linkedin, Instagram, Twitter } from 'lucide-react';

const values = [
    { icon: <Target className="w-10 h-10 text-blue-500" />, title: "Innovation", description: "Pushing boundaries with cutting-edge technology solutions that address real-world challenges." },
    { icon: <Users className="w-10 h-10 text-green-500" />, title: "Collaboration", description: "Building strong partnerships with founders, investors, and communities worldwide." },
    { icon: <Award className="w-10 h-10 text-purple-500" />, title: "Excellence", description: "Committed to delivering the highest quality results that exceed expectations." },
];

const SocialIcon: React.FC<{ href: string; icon: React.ReactNode, gradient: string }> = ({ href, icon, gradient }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`text-white p-3 rounded-full hover:scale-110 transition-transform duration-300 shadow-lg ${gradient}`}>
        {icon}
    </a>
);


export const AboutPage: React.FC = () => {
    return (
        <div className="bg-white">
            <div className="container mx-auto px-6 py-24">
                {/* About Section */}
                <div className="text-center mb-16">
                    <span className="text-indigo-600 font-semibold">About MetaVertex</span>
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 mt-2">Pioneering the future of sustainable technology.</h1>
                    <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
                        Since 2015, where innovation meets environmental responsibility.
                    </p>
                </div>

                {/* Horizontal columns for Products | Solutions | Values */}
                <div className="grid md:grid-cols-3 gap-8 items-start mb-16">
                    <div className="bg-white rounded-xl shadow p-6">
                        <h3 className="text-xl font-bold mb-4">Products</h3>
                        <ul className="space-y-2 text-gray-700">
                          
                        </ul>
                    </div>
                    <div className="bg-white rounded-xl shadow p-6">
                        <h3 className="text-xl font-bold mb-4">Solutions</h3>
                        <ul className="space-y-2 text-gray-700">
                            <li>Hydroponics</li>
                            <li>ECG</li>
                            <li>HPS Systems</li>
                            <li>Terrace Garden</li>
                        </ul>
                    </div>
                    <div className="bg-white rounded-xl shadow p-6">
                        <h3 className="text-xl font-bold mb-4">Our Values</h3>
                        <div className="grid gap-4">
                            {values.map(value => (
                                <div key={value.title} className="flex items-start gap-3">
                                    <div>{value.icon}</div>
                                    <div>
                                        <div className="font-semibold">{value.title}</div>
                                        <div className="text-gray-600 text-sm">{value.description}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Our Story */}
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
                        <div className="absolute -bottom-4 -right-4 bg-white p-4 rounded-lg shadow-lg">
                           <p className="text-3xl font-bold text-green-500">50+</p>
                           <p className="text-gray-500">Innovations</p>
                        </div>
                         <div className="absolute -top-4 -left-4 bg-white p-4 rounded-lg shadow-lg">
                           <p className="text-3xl font-bold text-blue-500">2015</p>
                           <p className="text-gray-500">Founded</p>
                        </div>
                    </div>
                </div>

                 {/* Our Values */}
                <div className="py-20 bg-gray-50 rounded-2xl">
                    <div className="text-center mb-12">
                         <h2 className="text-3xl font-bold text-gray-800">Our Core Values</h2>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {values.map(value => (
                            <div key={value.title} className="text-center p-6 bg-white rounded-xl shadow-md">
                                <div className="flex justify-center mb-4">{value.icon}</div>
                                <h3 className="text-xl font-bold mb-2">{value.title}</h3>
                                <p className="text-gray-600">{value.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
