
'use client';

import { useState, useEffect } from 'react';

const CATEGORIES = [
  'Sincronización musical',
  'Transiciones y fluidez',
  'Efectos y técnicas',
  'Creatividad y originalidad',
  'Colorimetría y estética',
  'Calidad visual',
  'Impacto visual',
  'Dificultad técnica',
];

type CategoryResult = {
  category: string;
  winner: 'A' | 'B';
  reason: string;
};

type JudgeResult = {
  success: boolean;
  categories: CategoryResult[];
  score_a: number;
  score_b: number;
  overall_reason?: string;
  error?: string;
};

const gold = '#d8b66a';

export default function BalonOroPage() {
  const [nameA, setNameA] = useState('');
  const [nameB, setNameB] = useState('');
  const [urlA, setUrlA] = useState('');
  const [urlB, setUrlB] = useState('');
  const [result, setResult] = useState<JudgeResult | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'demo' | 'real'>('demo');
  const [history, setHistory] = useState<string[]>([]);

useEffect(() => {
  try {
    const saved = localStorage.getItem('balon-oro-history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  } catch {
    setHistory([]);
  }
}, []);


  const scoreA = result
    ? result.categories.slice(0, revealed).filter(c => c.winner === 'A').length
    : 0;

  const scoreB = result
    ? result.categories.slice(0, revealed).filter(c => c.winner === 'B').length
    : 0;

  function startDemo() {
    if (!nameA.trim() || !nameB.trim()) {
      setError('Ingresá los nombres de los dos participantes.');
      return;
    }

    const winners: ('A' | 'B')[] = ['A', 'B', 'A', 'B', 'A', 'B', 'A', 'B'];

    const demoResult: JudgeResult = {
      success: true,
      categories: CATEGORIES.map((category, i) => ({
        category,
        winner: winners[i],
        reason: 'Resultado ficticio de demostración. Esta votación no representa una evaluación real de los videos.',
      })),
      score_a: 4,
      score_b: 4,
      overall_reason: 'Demostración ficticia: el organizador debe desempatar.',
    };

    setResult(demoResult);
    setRevealed(0);
    setMode('demo');
    setError('');
  }

  async function startReal() {

    if (!nameA.trim() || !nameB.trim() || !urlA.trim() || !urlB.trim()) {
      setError('Completá los nombres y los dos enlaces de TikTok.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    setRevealed(0);

    try {
      const response = await fetch('/api/judge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          name_a: nameA.trim(),
          name_b: nameB.trim(),
          url_a: urlA.trim(),
          url_b: urlB.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'No se pudo evaluar los videos.');
      }

      if (!Array.isArray(data.categories) || data.categories.length !== 8) {
        throw new Error('La evaluación no devolvió las ocho categorías.');
      }

      const normalized: JudgeResult = {
        ...data,
        categories: data.categories.map((item: any, i: number) => ({
          category: item.category || CATEGORIES[i],
          winner: item.winner,
          reason: item.reason || item.explanation || '',
        })),
      };

      if (normalized.categories.some(c => c.winner !== 'A' && c.winner !== 'B')) {
        throw new Error('La evaluación devolvió un resultado inválido.');
      }

      setResult(normalized);
      setMode('real');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error.');
    } finally {
      setLoading(false);
    }
  }

  function revealNext() {
    if (!result || revealed >= 8) return;
    setRevealed(value => value + 1);
  }

  function reset() {
    setResult(null);
    setRevealed(0);
    setError('');
  }

  
function saveHistory() {
  if (!result || revealed !== 8) return;

  const winner =
    scoreA > scoreB ? nameA :
    scoreB > scoreA ? nameB :
    'Desempate: decide el organizador';

  const entry = `${new Date().toLocaleString('es-AR')} | ${nameA} ${scoreA} - ${scoreB} ${nameB} | ${winner}`;

  try {
    const saved = localStorage.getItem('balon-oro-history');
    const previous: string[] = saved ? JSON.parse(saved) : [];
    const updated = [entry, ...previous];

    localStorage.setItem('balon-oro-history', JSON.stringify(updated));
    setHistory(updated);
    setError('¡Evaluación guardada correctamente en el historial!');
  } catch {
    setError('No se pudo guardar. Revisá el almacenamiento del navegador.');
  }
}

  return (
    <main style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at top, #292114 0%, #090909 48%, #050505 100%)',
      color: '#f5f0e5',
      padding: '35px 16px 70px',
      fontFamily: 'Arial, sans-serif',
    }}>
      <div style={{ maxWidth: 850, margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: 38 }}>
          <div style={{ color: gold, letterSpacing: 7, fontSize: 12 }}>
            PREMIOS OFICIALES
          </div>
          <h1 style={{
            color: gold,
            fontFamily: 'Georgia, serif',
            fontSize: 'clamp(36px, 8vw, 66px)',
            letterSpacing: 2,
            margin: '12px 0',
          }}>
            BALÓN DE ORO
          </h1>
          <div style={{ letterSpacing: 5, fontSize: 13 }}>
            DE EDITORES
          </div>
          <div style={{
            width: 100,
            height: 1,
            background: gold,
            margin: '24px auto',
          }} />
          <p style={{ color: '#aaa', fontSize: 13 }}>
            JURADO DIGITAL · EVALUACIÓN DE EDICIONES
          </p>
        </header>

{history.length > 0 && (
  <section style={panel}>
    <h2 style={sectionTitle}>HISTORIAL DE EVALUACIONES</h2>
    {history.map((item, index) => (
      <p
        key={index}
        style={{
          color: '#e5d5ad',
          borderBottom: '1px solid #55452b',
          padding: '12px 0',
          fontSize: 13,
        }}
      >
        {item}
      </p>
    ))}
  </section>
)}

        {!result && (
          <section style={panel}>
            <h2 style={sectionTitle}>NUEVA EVALUACIÓN</h2>

            <label style={label}>PARTICIPANTE A</label>
            <input
              style={field}
              placeholder="Nombre del participante"
              value={nameA}
              onChange={e => setNameA(e.target.value)}
            />

            <label style={label}>ENLACE DEL VIDEO A</label>
            <input
              style={field}
              placeholder="https://www.tiktok.com/@..."
              value={urlA}
              onChange={e => setUrlA(e.target.value)}
            />

            <div style={{ height: 20 }} />

            <label style={label}>PARTICIPANTE B</label>
            <input
              style={field}
              placeholder="Nombre del participante"
              value={nameB}
              onChange={e => setNameB(e.target.value)}
            />

            <label style={label}>ENLACE DEL VIDEO B</label>
            <input
              style={field}
              placeholder="https://www.tiktok.com/@..."
              value={urlB}
              onChange={e => setUrlB(e.target.value)}
            />

            {error && <p style={{ color: '#ff7777' }}>{error}</p>}

            <button
              onClick={startReal}
              disabled={loading}
              style={primaryButton}
            >
              {loading ? 'ANALIZANDO VIDEOS...' : '⚜ EVALUAR CON INTELIGENCIA ARTIFICIAL'}
            </button>

            <button onClick={startDemo} style={secondaryButton}>
              PROBAR MODO DEMOSTRACIÓN
            </button>

            <p style={{ color: '#888', fontSize: 11, lineHeight: 1.6, textAlign: 'center' }}>
              El modo demostración utiliza resultados ficticios.
              La evaluación real solo puede mostrar un resultado si el servidor
              consigue acceder y analizar ambos videos.
            </p>
          </section>
        )}

        {result && (
          <section style={panel}>
            <div style={{
              textAlign: 'center',
              color: mode === 'demo' ? '#ffcc66' : '#9ed6a5',
              fontSize: 12,
              letterSpacing: 2,
              marginBottom: 20,
            }}>
              {mode === 'demo'
                ? 'MODO DEMOSTRACIÓN · RESULTADOS FICTICIOS'
                : 'EVALUACIÓN REAL'}
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto 1fr',
              alignItems: 'center',
              textAlign: 'center',
              gap: 10,
              marginBottom: 30,
            }}>
              <div>
                <div style={participant}>{nameA}</div>
                <div style={bigScore}>{scoreA}</div>
              </div>
              <div style={{ color: gold, fontFamily: 'Georgia', fontSize: 20 }}>VS</div>
              <div>
                <div style={participant}>{nameB}</div>
                <div style={bigScore}>{scoreB}</div>
              </div>
            </div>

            <div style={{
              height: 5,
              background: '#292929',
              display: 'flex',
              borderRadius: 10,
              overflow: 'hidden',
              marginBottom: 30,
            }}>
              <div style={{ width: `${revealed ? scoreA / revealed * 100 : 0}%`, background: gold }} />
              <div style={{ flex: 1, background: '#777' }} />
            </div>

            <h2 style={sectionTitle}>VEREDICTO DEL JURADO</h2>

            {result.categories.slice(0, revealed).map((item, i) => (
              <div key={i} style={{
                border: '1px solid #393126',
                background: '#11100e',
                padding: 17,
                marginBottom: 12,
                borderRadius: 8,
                animation: 'none',
              }}>
                <div style={{ color: gold, fontSize: 11, letterSpacing: 1 }}>
                  CATEGORÍA {i + 1}
                </div>
                <h3 style={{ margin: '8px 0', fontSize: 17 }}>
                  {item.category || CATEGORIES[i]}
                </h3>
                <div style={{ fontSize: 14, marginBottom: 8 }}>
                  Lo gana: <strong style={{ color: gold }}>
                    {item.winner === 'A' ? nameA : nameB}
                  </strong>
                  <span style={{ color: '#aaa' }}>
                    {' '}· 1 a 0
                  </span>
                </div>
                <p style={{ color: '#aaa', fontSize: 13, lineHeight: 1.6, margin: 0 }}>
                  {item.reason}
                </p>
              </div>
            ))}

            {revealed < 8 ? (
              <button onClick={revealNext} style={primaryButton}>
                REVELAR SIGUIENTE CATEGORÍA
              </button>
            ) : (
              <div style={{
                textAlign: 'center',
                border: `1px solid ${gold}`,
                padding: 24,
                marginTop: 24,
                borderRadius: 8,
              }}>
                <div style={{ color: gold, letterSpacing: 3, fontSize: 12 }}>
                  RESULTADO FINAL
                </div>
                <h2 style={{
                  fontFamily: 'Georgia, serif',
                  color: gold,
                  fontSize: 30,
                }}>
                  {scoreA > scoreB
                    ? `AVANZA ${nameA}`
                    : scoreB > scoreA
                    ? `AVANZA ${nameB}`
                    : 'EMPATE · DECIDE EL ORGANIZADOR'}
                </h2>
                <p style={{ color: '#bbb' }}>
                  {scoreA} - {scoreB}
                </p>
                <p style={{ color: '#aaa', fontSize: 13 }}>
                  {result.overall_reason || ''}
                </p>
                <button onClick={saveHistory} style={secondaryButton}>
                  GUARDAR EN HISTORIAL
                </button>
              </div>
            )}

            <button onClick={reset} style={secondaryButton}>
              NUEVA EVALUACIÓN
            </button>
          </section>
        )}

        <footer style={{
          textAlign: 'center',
          color: '#777',
          fontSize: 11,
          marginTop: 35,
          letterSpacing: 2,
        }}>
          BALÓN DE ORO DE EDITORES
        </footer>
      </div>
    </main>
  );
}

const panel: React.CSSProperties = {
  background: 'rgba(15, 14, 12, 0.96)',
  border: '1px solid #59482a',
  borderRadius: 12,
  padding: 'clamp(18px, 4vw, 34px)',
  boxShadow: '0 15px 50px #0009',
};

const sectionTitle: React.CSSProperties = {
  color: '#d8b66a',
  fontSize: 14,
  letterSpacing: 3,
  textAlign: 'center',
  margin: '0 0 25px',
};

const label: React.CSSProperties = {
  display: 'block',
  color: '#d8b66a',
  fontSize: 11,
  letterSpacing: 1.5,
  margin: '17px 0 8px',
};

const field: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  background: '#080808',
  border: '1px solid #51432c',
  borderRadius: 6,
  padding: '14px',
  color: 'white',
  fontSize: 14,
  outline: 'none',
};

const primaryButton: React.CSSProperties = {
  width: '100%',
  background: 'linear-gradient(135deg, #f1d58e, #b18a3e)',
  color: '#17120a',
  border: 'none',
  borderRadius: 6,
  padding: 16,
  fontWeight: 800,
  letterSpacing: 1,
  cursor: 'pointer',
  marginTop: 22,
};

const secondaryButton: React.CSSProperties = {
  width: '100%',
  background: 'transparent',
  color: '#d8b66a',
  border: '1px solid #8b6c37',
  borderRadius: 6,
  padding: 14,
  fontWeight: 700,
  letterSpacing: 1,
  cursor: 'pointer',
  marginTop: 12,
};

const participant: React.CSSProperties = {
  color: '#ddd',
  fontSize: 15,
  overflowWrap: 'anywhere',
};

const bigScore: React.CSSProperties = {
  color: '#d8b66a',
  fontFamily: 'Georgia, serif',
  fontSize: 58,
  marginTop: 8,
};
