'use client';

import { useEffect, useState } from 'react';

export default function PrivateGate({ children }: { children: React.ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/session', { credentials: 'same-origin' })
      .then(r => r.json())
      .then(data => setAuthenticated(data.authenticated === true))
      .catch(() => setError('No se pudo conectar con el servidor.'))
      .finally(() => setLoading(false));
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Contraseña incorrecta.');
        return;
      }

      setAuthenticated(true);
      setPassword('');
    } catch {
      setError('Error de conexión. Intentá nuevamente.');
    }
  }

  if (loading) return <main style={{background:'#080808',color:'#d8b66a',minHeight:'100vh',display:'grid',placeItems:'center'}}>CARGANDO...</main>;

  if (!authenticated) {
    return (
      <main style={{background:'#080808',color:'#d8b66a',minHeight:'100vh',display:'grid',placeItems:'center',padding:24}}>
        <form onSubmit={login} style={{width:'100%',maxWidth:380,textAlign:'center',background:'#111',border:'1px solid #8c713b',borderRadius:16,padding:32}}>
          <h1 style={{letterSpacing:4}}>BALÓN DE ORO</h1>
          <p style={{color:'#aaa'}}>ACCESO PRIVADO</p>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Tu contraseña"
            required
            style={{boxSizing:'border-box',width:'100%',padding:14,margin:'20px 0',background:'#080808',color:'white',border:'1px solid #8c713b',borderRadius:8}}
          />
          <button type="submit" style={{width:'100%',padding:14,background:'#d8b66a',color:'#080808',fontWeight:700,border:0,borderRadius:8,cursor:'pointer'}}>
            ENTRAR
          </button>
          {error && <p style={{color:'#ff7777'}}>{error}</p>}
        </form>
      </main>
    );
  }

  return <>{children}</>;
}
