'use client';

import { useEffect, useMemo, useState } from 'react';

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

type Verdict = { winner: 'A' | 'B'; reason: string };
type Mode = 'idle' | 'demo' | 'real';

type RecordItem = {
  id: string;
  date: string;
  a: string;
  b: string;
  scoreA: number;
  scoreB: number;
  mode: 'DEMO' | 'REAL';
};

function tiktokEmbed(url: string) {
  const match = url.match(/\/video\/(\d+)/);
  return match ? `https://www.tiktok.com/embed/v2/${match[1]}` : '';
}

export default function BalonOroPage() {
  const [nameA, setNameA] = useState('');
  const [nameB, setNameB] = useState('');
  const [urlA, setUrlA] = useState('');
  const [urlB, setUrlB] = useState('');
  const [mode, setMode] = useState<Mode>('idle');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verdicts, setVerdicts] = useState<Verdict[]>([]);
  const [revealed, setRevealed] = useState(0);
  const [history, setHistory] = useState<RecordItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    try {
      setHistory(JSON.parse(localStorage.getItem('balon-oro-history') || '[]'));
    } catch {
      setHistory([]);
    }
  }, []);

  const scoreA = verdicts.slice(0, revealed).filter(v => v.winner === 'A').length;
  const scoreB = revealed - scoreA;
  const final = revealed === 8 && verdicts.length === 8;

  const embedA = useMemo(() => tiktokEmbed(urlA), [urlA]);
  const embedB = useMemo(() => tiktokEmbed(urlB), [urlB]);

  function saveHistory(resultMode: 'DEMO' | 'REAL', aScore: number, bScore: number) {
    const item: RecordItem = {
      id: String(Date.now()),
      date: new Date().toLocaleString('es-AR'),
      a: nameA,
      b: nameB,
      scoreA: aScore,
      scoreB: bScore,
      mode: resultMode,
    };

    setHistory(previous => {
      const next = [item, ...previous].slice(0, 50);
      localStorage.setItem('balon-oro-history', JSON.stringify(next));
      return next;
    });
  }

  function beginDemo() {
    if (!nameA.trim() || !nameB.trim()) {
      alert('Ingresá el nombre de los dos participantes.');
      return;
    }

    const demo: Verdict[] = [
      { winner: 'A', reason: 'SIMULACIÓN: el montaje acompaña con precisión los golpes y cambios de ritmo.' },
      { winner: 'B', reason: 'SIMULACIÓN: el rival presenta una continuidad más limpia entre planos.' },
      { winner: 'A', reason: 'SIMULACIÓN: las técnicas elegidas aportan variedad sin saturar.' },
      { winner: 'B', reason: 'SIMULACIÓN: la propuesta resulta más inesperada y personal.' },
      { winner: 'A', reason: 'SIMULACIÓN: la paleta mantiene una identidad visual más coherente.' },
      { winner: 'A', reason: 'SIMULACIÓN: la imagen se percibe más definida y consistente.' },
      { winner: 'B', reason: 'SIMULACIÓN: el resultado genera una impresión más memorable.' },
      { winner: 'A', reason: 'SIMULACIÓN: la ejecución plantea mayor complejidad técnica.' },
    ];

    setError('');
    setVerdicts(demo);
    setRevealed(0);
    setMode('demo');
  }

  async function beginReal() {
    if (!nameA.trim() || !nameB.trim() || !urlA.trim() || !urlB.trim()) {
      alert('Completá participantes y los dos enlaces de TikTok.');
      return;
    }

    setError('');
    setLoading(true);
    setMode('idle');
    setVerdicts([]);
    setRevealed(0);

    try {
      const response = await fetch('/api/judge', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name_a: nameA,
          name_b: nameB,
          url_a: urlA,
          url_b: urlB,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.success !== true) {
        throw new Error(data.error || 'No se pudo analizar los videos.');
      }

      if (!Array.isArray(data.categories) || data.categories.length !== 8) {
        throw new Error('El análisis no devolvió las 8 categorías.');
      }

      const results: Verdict[] = data.categories.map((item: any) => {
        if (!['A', 'B'].includes(item.winner) || !item.reason) {
          throw new Error('El resultado recibido está incompleto.');
        }
        return { winner: item.winner, reason: item.reason };
      });

      setVerdicts(results);
      setMode('real');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al analizar los videos.');
    } finally {
      setLoading(false);
    }
  }

  function revealNext() {
    if (!['demo', 'real'].includes(mode) || revealed >= 8) return;

    const next = revealed + 1;
    const nextVerdicts = verdicts.slice(0, next);
    const aScore = nextVerdicts.filter(v => v.winner === 'A').length;
    const bScore = next - aScore;

    setRevealed(next);

    if (next === 8) {
      saveHistory(mode === 'demo' ? 'DEMO' : 'REAL', aScore, bScore);
    }
  }

  function reset() {
    setMode('idle');
    setVerdicts([]);
    setRevealed(0);
    setError('');
  }

  return (
    <main className="bo-shell">
      <div className="bo-glow" />

      <header className="bo-header">
        <div className="bo-mark">BO</div>
        <div>
          <div className="bo-eyebrow">PREMIOS · EDICIÓN ESPECIAL</div>
          <div className="bo-brand">BALÓN DE ORO <span>DE EDITORES</span></div>
        </div>
        <button className="bo-history-btn" onClick={() => setShowHistory(v => !v)}>
          HISTORIAL ({history.length})
        </button>
      </header>

      <section className="bo-hero">
        <div className="bo-kicker"><span /> JURADO DIGITAL <span /></div>
        <h1>EL ARTE DE EDITAR.<br /><em>UNA SOLA CORONA.</em></h1>
        <p>Dos creadores. Ocho categorías. Un ganador.</p>
      </section>

      {showHistory && (
        <section className="bo-panel">
          <div className="bo-section-title">REGISTRO DE ENFRENTAMIENTOS</div>
          {history.length === 0 ? (
            <p className="bo-muted">Todavía no hay resultados guardados.</p>
          ) : history.map(item => (
            <div className="bo-history-row" key={item.id}>
              <div>
                <b>{item.a}</b> <span>vs.</span> <b>{item.b}</b>
                <small>{item.date} · {item.mode === 'DEMO' ? 'DEMOSTRACIÓN' : 'EVALUACIÓN REAL'}</small>
              </div>
              <strong>{item.scoreA} — {item.scoreB}</strong>
            </div>
          ))}
        </section>
      )}

      <section className="bo-panel">
        <div className="bo-section-title">01 / NUEVO ENFRENTAMIENTO</div>

        <div className="bo-grid">
          <label>PARTICIPANTE A
            <input value={nameA} onChange={e => setNameA(e.target.value)} placeholder="Nombre del editor" />
          </label>
          <label>PARTICIPANTE B
            <input value={nameB} onChange={e => setNameB(e.target.value)} placeholder="Nombre del editor" />
          </label>
          <label>LINK DE TIKTOK A
            <input value={urlA} onChange={e => setUrlA(e.target.value)} placeholder="https://www.tiktok.com/@.../video/..." />
          </label>
          <label>LINK DE TIKTOK B
            <input value={urlB} onChange={e => setUrlB(e.target.value)} placeholder="https://www.tiktok.com/@.../video/..." />
          </label>
        </div>

        <div className="bo-actions">
          <button className="bo-primary" onClick={beginReal} disabled={loading}>
            {loading ? 'ANALIZANDO VIDEOS...' : 'INICIAR EVALUACIÓN REAL'}
          </button>
          <button className="bo-secondary" onClick={beginDemo} disabled={loading}>
            PROBAR DEMOSTRACIÓN
          </button>
        </div>

        {loading && <p className="bo-muted">Descargando y analizando ambos videos. Puede tardar unos minutos.</p>}
        {error && <div className="bo-warning"><b>NO SE PUDO COMPLETAR LA EVALUACIÓN</b><p>{error}</p></div>}
      </section>

      {(embedA || embedB) && (
        <section className="bo-panel">
          <div className="bo-section-title">VISTA PREVIA DE LOS EDITS</div>
          <div className="bo-videos">
            {embedA && <div><b>{nameA || 'Participante A'}</b><iframe src={embedA} title="TikTok A" allow="encrypted-media; fullscreen" /></div>}
            {embedB && <div><b>{nameB || 'Participante B'}</b><iframe src={embedB} title="TikTok B" allow="encrypted-media; fullscreen" /></div>}
          </div>
        </section>
      )}

      {(mode === 'demo' || mode === 'real') && (
        <section className="bo-panel bo-results">
          <div className="bo-section-title">
            02 / REVELACIÓN DE RESULTADOS
            {mode === 'demo' && <span className="bo-demo-tag">MODO DEMOSTRACIÓN · FICTICIO</span>}
            {mode === 'real' && <span className="bo-demo-tag">ANÁLISIS REAL · IA</span>}
          </div>

          <div className="bo-scoreboard">
            <div><small>PARTICIPANTE A</small><b>{nameA}</b><strong>{scoreA}</strong></div>
            <div className="bo-vs">VS</div>
            <div><small>PARTICIPANTE B</small><b>{nameB}</b><strong>{scoreB}</strong></div>
          </div>

          <div className="bo-progress"><span style={{ width: `${revealed / 8 * 100}%` }} /></div>

          <div className="bo-category-list">
            {CATEGORIES.map((cat, i) => (
              <div className={`bo-category ${i < revealed ? 'done' : ''}`} key={cat}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <b>{cat}</b>
                <strong>{i < revealed ? (verdicts[i].winner === 'A' ? nameA : nameB) : 'PENDIENTE'}</strong>
                {i < revealed && <p>{verdicts[i].reason}</p>}
              </div>
            ))}
          </div>

          {revealed < 8 ? (
            <button className="bo-primary bo-reveal" onClick={revealNext}>
              {revealed === 0 ? 'REVELAR PRIMERA CATEGORÍA' : 'REVELAR SIGUIENTE CATEGORÍA'}
            </button>
          ) : (
            <div className="bo-winner">
              <div>{mode === 'demo' ? 'RESULTADO DE LA SIMULACIÓN' : 'RESULTADO DE LA EVALUACIÓN'}</div>
              <h2>{scoreA === scoreB ? 'EMPATE' : scoreA > scoreB ? nameA : nameB}</h2>
              <p>{scoreA === scoreB ? '4–4 · La decisión final queda en manos del organizador.' : `GANA ${scoreA > scoreB ? nameA : nameB} · ${scoreA} A ${scoreB}`}</p>
              {mode === 'demo' && <small>Este resultado es ficticio y no evalúa los videos.</small>}
            </div>
          )}

          <button className="bo-reset" onClick={reset}>NUEVO ENFRENTAMIENTO</button>
        </section>
      )}

      <footer className="bo-footer">BALÓN DE ORO DE EDITORES <span>·</span> ORGANIZACIÓN PRIVADA</footer>
    </main>
  );
}
