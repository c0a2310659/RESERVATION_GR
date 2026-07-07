// src/components/AdminLogin.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // 👈 綺麗に直したよ！

function AdminLogin() {
  const navigate = useNavigate(); // 👈 ここも標準的な書き方に統一！
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleAdminLogin = (e) => {
    e.preventDefault();
    // ボタンを押したら管理者カレンダーへ直行！
    navigate('/admin-calendar');
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#f4f7f6', fontFamily: 'sans-serif' }}>
      <div style={{ backgroundColor: '#ffffff', padding: '40px 30px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', width: '100%', maxWidth: '360px', textAlign: 'center' }}>
        <h2 style={{ color: '#2c3e50', marginBottom: '12px', fontSize: '22px' }}>管理者ログイン</h2>
        <p style={{ color: '#e74c3c', fontSize: '12px', marginBottom: '24px', fontWeight: 'bold' }}>⚠️ テスト用：何を入力しても進めます</p>
        
        <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <input type="email" placeholder="管理者メールアドレス" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ padding: '12px', borderRadius: '6px', border: '1px solid #dcdde1' }} />
          <input type="password" placeholder="管理者パスワード" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ padding: '12px', borderRadius: '6px', border: '1px solid #dcdde1' }} />
          
          <button type="submit" style={{ backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>
            管理者としてログイン
          </button>
        </form>

        <button onClick={() => navigate('/')} style={{ backgroundColor: 'transparent', color: '#7f8c8d', border: 'none', marginTop: '20px', cursor: 'pointer', fontSize: '14px', textDecoration: 'underline' }}>
          一般ログイン画面へ戻る
        </button>
      </div>
    </div>
  );
}

export default AdminLogin;