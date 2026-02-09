import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Droplets, Lock, Mail, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login, user } = useAuth(); // This should internally call loginUser from api.js
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // We pass credentials to the context's login function
      const returnedUser = await login(email, password);

      if (returnedUser) {
        const role = returnedUser.role;
        // show role and permissions to the user
        const perms = returnedUser.permissions && returnedUser.permissions.length ? returnedUser.permissions[0] : null;
        let msg = `Signed in as ${role || 'User'}`;
        if (perms) {
          msg += ` — Permissions: view_all=${perms.can_view_all}, create=${perms.can_create}, update=${perms.can_update}, delete=${perms.can_delete}`;
        }
        toast.success(msg);
        // Navigate to dashboard for both admin and operator
        navigate('/dashboard');
        // } else {
        //   navigate('/dashboard');
        // }
      } else {
        setError('Invalid credentials. Please check your email and password.');
      }
    } catch (err) {
      // Use the error message from the API if available
      setError(err.message || 'Login failed. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Decorative (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 water-gradient relative overflow-hidden bg-primary">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20" />
        
        {/* Animated water bubbles */}
        <div className="absolute inset-0">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white/10 animate-pulse"
              style={{
                width: `${30 + i * 20}px`,
                height: `${30 + i * 20}px`,
                left: `${10 + i * 15}%`,
                top: `${20 + (i % 3) * 25}%`,
                animationDelay: `${i * 0.5}s`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col justify-center items-center w-full p-12 text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-md">
              <Droplets className="h-12 w-12" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4 text-center">
            Water Tank Management
          </h1>
          <p className="text-xl text-center opacity-90 max-w-md">
            Efficiently manage your water tanks, deliveries, and monitor usage in real-time.
          </p>
          
          <div className="mt-12 grid grid-cols-2 gap-6 text-center">
            <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10">
              <div className="text-3xl font-bold">100+</div>
              <div className="text-sm opacity-80">Tanks Managed</div>
            </div>
            <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10">
              <div className="text-3xl font-bold">500K</div>
              <div className="text-sm opacity-80">Liters Tracked</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="p-3 bg-primary rounded-2xl shadow-lg">
              <Droplets className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Water Tank
            </h1>
          </div>

          <Card className="border-0 shadow-xl bg-white">
            <CardHeader className="space-y-1 pb-6">
              <CardTitle className="text-2xl">Welcome back</CardTitle>
              <CardDescription>
                Enter your credentials to access your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-100">
                    {error}
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  variant="water"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={isLoading}
                >
                  {isLoading ? 'Signing in...' : 'Sign in'}
                </Button>
              </form>

              <div className="mt-6 text-center text-sm text-slate-400">
                <p>Tank Management System | Comdata Innovation Pvt Ltd.</p>
                <p className="mt-1 font-medium text-blue-600"> © All Rights Reserved | 2026 - 2028</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Login;