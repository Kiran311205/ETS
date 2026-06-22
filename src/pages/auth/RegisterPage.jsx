import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock, User, Eye, EyeOff, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, isLoading } = useAuthStore();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const validate = (formData = form) => {
    const e = {};
    if (!formData.fullName || formData.fullName.trim().length < 3) e.fullName = 'Full name must be at least 3 characters';
    if (!formData.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Invalid email format';
    if (!formData.password || formData.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const updatedForm = { ...form };
    if (!updatedForm.confirmPassword) {
      updatedForm.confirmPassword = updatedForm.password;
    }
    if (!validate(updatedForm)) return;
    const result = await register(updatedForm.fullName.trim(), updatedForm.email, updatedForm.password);
    if (result.success) {
      setSuccess(true);
      toast.success('Registration successful!');
    } else {
      toast.error(result.message);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Registration Successful!</h2>
          <p className="text-gray-500 mb-6">
            Your account has been created and is currently <strong>pending approval</strong>. 
            An admin will review your request and activate your account.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-left">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-800">Account Pending</p>
                <p className="text-xs text-amber-700 mt-1">
                  You will receive a notification once your account is activated. This process typically takes 24 hours.
                </p>
              </div>
            </div>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 bg-violet-600 text-white rounded-xl font-semibold hover:bg-violet-700 transition-colors"
          >
            Back to Login
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  const validDomains = ['sskatt.com'];
  const emailDomain = form.email.trim().split('@')[1]?.toLowerCase();
  const isValidDomain = validDomains.includes(emailDomain);

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-gray-900 via-indigo-950 to-gray-900 relative overflow-hidden flex-col justify-center p-16">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-20 right-20 w-72 h-72 bg-indigo-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-64 h-64 bg-violet-600/20 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 bg-violet-600 rounded-xl flex items-center justify-center">
              <Building2 size={24} className="text-white" />
            </div>
            <h1 className="text-white text-2xl font-bold">sskatt</h1>
          </div>
          <h2 className="text-white text-4xl font-bold leading-tight mb-6">
            Join Your<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">
              Organization
            </span>
          </h2>
          <p className="text-gray-300 text-lg mb-12 leading-relaxed">
            Create your employee account and get access to attendance tracking, work management, and more.
          </p>
          <div className="space-y-4">
            {[
              '✅ Track your daily attendance',
              '✅ Manage tasks and work logs',
              '✅ Apply and track leave requests',
              '✅ Stay updated with notifications',
            ].map(item => (
              <p key={item} className="text-gray-300 text-sm">{item}</p>
            ))}
          </div>
          <div className="mt-10 p-4 bg-white/5 border border-white/10 rounded-xl backdrop-blur-sm">
            <p className="text-amber-300 text-sm font-medium mb-1">📌 Important Note</p>
            <p className="text-gray-400 text-xs">
              Registration requires a valid company email (@sskatt.com). 
              New accounts require admin approval before login.
            </p>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center">
              <Building2 size={20} className="text-white" />
            </div>
            <h1 className="text-gray-900 text-xl font-bold">sskatt</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Create Account</h2>
            <p className="text-gray-500 mt-2">Register with your company email</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Full Name"
              id="fullName"
              type="text"
              value={form.fullName}
              onChange={e => setForm({ ...form, fullName: e.target.value })}
              placeholder="Full Name"
              icon={<User size={16} />}
              error={errors.fullName}
              required
            />

            <div>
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
                helpText="Must use company domain: @sskatt.com"
              />
              {form.email && form.email.includes('@') && (
                <p className={`text-xs mt-1 flex items-center gap-1 ${isValidDomain ? 'text-emerald-600' : 'text-red-500'}`}>
                  {isValidDomain ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
                  {isValidDomain ? 'Valid company email' : 'Invalid company domain'}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">Password <span className="text-red-500">*</span></label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Lock size={16} />
                </div>
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Password (at least 6 characters)"
                  className={`w-full rounded-lg border text-sm pl-10 pr-10 py-2.5 outline-none transition-all
                    ${errors.password ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white focus:border-violet-500 focus:ring-2 focus:ring-violet-100'}`}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">Confirm Password <span className="text-red-500">*</span></label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Lock size={16} />
                </div>
                <input
                  id="confirmPassword"
                  type="password"
                  value={form.confirmPassword}
                  onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Re-enter password"
                  className={`w-full rounded-lg border text-sm pl-10 pr-4 py-2.5 outline-none transition-all
                    ${errors.confirmPassword ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white focus:border-violet-500 focus:ring-2 focus:ring-violet-100'}`}
                />
              </div>
              {errors.confirmPassword && <p className="text-xs text-red-600">{errors.confirmPassword}</p>}
            </div>

            <Button type="submit" fullWidth size="lg" loading={isLoading}>
              Create Account
              <ArrowRight size={18} />
            </Button>
          </form>

          <p className="mt-6 text-center text-gray-500 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-violet-600 font-semibold hover:text-violet-700">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
