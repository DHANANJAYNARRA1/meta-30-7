import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, Info, Wrench, Menu, X, Package, Briefcase, DollarSign, User,
  LogOut, Settings as SettingsIcon
} from 'lucide-react';

const Logo = () => (
  <span className="text-3xl font-black tracking-tighter text-white">METAVERTEX</span>
);

const NavItem: React.FC<{ to: string, icon: React.ReactNode, children: React.ReactNode, onClick?: () => void }> = ({ to, icon, children, onClick }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onClick) onClick();

    if (to.startsWith('/#')) {
      if (location.pathname === '/') {
        const id = to.substring(2);
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate(to);
      }
    } else {
      navigate(to);
    }
  };

  return (
    <a
      href={to}
      onClick={handleNavClick}
      className="flex items-center gap-2 px-3 py-2 rounded-md text-base font-bold transition-colors text-gray-300 hover:bg-gray-700 hover:text-white cursor-pointer w-full"
    >
      {icon}
      {children}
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
    { name: 'Solutions', path: '/#solutions', icon: <Wrench size={18} /> },
    { name: 'About', path: '/#about', icon: <Info size={18} /> },
    { name: 'Founders', path: '/founders', icon: <Briefcase size={18} /> },
    { name: 'Investors', path: '/investors', icon: <DollarSign size={18} /> },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    try {
      const stored = localStorage.getItem('userInfo');
      const parsed = stored ? JSON.parse(stored) : null;
      setUserInfo(parsed?.user || parsed || null);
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

  const navigateToSettings = () => {
    localStorage.setItem('openSettings', 'true');
    navigate(getDashboardPath());
  };

  const getInitial = () =>
    userInfo?.name?.charAt(0)?.toUpperCase() ?? userInfo?.name?.charAt(0)?.toUpperCase() ?? '?';

  const getDisplayName = () =>
    userInfo?.name ?? userInfo?.name ?? 'User';

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-black/80 backdrop-blur-sm shadow-lg' : 'bg-black'}`}>
      <div className="container mx-auto px-4 sm:px-6 py-3 flex justify-between items-center">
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
                className="flex items-center gap-2 text-white font-semibold rounded-full p-1 pr-3 hover:bg-gray-700 transition"
              >
                <span className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-lg font-bold">
                  {getInitial()}
                </span>
                <span>{getDisplayName()}</span>
              </button>
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                  <NavLink to={getDashboardPath()} className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <User size={16} className="mr-2" /> Dashboard
                  </NavLink>
                  <button onClick={navigateToSettings} className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <SettingsIcon size={16} className="mr-2" /> Settings
                  </button>
                  <div className="border-t border-gray-100 my-1"></div>
                  <button onClick={handleLogout} className="w-full text-left flex items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100">
                    <LogOut size={16} className="mr-2" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => navigate('/auth')}
              className="hidden md:inline-block bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors shadow-md hover:shadow-lg"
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
        <div className="md:hidden bg-black/90 backdrop-blur-md">
          <nav className="flex flex-col items-start px-4 pt-2 pb-4 space-y-2">
            {navLinks.map(link => (
              <NavItem key={link.name} to={link.path} icon={link.icon} onClick={() => setIsMenuOpen(false)}>
                {link.name}
              </NavItem>
            ))}
            {userInfo ? (
              <div className="w-full pt-4 mt-2 border-t border-gray-700">
                <div className="flex items-center gap-3 px-3 mb-3">
                  <span className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-lg font-bold text-white">
                    {getInitial()}
                  </span>
                  <div>
                    <div className="font-bold text-white">{getDisplayName()}</div>
                    <div className="text-sm text-gray-400">{userInfo.userType}</div>
                  </div>
                </div>
                <NavItem to={getDashboardPath()} icon={<User size={18} />} onClick={() => setIsMenuOpen(false)}>
                  Dashboard
                </NavItem>
                <button
                  onClick={() => { navigateToSettings(); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-base font-bold transition-colors text-gray-300 hover:bg-gray-700 hover:text-white cursor-pointer"
                >
                  <SettingsIcon size={18} /> Settings
                </button>
                <button
                  onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-base font-bold transition-colors text-red-400 hover:bg-red-900/50"
                >
                  <LogOut size={18} /> Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => { navigate('/auth'); setIsMenuOpen(false); }}
                className="w-full bg-indigo-600 text-white mt-2 px-3 py-2.5 rounded-lg text-base font-bold hover:bg-indigo-700 transition-colors shadow-md"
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
