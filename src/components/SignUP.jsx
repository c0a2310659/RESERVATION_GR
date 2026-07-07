// src/components/SignUp.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

function SignUp() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();
    setMessage('');

    // パスワードの一致チェック
    if (password !== confirmPassword) {
      setMessage('❌ パスワードが一致していません。もう一度入力してね。');
      return;
    }

    setMessage('🛠️ 【テスト用】強制ログインを実行中...');

    // Supabaseに一応送るけど、エラーが出ても一切気にしない！
    try {
      await supabase.auth.signUp({ email, password });
    } catch (err) {
      // エラーをここで握りつぶす
    }

    // 1秒後に強制的に予約画面へワープ！
    setTimeout(() => {
      navigate('/reservation');
    }, 1000);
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
        <h2 style={{ color: '#2c3e50', marginBottom: '12px', fontSize: '22px' }}>新規アカウント登録 (テスト用)</h2>
        <p style={{ color: '#e74c3c', fontSize: '12px', marginBottom: '24px', fontWeight: 'bold' }}>⚠️ 現在チートモード有効：何を入力しても進めます</p>
        
        <form onSubmit={handleSignUp} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <input
            type="email" placeholder="メールアドレス" value={email}
            onChange={(e) => setEmail(e.target.value)} required
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #dcdde1', fontSize: '14px' }}
          />
          <input
            type="password" placeholder="パスワード（6文字以上）" value={password}
            onChange={(e) => setPassword(e.target.value)} required
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #dcdde1', fontSize: '14px' }}
          />
          <input
            type="password" placeholder="パスワード（確認用）" value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)} required
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #dcdde1', fontSize: '14px' }}
          />
          
          <button type="submit" style={{
            backgroundColor: '#3498db', color: 'white', border: 'none', padding: '12px',
            borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px'
          }}>
            アカウントを作成する
          </button>
        </form>

        {message && <p style={{ fontWeight: 'bold', color: '#2c3e50', marginTop: '15px', fontSize: '14px' }}>{message}</p>}

        <button onClick={() => navigate('/')} style={{
          backgroundColor: 'transparent', color: '#7f8c8d', border: 'none',
          marginTop: '20px', cursor: 'pointer', fontSize: '14px', textDecoration: 'underline'
        }}>
          ログイン画面へ戻る
        </button>
      </div>
    </div>
  );
}

export default SignUp;