import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, Info, Wrench, Menu, X, Package, DollarSign, User,
  LogOut, Settings as SettingsIcon
} from 'lucide-react';

const Logo = () => (
  <span className="text-3xl font-black tracking-tighter text-white">METAVERTEX</span>
);

type NavItemProps = { to: string, icon: React.ReactNode, children: React.ReactNode, onClick?: () => void };

const NavItem: React.FC<NavItemProps> = ({ to, icon, children, onClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  // Only highlight when exact path matches, not for homepage sections
  // Don't highlight Home by default
  const isActive = location.pathname === to && to !== '/' && !to.startsWith('/#');

  const handleNavClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onClick) onClick();

    if (to.startsWith('/#')) {
      const id = to.substring(2);
      // Always navigate to homepage first for section links
      if (location.pathname !== '/') {
        navigate('/');
        // Use a longer timeout to ensure the page has loaded
        setTimeout(() => {
          const element = document.getElementById(id);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          } else {
            console.log(`Element with id ${id} not found after navigation`);
          }
        }, 800); // Increased timeout for better reliability
      } else {
        // We're already on the homepage, just scroll to the section
        setTimeout(() => {
          const element = document.getElementById(id);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          } else {
            console.log(`Element with id ${id} not found on homepage`);
          }
        }, 100); // Small timeout to ensure DOM is ready
      }
    } else {
      navigate(to);
    }
  };

  return (
    <a
      href={to}
      onClick={handleNavClick}
      className={`flex items-center gap-2 px-3 py-2 rounded-md text-base font-bold transition-colors ${isActive ? 'bg-indigo-600 text-white' : 'text-white hover:bg-gray-700'} cursor-pointer w-full`}
    >
      {icon}
      <span className="font-bold">{children}</span>
    </a>
  );
};

export const Header: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/', icon: <Home size={18} /> },
    { name: 'Products', path: '/#products', icon: <Package size={18} /> },
    { name: 'Solution', path: '/#solutions', icon: <Wrench size={18} /> },
     {name: 'About', path: '/#about',  icon: <Info size={18} /> },
    { name: 'Founder', path: '/founders', icon: <Info size={18} /> },
    { name: 'Investor', path: '/investors', icon: <DollarSign size={18} /> },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    handleScroll(); // Set initial scroll state
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    try {
      const stored = localStorage.getItem('userInfo');
      const parsed = stored ? JSON.parse(stored) : null;
      setUserInfo(parsed?.user || parsed || null);
      // Remove setIsAuthenticated as it's not defined
    } catch {
      setUserInfo(null);
      localStorage.removeItem('userInfo');
    }
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    localStorage.removeItem('openSettings');
    setUserInfo(null);
    setIsDropdownOpen(false);
    navigate('/auth');
  };

  const getDashboardPath = () => {
    if (!userInfo) return '/';
    switch (userInfo.userType) {
      case 'Founder': return '/founder-dashboard';
      case 'Investor':
      case 'Knowledge Investor':
      case 'Finance Investor': return '/investor-dashboard';
      case 'Admin': return '/admin-dashboard';
      case 'SuperAdmin': return '/superadmin-dashboard';
      default: return '/';
    }
  };

  const navigateToHome = () => {
    navigate('/');
  };

  const navigateToDashboard = () => {
    navigate(getDashboardPath());
  };

  const navigateToSettings = () => {
    localStorage.setItem('openSettings', 'true');
    navigate(getDashboardPath());
  };

  const getInitial = () =>
    userInfo?.name?.charAt(0)?.toUpperCase() ?? userInfo?.name?.charAt(0)?.toUpperCase() ?? '?';

  const getDisplayName = () =>
    userInfo?.name ?? userInfo?.name ?? 'User';

  return (
    <header className="fixed w-full z-50 transition-all duration-300 bg-black py-4">
      <div className="container mx-auto px-6 flex justify-between items-center">
        <NavLink to="/" className="flex items-center gap-3">
          <Logo />
        </NavLink>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center space-x-1">
          {navLinks.map(link => (
            <NavItem key={link.name} to={link.path} icon={link.icon}>{link.name}</NavItem>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {userInfo ? (
            <div className="relative hidden md:block" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 text-white font-bold rounded-full p-1 pr-3 hover:bg-gray-700 transition"
              >
                <span className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-lg font-bold text-white overflow-hidden">
                  {userInfo.profileImage ? (
                    <img 
                        src={userInfo.profileImage} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/placeholder.svg';
                        }}
                      />
                  ) : (
                    getInitial()
                  )}
                </span>
                <div className="flex flex-col items-start">
                  <span className="font-bold text-white">{getDisplayName()}</span>
                  <span className="text-xs text-gray-300">{userInfo.userType}</span>
                </div>
              </button>
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-black rounded-md shadow-lg py-1 z-50 border border-gray-700">
                <NavLink to={getDashboardPath()} className="flex items-center px-4 py-2 text-sm font-bold text-white hover:bg-gray-700">
                  <User size={16} className="mr-2" /> <span className="font-bold">Dashboard</span>
                </NavLink>
                <button onClick={navigateToSettings} className="w-full text-left flex items-center px-4 py-2 text-sm font-bold text-white hover:bg-gray-700">
                  <SettingsIcon size={16} className="mr-2" /> <span className="font-bold">Settings</span>
                </button>
                <div className="border-t border-gray-700 my-1"></div>
                <button onClick={handleLogout} className="w-full text-left flex items-center px-4 py-2 text-sm font-bold text-red-600 hover:bg-gray-800">
                  <LogOut size={16} className="mr-2" /> <span className="font-bold">Logout</span>
                </button>
              </div>
              )}
            </div>
          ) : (
            <button
                onClick={() => navigate('/auth')}
                className="hidden md:inline-block bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors shadow-md hover:shadow-lg border border-indigo-500"
              >
                Sign In / Sign Up
              </button>
          )}

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white p-2 rounded-md hover:bg-gray-700">
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-black">
          <nav className="flex flex-col items-start px-4 pt-2 pb-4 space-y-2">
            {navLinks.map(link => (
              <NavItem key={link.name} to={link.path} icon={link.icon} onClick={() => setIsMenuOpen(false)}>
                {link.name}
              </NavItem>
            ))}
            {userInfo ? (
              <div className="w-full pt-4 mt-2 border-t border-gray-700">
                <div className="flex items-center gap-3 px-3 mb-3">
                  <span className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-lg font-bold text-white overflow-hidden">
                    {userInfo.profileImage ? (
                      <img 
                        src={userInfo.profileImage} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/placeholder.svg';
                        }}
                      />
                    ) : (
                      getInitial()
                    )}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-bold text-white">{getDisplayName()}</span>
                    <span className="text-xs text-gray-300">{userInfo.userType}</span>
                  </div>
                </div>
                <button
                  onClick={() => { navigateToHome(); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-base font-bold transition-colors text-white hover:bg-gray-700 cursor-pointer"
                >
                  <Home size={18} /> <span className="font-bold">Home</span>
                </button>
                <button
                  onClick={() => { navigateToDashboard(); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-base font-bold transition-colors text-white hover:bg-gray-700 cursor-pointer"
                >
                  <User size={18} /> <span className="font-bold">Dashboard</span>
                </button>
                <button
                  onClick={() => { navigateToSettings(); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-base font-bold transition-colors text-white hover:bg-gray-700 cursor-pointer"
                >
                  <SettingsIcon size={18} /> <span className="font-bold">Settings</span>
                </button>
                <button
                  onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-base font-bold transition-colors text-red-600 hover:bg-gray-800"
                >
                  <LogOut size={18} /> <span className="font-bold">Logout</span>
                </button>
              </div>
            ) : (
              <button
                  onClick={() => { navigate('/auth'); setIsMenuOpen(false); }}
                  className="w-full bg-indigo-600 text-white mt-2 px-3 py-2.5 rounded-lg text-base font-bold hover:bg-indigo-700 transition-colors shadow-md border border-indigo-500"
                >
                  Sign In / Sign Up
                </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};
