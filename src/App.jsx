// src/App.jsx
import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import Login from './components/Login';
import CustomerCalendar from './components/CustomerCalendar'; // 👈 ここはOK！
import SignUp from './components/SignUp';
import AdminLogin from './components/AdminLogin'; 
import AdminCalendar from './components/AdminCalendar'; 

// ─── ログイン状態を監視する見張り番コンポーネント ───
function AuthWatcher({ children }) {
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        // 💡 ログイン成功時のジャンプ先を新しいURLに変更したよ！
        navigate('/customer-calendar');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  return children;
}

function App() {
  return (
    <Router>
      <AuthWatcher>
        <Routes>
          {/* 一般ユーザー用の道 */}
          <Route path="/" element={<Login />} />
          {/* 💡 URLの通り道（path）も /customer-calendar に変更して統一！ */}
          <Route path="/customer-calendar" element={<CustomerCalendar />} />
          <Route path="/signup" element={<SignUp />} />

          {/* 管理者用の道 */}
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin-calendar" element={<AdminCalendar />} />
        </Routes>
      </AuthWatcher>
    </Router>
  );
}

export default App;