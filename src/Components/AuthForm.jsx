import React, { useState } from 'react';
import { auth } from '../api';

export default function AuthForm({ onAuth }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = isLogin ? await auth.login(username, password) : await auth.signup(username, password);
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      onAuth(res.user);
    } catch (err) {
      alert(err?.error || err?.message || 'Auth failed');
    } finally { setLoading(false); }
  }

  return (
    <div className="auth-box">
      <h2>{isLogin ? 'Login' : 'Sign up'}</h2>
      <form onSubmit={submit}>
        <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
        <input type="password" placeholder="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button type="submit" disabled={loading}>{loading ? 'Please wait...' : (isLogin ? 'Login' : 'Sign up')}</button>
      </form>
      <p>
        {isLogin ? "Don't have an account?" : "Already have an account?"}
        <button type="button" onClick={()=>setIsLogin(s=>!s)}>{isLogin ? 'Sign up' : 'Login'}</button>
      </p>
    </div>
  );
}
