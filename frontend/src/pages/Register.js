import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiEye, FiEyeOff, FiMail, FiLock, FiUser, FiArrowRight, FiCheck } from 'react-icons/fi';
import Logo from '../components/Logo';

const StrengthBar = ({ password }) => {
  const checks = [
    password.length >= 6,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', 'bg-rose-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];

  if (!password) return null;
  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {[1,2,3,4].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= score ? colors[score] : 'bg-gray-200'}`} />
        ))}
      </div>
      <p className={`text-xs font-medium ${score <= 1 ? 'text-rose-600' : score === 2 ? 'text-amber-600' : score === 3 ? 'text-blue-600' : 'text-emerald-600'}`}>
        {labels[score]}
      </p>
    </div>
  );
};

const Register = () => {
  const [formData, setFormData]       = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPwd, setShowPwd]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors]           = useState({});

  const { register, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (isAuthenticated) navigate('/dashboard', { replace: true }); }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!formData.name.trim())                                    e.name    = 'Name is required';
    else if (formData.name.trim().length < 2)                     e.name    = 'Name must be at least 2 characters';
    if (!formData.email)                                          e.email   = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email))               e.email   = 'Invalid email address';
    if (!formData.password)                                       e.password = 'Password is required';
    else if (formData.password.length < 6)                        e.password = 'At least 6 characters required';
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password))
                                                                  e.password = 'Must include uppercase, lowercase & number';
    if (!formData.confirmPassword)                                e.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword)      e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const { confirmPassword, ...userData } = formData;
    const result = await register(userData);
    if (result.success) navigate('/dashboard', { replace: true });
  };

  const requirements = [
    { label: 'At least 6 characters', met: formData.password.length >= 6 },
    { label: 'One uppercase letter',  met: /[A-Z]/.test(formData.password) },
    { label: 'One lowercase letter',  met: /[a-z]/.test(formData.password) },
    { label: 'One number',            met: /\d/.test(formData.password) },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-violet-600 via-blue-700 to-blue-600 flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/5 rounded-full translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full -translate-x-1/3 translate-y-1/3" />

        <div className="relative z-10 text-center">
          <div className="flex justify-center mb-8">
            <Logo iconClass="w-10 h-10" textClass="text-2xl font-bold text-white ml-3" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Start your financial journey</h2>
          <p className="text-blue-200 text-lg max-w-sm">
            Join thousands of users who manage their finances smarter with Finance Management.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-4">
            {[
              { icon: '📊', label: 'Smart Analytics' },
              { icon: '🔒', label: 'Secure & Private' },
              { icon: '📱', label: 'Mobile Friendly' },
              { icon: '🤖', label: 'AI Assistant' },
            ].map(f => (
              <div key={f.label} className="bg-white/10 rounded-2xl p-4 text-center">
                <div className="text-3xl mb-2">{f.icon}</div>
                <p className="text-white text-sm font-medium">{f.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 overflow-y-auto">
        <div className="w-full max-w-md animate-fade-in py-6">
          <div className="flex justify-center mb-8 lg:hidden">
            <Logo iconClass="w-8 h-8" textClass="text-xl font-bold text-gray-900 ml-2" />
          </div>

          <div className="card p-8 shadow-soft">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
              <p className="text-gray-500 mt-1 text-sm">Free forever. No credit card required.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input name="name" type="text" autoComplete="name"
                    className={`input pl-10 ${errors.name ? 'input-error' : ''}`}
                    placeholder="John Doe"
                    value={formData.name} onChange={handleChange} />
                </div>
                {errors.name && <p className="mt-1.5 text-xs text-rose-600">{errors.name}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email address</label>
                <div className="relative">
                  <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input name="email" type="email" autoComplete="email"
                    className={`input pl-10 ${errors.email ? 'input-error' : ''}`}
                    placeholder="you@example.com"
                    value={formData.email} onChange={handleChange} />
                </div>
                {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input name="password" type={showPwd ? 'text' : 'password'} autoComplete="new-password"
                    className={`input pl-10 pr-10 ${errors.password ? 'input-error' : ''}`}
                    placeholder="Create a strong password"
                    value={formData.password} onChange={handleChange} />
                  <button type="button" onClick={() => setShowPwd(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPwd ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                  </button>
                </div>
                <StrengthBar password={formData.password} />
                {errors.password && <p className="mt-1.5 text-xs text-rose-600">{errors.password}</p>}
                {formData.password && (
                  <div className="mt-2 grid grid-cols-2 gap-1">
                    {requirements.map(r => (
                      <div key={r.label} className={`flex items-center gap-1.5 text-xs ${r.met ? 'text-emerald-600' : 'text-gray-400'}`}>
                        <FiCheck className={`w-3 h-3 ${r.met ? 'text-emerald-500' : 'text-gray-300'}`} />
                        {r.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input name="confirmPassword" type={showConfirm ? 'text' : 'password'} autoComplete="new-password"
                    className={`input pl-10 pr-10 ${errors.confirmPassword ? 'input-error' : ''}`}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword} onChange={handleChange} />
                  <button type="button" onClick={() => setShowConfirm(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showConfirm ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="mt-1.5 text-xs text-rose-600">{errors.confirmPassword}</p>}
              </div>

              <button type="submit" disabled={loading}
                className="btn btn-primary w-full h-11 text-base gap-2 mt-2">
                {loading
                  ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <><span>Create Account</span><FiArrowRight className="w-4 h-4" /></>
                }
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
