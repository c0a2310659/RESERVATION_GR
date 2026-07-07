// src/components/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('🛠️ 【テスト用】ログインエラーを無視して進みます...');

    // Supabaseに一応送るけど、結果は無視！
    try {
      await supabase.auth.signInWithPassword({ email, password });
    } catch (err) {
      // エラーを握りつぶす
    }

    // 💡 1秒後に強制的に「新しい一般カレンダー画面」へワープ！
    setTimeout(() => {
      navigate('/customer-calendar');
    }, 1000);
  };

  const handleSignUp = () => {
    navigate('/signup');
  };

  return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      minHeight: '100vh', backgroundColor: '#f4f7f6', fontFamily: 'sans-serif'
    }}>
      <div style={{
        backgroundColor: '#ffffff', padding: '40px 30px', borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)', width: '100%', maxWidth: '360px', textAlign: 'center'
      }}>
        <h2 style={{ color: '#2c3e50', marginBottom: '12px', fontSize: '22px' }}>グリスロ予約システム (テスト用)</h2>
        <p style={{ color: '#e74c3c', fontSize: '12px', marginBottom: '24px', fontWeight: 'bold' }}>⚠️ 現在チートモード有効：何を入力しても進めます</p>
        
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <input
            type="email" placeholder="メールアドレス" value={email}
            onChange={(e) => setEmail(e.target.value)} required
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #dcdde1', fontSize: '14px', outline: 'none' }}
          />
          <input
            type="password" placeholder="パスワード" value={password}
            onChange={(e) => setPassword(e.target.value)} required
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #dcdde1', fontSize: '14px', outline: 'none' }}
          />
          
          <button type="submit" style={{
            backgroundColor: '#2ecc71', color: 'white', border: 'none', padding: '12px',
            borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px'
          }}>
            ログイン
          </button>

          <button type="button" onClick={handleSignUp} style={{
            backgroundColor: 'transparent', color: '#3498db', border: '1px solid #3498db',
            padding: '10px', borderRadius: '6px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', marginTop: '5px'
          }}>
            新規アカウント登録
          </button>
        </form>

        {message && <p style={{ fontWeight: 'bold', color: '#3498db', marginTop: '15px', fontSize: '14px' }}>{message}</p>}

        <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '25px 0' }} />

        <button type="button" onClick={() => navigate('/admin-login')} style={{
          backgroundColor: '#95a5a6', color: 'white', border: 'none', padding: '12px',
          borderRadius: '6px', fontSize: '14px', fontWeight: 'bold', width: '100%', cursor: 'pointer'
        }}>
          🛠️ 管理者ログインへ
        </button>

      </div>
    </div>
  );
}

export default Login;