import React, { useState } from 'react';
import { X, User, Lock, Mail, ArrowRight, ShieldAlert } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (username: string, password?: string) => Promise<void>;
  onRegister: (username: string, email: string) => Promise<void>;
}

type AuthMode = 'login' | 'register' | 'admin';

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin, onRegister }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        if (!email || !username || !password) throw new Error("All fields are required");
        await onRegister(username, email);
      } else {
        // Login or Admin Login
        if (!username || !password) throw new Error("Username and password required");
        await onLogin(username, password);
      }
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const isRegister = mode === 'register';
  const isAdmin = mode === 'admin';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className={`bg-nexus-card w-full max-w-md rounded-xl border ${isAdmin ? 'border-red-500/50' : 'border-gray-700'} shadow-2xl overflow-hidden animate-fadeIn transition-colors duration-300`}>
        {/* Header */}
        <div className={`relative p-6 border-b ${isAdmin ? 'bg-red-900/20 border-red-500/30' : 'bg-gradient-to-r from-gray-800 to-gray-900 border-gray-700'}`}>
          <h2 className={`text-2xl font-bold text-center flex items-center justify-center gap-2 ${isAdmin ? 'text-red-400' : 'text-white'}`}>
            {isAdmin && <ShieldAlert size={24} />}
            {isAdmin ? 'Admin Portal' : (isRegister ? 'Join NexusMarket' : 'Welcome Back')}
          </h2>
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition">
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <div className="p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Username</label>
              <div className="relative">
                <User size={18} className="absolute left-3 top-3 text-gray-500" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-nexus-accent transition"
                  placeholder="Enter username"
                />
              </div>
            </div>

            {isRegister && (
              <div>
                <label className="block text-sm text-gray-400 mb-1">Email</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3 top-3 text-gray-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-nexus-accent transition"
                    placeholder="Enter email"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm text-gray-400 mb-1">Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-3 text-gray-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-nexus-accent transition"
                  placeholder="Enter password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full font-bold py-3 rounded-lg transition shadow-lg flex items-center justify-center gap-2 mt-2 ${
                isAdmin 
                  ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-500/20' 
                  : 'bg-nexus-accent hover:bg-blue-600 text-white shadow-blue-500/20'
              }`}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  {isAdmin ? 'Access Dashboard' : (isRegister ? 'Create Account' : 'Login')} <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center space-y-3">
            {!isAdmin && (
              <p className="text-gray-400 text-sm">
                {isRegister ? 'Already have an account?' : "Don't have an account?"}
                <button
                  onClick={() => {
                    setMode(isRegister ? 'login' : 'register');
                    setError('');
                  }}
                  className="ml-2 text-nexus-accent hover:text-blue-400 font-medium"
                >
                  {isRegister ? 'Login here' : 'Register now'}
                </button>
              </p>
            )}

            <div className="pt-3 border-t border-gray-800">
               {isAdmin ? (
                 <button 
                   onClick={() => { setMode('login'); setError(''); }}
                   className="text-sm text-gray-500 hover:text-white transition"
                 >
                   &larr; Back to User Login
                 </button>
               ) : (
                 <button 
                   onClick={() => { setMode('admin'); setError(''); }}
                   className="text-xs text-gray-600 hover:text-red-400 transition flex items-center justify-center gap-1 mx-auto"
                 >
                   <ShieldAlert size={12} /> Admin Login
                 </button>
               )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};