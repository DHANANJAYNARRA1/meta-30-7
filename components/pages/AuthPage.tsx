import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';

// Configure axios base URL
axios.defaults.baseURL = window.location.hostname === 'localhost'
  ? 'http://localhost:5001'
  : window.location.origin;

const userTypes = ['Founder', 'Investor', 'Organization', 'Knowledge Investor', 'Finance Investor', 'Other']; // Mentor and SuperAdmin sign-up disabled
const orgTypeOptions = ["LLC", "Corporation", "Non-Profit", "Partnership"];
const orgSizeOptions = ["1-10 employees", "11-50 employees", "51-200 employees", "201+ employees"];
const roleOptions = ["CEO", "CTO", "Lead Developer", "Marketing Head", "Product Manager"];
const investmentRangeOptions = ["$10k - $50k", "$50k - $250k", "$250k - $1M", "$1M+"];
const investmentTimelineOptions = ["0-6 months", "6-12 months", "1-2 years", "2+ years"];
const industryFocusOptions = ["AgriTech", "HealthTech", "FinTech", "GreenTech", "SaaS", "DeepTech"];
const fundingStageOptions = ["Pre-Seed", "Seed", "Series A", "Series B+", "Bootstrapped"];
const productCategoryOptions = ["B2B", "B2C", "SaaS", "Hardware", "Marketplace"];
const incubationStatusOptions = ["Not Incubated", "Incubated", "Accelerated"];

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [signupSuccess, setSignupSuccess] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl my-8">
        <div className="flex justify-center mb-8">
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
          <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded-md" role="alert">
            <p className="font-bold">Registration Successful</p>
            <p>You can now log in with your new account.</p>
          </div>
        )}

        {isLogin ? <LoginSection setIsLogin={setIsLogin} /> : <SignUpSection setIsLogin={setIsLogin} setSignupSuccess={setSignupSuccess} />}
      </div>
    </div>
  );
};

const LoginSection: React.FC<{ setIsLogin: (isLogin: boolean) => void }> = ({ setIsLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // 🔐 LOGIN
  // AuthPage.tsx (inside handleLogin function)

const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  try {
    let res;
    let loginAttempted = false;

    // First try regular login
    try {
      console.log('Attempting regular user login...');
      res = await axios.post('/api/auth/login', { email, password });
      loginAttempted = true;
      console.log('Regular login successful');
    } catch (primaryErr: any) {
      const status = primaryErr?.response?.status;
      const msg = primaryErr?.response?.data?.message || primaryErr?.message;
      console.log('Regular login failed:', { status, msg });

      if (status === 404) {
        // User not found with regular login, try admin login
        console.log('User not found, attempting admin login...');
        try {
          res = await axios.post('/api/auth/login-admin', { email, password });
          loginAttempted = true;
          console.log('Admin login successful');
        } catch (adminErr: any) {
          const adminStatus = adminErr?.response?.status;
          const admMsg = adminErr?.response?.data?.message || adminErr?.message;
          console.log('Admin login failed:', { adminStatus, admMsg });

          // If admin login also fails with 404, user doesn't exist
          if (adminStatus === 404) {
            throw new Error('User not found. Please check your email address.');
          } else if (adminStatus === 401) {
            throw new Error('Invalid password. Please try again.');
          } else {
            throw new Error(admMsg || 'Admin login failed');
          }
        }
      } else if (status === 401) {
        throw new Error('Invalid password. Please try again.');
      } else {
        throw new Error(msg || 'Login failed');
      }
    }

    const { token, name, userType, profileImage, _id, uniqueId } = res.data;

    if (!userType) {
      console.error("userType missing in login response:", res.data);
      throw new Error("Unknown userType");
    }

    // Store complete user info including profile image and uniqueId
    localStorage.setItem(
      'userInfo',
      JSON.stringify({ token, name, userType, profileImage, _id, uniqueId })
    );
    
    console.log(`Login successful for ${userType} user: ${name} (${uniqueId || 'No uniqueId'})`);
    
    // Log activity after successful login
    try {
      // Use the current origin to determine the API URL
      await axios.post('/api/activity/log', 
        {
          activityType: 'login',
          page: '/auth',
          details: { method: 'regular_login' }
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
    } catch (activityErr: unknown) {
      console.error('Failed to log login activity:', activityErr);
      // Continue with login process even if activity logging fails
    }

    // Redirect based on user type
    let dashboardPath = '/';
    switch (userType) {
      case 'Founder':
        dashboardPath = '/founder-dashboard';
        break;
      case 'Investor':
        dashboardPath = '/investor-dashboard';
        break;
      case 'Knowledge Investor':
        dashboardPath = '/knowledge-investor-dashboard';
        break;
      case 'Finance Investor':
        dashboardPath = '/finance-investor-dashboard';
        break;
      case 'Mentor':
        dashboardPath = '/mentor-dashboard';
        break;
      case 'Admin':
        dashboardPath = '/admin-dashboard';
        console.log('Admin login detected - redirecting to admin dashboard');
        console.log('Admin details:', { name, uniqueId, _id });
        break;
      case 'SuperAdmin':
        dashboardPath = '/superadmin-dashboard';
        break;
      case 'Organization':
        dashboardPath = '/organization-dashboard';
        break;
      default:
        console.error('Unknown userType:', userType);
        dashboardPath = '/';
    }
    
    console.log(`Redirecting ${userType} user to ${dashboardPath}`);
    
    // Ensure we have a valid dashboard path
    if (!dashboardPath || dashboardPath === '/') {
      console.error('Invalid dashboard path for userType:', userType);
      // Fallback based on user type if path is invalid
      if (userType === 'Mentor') {
        console.log('Applying Mentor fallback path');
        dashboardPath = '/mentor-dashboard';
      } else if (userType === 'Investor' || userType.includes('Investor')) {
        console.log('Applying Investor fallback path');
        dashboardPath = '/investor-dashboard';
      }
    }
    
    console.log(`Final redirect path for ${userType}: ${dashboardPath}`);
    
    // Log page visit activity for the dashboard
    try {
      // Use the current origin to determine the API URL
      await axios.post('/api/activity/log', 
        {
          activityType: 'page_visit',
          page: dashboardPath,
          details: { method: 'login_redirect' }
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
    } catch (activityErr: unknown) {
      console.error('Failed to log dashboard visit activity:', activityErr);
      // Continue with navigation even if activity logging fails
    }
    
    navigate(dashboardPath, { replace: true });
  } catch (err: any) {
    console.error('handleLogin error:', err);
    const serverMessage = err?.message || err?.response?.data?.message;
    setError(serverMessage || 'Invalid email or password');
    setLoading(false);
  }
};


  return (
    <div>
      <h2 className="text-center text-3xl font-extrabold text-gray-900 mb-6">Sign in to Your Account</h2>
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
            <span className="sr-only">Toggle password visibility</span>
            {showPassword ? <EyeOff /> : <Eye />}
          </button>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center"><input id="remember-me" type="checkbox" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" /><label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">Remember me</label></div>
          <div className="text-sm"><a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">Forgot password?</a></div>
        </div>
        <button type="submit" disabled={loading} className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-blue-500 text-white font-semibold rounded-lg shadow-md hover:from-indigo-700 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed">{loading ? 'Signing In...' : 'Sign In'}</button>
        <div className="text-center text-sm text-gray-600"><p>Don't have an account? <button type="button" onClick={() => setIsLogin(false)} className="font-medium text-indigo-600 hover:text-indigo-500">Sign Up</button></p></div>
        <div className="text-center text-sm text-gray-600"><p>Super Admin? <NavLink to="/super-admin-login" className="font-medium text-indigo-600 hover:text-indigo-500">Access Admin Panel</NavLink></p></div>
      </form>
    </div>
  );
};
const SignUpSection: React.FC<{ setIsLogin: (isLogin: boolean) => void, setSignupSuccess: (success: boolean) => void }> = ({ setIsLogin, setSignupSuccess }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState<any>({
    userType: '', name: '', email: '', contact: '', password: '', confirmPassword: ''
  });
  const [dynamicFields, setDynamicFields] = useState<any>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Define the form data type
interface FormData {
  name: string;
  email: string;
  password: string;
  uploadedData?: string;
  userType?: string;
}

// Fixed function
const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
  const { name, value } = e.target;

  setFormData((prev: FormData) => ({
    ...prev,
    [name]: value, // Automatically update matching field like name, email, etc.
  }));

  if (name === 'userType') {
    switch (value) {
      case 'Organization':
        setDynamicFields({ organizationType: '', organizationSize: '' });
        break;
      case 'Mentor':
        setDynamicFields({ professionalRole: '', industryExpertise: '' });
        break;
      case 'Investor':
      case 'Knowledge Investor':
      case 'Finance Investor':
        setDynamicFields({ investmentRange: '', investmentTimeline: '', industryFocus: '' });
        break;
      case 'Founder':
        setDynamicFields({
          fundingStage: '',
          productCategory: '',
          fundingRangeNeeded: '',
          incubationStatus: '',
        });
        break;
      default:
        setDynamicFields({});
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
        try {
          const errorText = await response.text();
          let errorData;
          try {
            // Try to parse error as JSON
            errorData = JSON.parse(errorText);
          } catch (e: unknown) {
            // If parsing fails, create a default error object
            errorData = { message: 'Unknown registration error' };
          }
          throw new Error(errorData.message || `Registration failed (${response.status})`);
        } catch (e: unknown) {
          if (e instanceof Error) {
            throw new Error(e.message || 'Registration failed');
          } else {
            throw new Error('Registration failed');
          }
        }
      }

      setSignupSuccess(true);
      setIsLogin(true);
    } catch (err: unknown) {
      console.error('Registration API call failed:', err);
      if (err instanceof Error) {
        setError(err.message || 'Something went wrong');
      } else {
        setError('Something went wrong');
      }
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
    <div>
      <h2 className="text-center text-3xl font-extrabold text-gray-900 mb-6">Create an Account</h2>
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
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-800"><span className="sr-only">Toggle password visibility</span>{showPassword ? <EyeOff /> : <Eye />}</button>
        </div>
        <div className="relative">
          <input type={showConfirmPassword ? "text" : "password"} name="confirmPassword" placeholder="Confirm Password" value={formData.confirmPassword} onChange={handleInputChange} required className={inputClass} />
          <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-800"><span className="sr-only">Toggle confirm password visibility</span>{showConfirmPassword ? <EyeOff /> : <Eye />}</button>
        </div>
        {renderDynamicFields()}
        <button type="submit" disabled={loading} className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-500 text-white font-semibold rounded-lg shadow-md hover:from-indigo-700 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed">{loading ? 'Creating Account...' : 'Create Account'}</button>
        <div className="text-center text-sm text-gray-600"><p>Already have an account? <button type="button" onClick={() => setIsLogin(true)} className="font-medium text-indigo-600 hover:text-indigo-500">Sign In</button></p></div>
      </form>
    </div>
  );
}
export default AuthPage;