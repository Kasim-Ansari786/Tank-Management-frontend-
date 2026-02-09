import React, { useState } from 'react';
import { Lock, Mail, ShieldCheck, UserCog, Loader2 } from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast'; 
import { registerUser } from '../../api'; 

const LoginPage = () => {
  const initialFormState = {
    email: '',
    password: '',
    role: 'OPERATOR',
  };

  const [formData, setFormData] = useState(initialFormState);
  const [isLoading, setIsLoading] = useState(false);

  // Brand Styles
  const customBrandColor = { backgroundColor: 'hsl(173 80% 40%)' };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Validation logic
    if (formData.role === 'ADMIN' && !formData.email.toLowerCase().includes('admin')) {
      toast.error("Access Denied: Administrative email required.");
      setIsLoading(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        username: formData.email ? formData.email.split('@')[0] : undefined,
      };

      const response = await registerUser(payload);

      // Determine the best message to show
      const successMsg = 
        response?.data?.message || 
        response?.message || 
        (response?.user?.username ? `Welcome, ${response.user.username}` : `Successfully logged in as ${formData.role}`);

      toast.success(successMsg);
      
      // Clear the form after success
      setFormData(initialFormState);

    } catch (err) {
      // Enhanced error catching
      const errorMsg = err.response?.data?.message || err.response?.data?.error || "Server connection failed.";
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 font-sans">
      <Toaster 
        position="top-right" 
        toastOptions={{
          duration: 4000,
          style: { borderRadius: '12px', background: '#333', color: '#fff' }
        }} 
      />

      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden transition-all duration-300">
        <div 
          className="p-10 text-center transition-all duration-500"
          style={formData.role === 'ADMIN' ? { backgroundColor: '#1e293b' } : customBrandColor}
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-4 backdrop-blur-md border border-white/30">
            {formData.role === 'ADMIN' ? (
              <UserCog className="text-white w-9 h-9" />
            ) : (
              <ShieldCheck className="text-white w-9 h-9" />
            )}
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">System Login</h2>
          <p className="text-white/80 text-xs mt-2 uppercase tracking-[0.2em] font-semibold">
            {formData.role} Access
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {/* Role Dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Account Type</label>
            <div className="relative">
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="block w-full px-4 py-3.5 bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl appearance-none focus:ring-2 focus:ring-[hsl(173,80%,40%)] outline-none transition-all cursor-pointer font-medium"
              >
                <option value="OPERATOR">OPERATOR</option>
                <option value="ADMIN">ADMINISTRATOR</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
              </div>
            </div>
          </div>

          {/* Email Input */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400">
                <Mail size={18} />
              </span>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="block w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-[hsl(173,80%,40%)] outline-none transition-all"
                placeholder="user@system.com"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Security Key</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400">
                <Lock size={18} />
              </span>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="block w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-[hsl(173,80%,40%)] outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center items-center py-4 px-4 rounded-2xl text-white font-bold transition-all shadow-lg transform active:scale-[0.98] disabled:opacity-70 mt-4"
            style={formData.role === 'ADMIN' ? { backgroundColor: '#1e293b' } : customBrandColor}
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin mr-2" size={20} />
                Verifying...
              </>
            ) : (
              `LOGIN AS ${formData.role}`
            )}
          </button>
        </form>

        <div className="pb-8 text-center">
          <p className="text-xs text-slate-400">
            System Protected | {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;