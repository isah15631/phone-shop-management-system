import React, { useState } from 'react';
import { LoginForm } from './components/LoginForm';
import { Dashboard } from './components/Dashboard';
import { UserAccount, UserSession } from './types';

export default function App() {
  const [session, setSession] = useState<UserSession>(() => {
    const saved = localStorage.getItem('app_session_user_account');
    if (saved) {
      try {
        const userObj: UserAccount = JSON.parse(saved);
        return { user: userObj, isLoggedIn: true };
      } catch (e) {
        // Fallback
      }
    }
    return { user: null, isLoggedIn: false };
  });

  const handleLogin = (user: UserAccount) => {
    localStorage.setItem('app_session_user_account', JSON.stringify(user));
    setSession({ user, isLoggedIn: true });
  };

  const handleUserUpdated = (updatedUser: UserAccount) => {
    if (session.user && session.user.id === updatedUser.id) {
      localStorage.setItem('app_session_user_account', JSON.stringify(updatedUser));
      setSession({ user: updatedUser, isLoggedIn: true });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('app_session_user_account');
    setSession({ user: null, isLoggedIn: false });
  };

  return (
    <div className="w-full min-h-screen bg-zinc-950 text-zinc-100 antialiased">
      {!session.isLoggedIn || !session.user ? (
        <LoginForm onLogin={handleLogin} />
      ) : (
        <Dashboard 
          currentUser={session.user} 
          onLogout={handleLogout} 
          onUserUpdated={handleUserUpdated}
        />
      )}
    </div>
  );
}

