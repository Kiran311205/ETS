import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock, Eye, EyeOff, ArrowRight, Shield } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email format';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    const result = await login(form.email, form.password);
    if (result.success) {
      toast.success(`Welcome back, ${result.user.fullName.split(' ')[0]}!`);
      navigate(result.user.role === 'admin' ? '/admin' : '/employee');
    } else {
      toast.error(result.message);
    }
  };

  const demoUsers = [
    { label: 'Admin Login', email: 'admin@sskatt.com', password: 'admin123', color: 'bg-amber-50 border-amber-200 text-amber-700' },
    { label: 'Employee Login', email: 'arjun@sskatt.com', password: 'emp123', color: 'bg-violet-50 border-violet-200 text-violet-700' },
  ];

  const fillDemo = (u) => setForm({ email: u.email, password: u.password });

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-gray-900 via-violet-950 to-gray-900 relative overflow-hidden flex-col justify-center p-16">
        {/* Background elements */}
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-20 left-20 w-72 h-72 bg-violet-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 bg-violet-600 rounded-xl flex items-center justify-center">
              <Building2 size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-white text-2xl font-bold">sskatt</h1>
              <p className="text-violet-300 text-sm">Employee Management System</p>
            </div>
          </div>

          <h2 className="text-white text-5xl font-bold leading-tight mb-6">
            Manage Your<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-blue-400">
              Workforce
            </span><br />
            Efficiently
          </h2>

          <p className="text-gray-300 text-lg mb-12 leading-relaxed">
            Track attendance, manage tasks, approve leaves, and gain powerful insights — all in one platform.
          </p>

          <div className="grid grid-cols-2 gap-4">
            {[
              { value: '500+', label: 'Companies', icon: '🏢' },
              { value: '10K+', label: 'Employees', icon: '👥' },
              { value: '99.9%', label: 'Uptime', icon: '⚡' },
              { value: 'IST', label: 'Timezone', icon: '🕐' },
            ].map(item => (
              <div key={item.label} className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
                <div className="text-2xl mb-1">{item.icon}</div>
                <div className="text-white font-bold text-xl">{item.value}</div>
                <div className="text-gray-400 text-sm">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center">
              <Building2 size={20} className="text-white" />
            </div>
            <h1 className="text-gray-900 text-xl font-bold">sskatt</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
            <p className="text-gray-500 mt-2">Sign in to your account to continue</p>
          </div>

          {/* Demo Quick Login */}
          <div className="mb-6 space-y-2">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Quick Demo Login</p>
            <div className="grid grid-cols-2 gap-2">
              {demoUsers.map(u => (
                <button
                  key={u.email}
                  onClick={() => fillDemo(u)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${u.color} hover:opacity-90`}
                >
                  <Shield size={14} />
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Company Email"
              id="email"
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="you@sskatt.com"
              icon={<Mail size={16} />}
              error={errors.email}
              required
            />

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">Password <span className="text-red-500">*</span></label>
              </div>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Lock size={16} />
                </div>
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter your password"
                  className={`w-full rounded-lg border text-sm pl-10 pr-10 py-2.5 outline-none transition-all
                    ${errors.password
                      ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                      : 'border-gray-200 bg-white focus:border-violet-500 focus:ring-2 focus:ring-violet-100'
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
            </div>

            <Button
              type="submit"
              fullWidth
              size="lg"
              loading={isLoading}
              className="mt-2"
            >
              Sign In
              <ArrowRight size={18} />
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-500 text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="text-violet-600 font-semibold hover:text-violet-700">
                Register here
              </Link>
            </p>
          </div>

          {/* Info */}
          <div className="mt-8 p-4 bg-blue-50 border border-blue-100 rounded-xl">
            <p className="text-xs text-blue-700 font-medium mb-1">ℹ️ For Demo Access</p>
            <p className="text-xs text-blue-600">
              Admin: admin@sskatt.com / admin123<br />
              Employee: arjun@sskatt.com / emp123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
