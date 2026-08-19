import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { UserAccount } from '../types';

interface LoginFormProps {
  onLogin: (user: UserAccount) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      setError('Please enter a username');
      return;
    }

    if (!password) {
      setError('Please enter a password');
      return;
    }

    setIsLoading(true);

    import('../api').then(({ api }) => {
      api.getUsers().then(allUsers => {
        setIsLoading(false);
        const matchedUser = allUsers.find(
          (u) => u.username.toLowerCase() === trimmedUsername.toLowerCase()
        );

        if (!matchedUser) {
          setError('Invalid username or password');
          return;
        }

        if (matchedUser.passwordHash !== password) {
          setError('Invalid username or password');
          return;
        }

        if (matchedUser.status === 'Inactive') {
          setError('Account is inactive. Please contact your system administrator.');
          return;
        }

        // Update last login timestamp
        const updatedUser: UserAccount = {
          ...matchedUser,
          lastLogin: new Date().toLocaleString(),
        };

        api.updateUser(updatedUser.id, updatedUser).then(() => {
          onLogin(updatedUser);
        }).catch(err => {
          console.error("Failed to update last login", err);
          onLogin(updatedUser); // Proceed with login anyway
        });
      }).catch(err => {
        console.error("Login failed", err);
        setError('Connection to server failed. Please ensure the backend is running.');
        setIsLoading(false);
      });
    });
  };


  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4 selection:bg-zinc-800 selection:text-zinc-100">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm"
      >
        <div className="bg-zinc-900/80 backdrop-blur-md border border-zinc-800/80 rounded-2xl p-8 shadow-2xl shadow-black/40">
          <div className="mb-6">
            <div id="login-brand-logo" className="w-9 h-9 rounded-xl bg-zinc-100 text-zinc-950 flex items-center justify-center text-sm font-semibold mb-6">
              A
            </div>
            <h1 id="login-heading" className="text-xl font-medium text-zinc-100 tracking-tight">
              Sign in
            </h1>
            <p id="login-subheading" className="text-sm text-zinc-400 mt-1">
              Enter your staff credentials to access the workspace
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <motion.div
                id="login-error"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="text-xs text-rose-400 bg-rose-950/40 border border-rose-800/50 rounded-lg p-2.5 font-medium"
              >
                {error}
              </motion.div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="username-input" className="block text-xs font-medium text-zinc-400">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="username-input"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  autoComplete="username"
                  className="w-full pl-9 pr-3 py-2.5 bg-zinc-950/60 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password-input" className="block text-xs font-medium text-zinc-400">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full pl-9 pr-10 py-2.5 bg-zinc-950/60 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all"
                />
                <button
                  type="button"
                  id="toggle-password-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-500 hover:text-zinc-300 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              id="login-submit-btn"
              disabled={isLoading}
              className="w-full mt-2 py-2.5 px-4 bg-zinc-100 hover:bg-white text-zinc-950 text-sm font-medium rounded-xl transition-all duration-200 flex items-center justify-center gap-2 group disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-zinc-950/20 border-t-zinc-950 rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>



        </div>

      </motion.div>
    </div>
  );
};
