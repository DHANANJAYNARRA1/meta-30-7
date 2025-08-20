import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const InvestorDashboard = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch user data when component mounts
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/auth');
          return;
        }

        const response = await fetch('/api/users/profile', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch user data');
        }

        const data = await response.json();
        setUserData(data);
        
        // Mock startup data - in a real app, this would come from an API
        setStartups([
          { 
            id: 1, 
            name: 'EcoTech Solutions', 
            industry: 'CleanTech', 
            stage: 'Seed',
            matchScore: 92,
            logo: 'https://via.placeholder.com/50'
          },
          { 
            id: 2, 
            name: 'HealthAI', 
            industry: 'Healthcare', 
            stage: 'Series A',
            matchScore: 87,
            logo: 'https://via.placeholder.com/50'
          },
          { 
            id: 3, 
            name: 'FinanceFlow', 
            industry: 'FinTech', 
            stage: 'Pre-seed',
            matchScore: 78,
            logo: 'https://via.placeholder.com/50'
          },
        ]);
        
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>Error: {error}</p>
        </div>
      </div>
    );
  }

  const handleImageError = (e) => {
    e.target.src = 'https://via.placeholder.com/50';
    console.error('Image failed to load, using placeholder');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 px-6 py-4">
          <h1 className="text-2xl font-bold text-white">Investor Dashboard</h1>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-indigo-50 p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-indigo-800 mb-2">Portfolio Overview</h3>
              <p className="text-gray-700">
                Welcome back, {userData?.name || 'Investor'}!
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Investment capacity: ${userData?.investmentCapacity || '250,000'}
              </p>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-green-800 mb-2">Active Investments</h3>
              <p className="text-2xl font-bold text-green-600">4</p>
              <p className="text-sm text-gray-500">Startups in portfolio</p>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-blue-800 mb-2">Deal Flow</h3>
              <p className="text-2xl font-bold text-blue-600">12</p>
              <p className="text-sm text-gray-500">New opportunities this month</p>
            </div>
          </div>
          
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Startup Matches</h2>
            <div className="border rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Startup</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Industry</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stage</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Match Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {startups.map((startup) => (
                    <tr key={startup.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <img 
                              className="h-10 w-10 rounded-full" 
                              src={startup.logo} 
                              alt={startup.name}
                              onError={handleImageError}
                            />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{startup.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{startup.industry}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{startup.stage}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span className="text-sm text-gray-900 mr-2">{startup.matchScore}%</span>
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full" 
                              style={{ width: `${startup.matchScore}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button className="text-indigo-600 hover:text-indigo-900 mr-3">View</button>
                        <button className="text-green-600 hover:text-green-900">Connect</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border rounded-lg p-4">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Upcoming Events</h2>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <div className="flex-shrink-0 bg-indigo-100 rounded-md p-2 mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-gray-800 font-medium">Startup Pitch Night</p>
                    <p className="text-sm text-gray-500">June 15, 2023 • 6:00 PM</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 bg-indigo-100 rounded-md p-2 mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-gray-800 font-medium">Investor Networking</p>
                    <p className="text-sm text-gray-500">June 22, 2023 • 5:30 PM</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 bg-indigo-100 rounded-md p-2 mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-gray-800 font-medium">Funding Workshop</p>
                    <p className="text-sm text-gray-500">June 28, 2023 • 2:00 PM</p>
                  </div>
                </li>
              </ul>
            </div>
            
            <div className="border rounded-lg p-4">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Investment Insights</h2>
              <ul className="space-y-3">
                <li>
                  <a href="#" className="block p-3 hover:bg-gray-50 rounded-lg transition">
                    <p className="text-gray-800 font-medium">2023 Startup Funding Trends</p>
                    <p className="text-sm text-gray-500 mt-1">Analysis of emerging sectors and investment patterns</p>
                  </a>
                </li>
                <li>
                  <a href="#" className="block p-3 hover:bg-gray-50 rounded-lg transition">
                    <p className="text-gray-800 font-medium">Due Diligence Checklist</p>
                    <p className="text-sm text-gray-500 mt-1">Essential steps before finalizing your investment</p>
                  </a>
                </li>
                <li>
                  <a href="#" className="block p-3 hover:bg-gray-50 rounded-lg transition">
                    <p className="text-gray-800 font-medium">Term Sheet Templates</p>
                    <p className="text-sm text-gray-500 mt-1">Standardized documents for investment agreements</p>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};