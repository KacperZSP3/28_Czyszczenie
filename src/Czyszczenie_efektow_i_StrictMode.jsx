import { useState, useEffect } from "react";

export default function CzyszczenieEfektow() {
  const [tab, setTab] = useState("timer");

  const s = {
    container: { backgroundColor: '#f0f2f5', minHeight: '100vh', padding: '30px', fontFamily: 'system-ui, sans-serif' },
    header: { maxWidth: '900px', margin: '0 auto 30px', textAlign: 'center' },
    title: { fontSize: '28px', fontWeight: 'bold', color: '#1a1a1a', margin: '0 0 8px' },
    subtitle: { fontSize: '15px', color: '#666', margin: 0 },
    tabWrap: { maxWidth: '900px', margin: '0 auto' },
    tabButtons: { display: 'flex', gap: '8px', marginBottom: '0', borderBottom: '2px solid #ddd', paddingBottom: '0' },
    tabButton: (active) => ({ padding: '10px 18px', border: 'none', background: active ? '#0d6efd' : '#fff', color: active ? '#fff' : '#333', cursor: 'pointer', fontSize: '14px', fontWeight: active ? 'bold' : 'normal', borderRadius: '4px 4px 0 0' }),
    content: { background: 'white', padding: '28px', borderRadius: '0 8px 8px 8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
    codeBlock: { background: '#f5f5f5', padding: '12px', borderRadius: '4px', borderLeft: '3px solid #0d6efd', overflowX: 'auto', fontSize: '13px', fontFamily: 'monospace', margin: '16px 0' },
  };

  return (
    <div style={s.container}>
      <div style={s.header}>
        <h1 style={s.title}>Lekcja 37: Czyszczenie efektów i StrictMode</h1>
        <p style={s.subtitle}>Cleanup functions, AbortController i React StrictMode</p>
      </div>

      <div style={s.tabWrap}>
        <div style={s.tabButtons}>
          <button style={s.tabButton(tab === 'timer')} onClick={() => setTab('timer')}>Timer z cleanup</button>
          <button style={s.tabButton(tab === 'abort')} onClick={() => setTab('abort')}>AbortController (Live)</button>
          <button style={s.tabButton(tab === 'strict')} onClick={() => setTab('strict')}>StrictMode wyjaśnienie</button>
        </div>

        <div style={s.content}>
          {tab === 'timer' && <TimerSection />}
          {tab === 'abort' && <AbortControllerSection />}
          {tab === 'strict' && <StrictModeSection />}
        </div>
      </div>
    </div>
  );
}

function TimerSection() {
  const [isRunning, setIsRunning] = useState(false);

  return (
    <div>
      <h2>Timer z cleanup</h2>
      <p>Kliknij przycisk aby startować timer. Każda sekunda dodaje +1 do licznika. Cleanup zatrzymuje timer przy odmontowaniu.</p>
      <button
        onClick={() => setIsRunning(!isRunning)}
        style={{
          padding: '10px 20px',
          fontSize: '14px',
          background: isRunning ? '#dc3545' : '#28a745',
          color: '#fff',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      >
        {isRunning ? 'Zatrzymaj' : 'Startuj'} timer
      </button>

      {isRunning && <TimerCounter />}

      <div style={{ marginTop: '20px', background: '#f5f5f5', padding: '12px', borderRadius: '4px', borderLeft: '3px solid #0d6efd' }}>
        <strong>Kod cleanup:</strong>
        <pre style={{ margin: '10px 0 0', fontSize: '12px', overflow: 'auto' }}>
{`useEffect(() => {
  const intervalId = setInterval(() => {
    setCounter(c => c + 1);
  }, 1000);

  return () => {
    clearInterval(intervalId); // <-- cleanup
  };
}, []);`}
        </pre>
      </div>
    </div>
  );
}

function TimerCounter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCount(c => c + 1);
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  return (
    <div style={{ marginTop: '20px', padding: '16px', background: '#e7f3ff', borderRadius: '4px' }}>
      <p style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 8px' }}>Licznik: {count}</p>
      <p style={{ margin: 0, fontSize: '13px', color: '#666' }}>Timer aktywny ✓</p>
    </div>
  );
}

function AbortControllerSection() {
  const [query, setQuery] = useState('');
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!query.trim()) {
      setPosts([]);
      setStatus('');
      return;
    }

    setStatus('Pobieranie...');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      fetch(`https://jsonplaceholder.typicode.com/posts?_limit=100`, {
        signal: controller.signal
      })
        .then(res => res.json())
        .then(data => {
          const filtered = data.filter(p =>
            p.title.toLowerCase().includes(query.toLowerCase())
          );
          setPosts(filtered);
          setStatus(`Wyniki: ${filtered.length}`);
        })
        .catch(err => {
          if (err.name === 'AbortError') {
            setStatus('Anulowano');
          } else {
            setStatus('Błąd: ' + err.message);
          }
        });
    }, 600);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  return (
    <div>
      <h2>AbortController (Live)</h2>
      <p>Wpisz tekst aby wyszukać posty. Każda zmiana anuluje poprzedni request za pomocą AbortController.</p>

      <input
        type="text"
        placeholder="Szukaj postów..."
        value={query}
        onChange={e => setQuery(e.target.value)}
        style={{
          width: '100%',
          padding: '10px',
          fontSize: '14px',
          border: '1px solid #ddd',
          borderRadius: '4px',
          boxSizing: 'border-box',
        }}
      />

      {status && (
        <div style={{ marginTop: '16px', padding: '12px', background: '#fff3cd', borderRadius: '4px', borderLeft: '3px solid #ffc107' }}>
          <strong>Status:</strong> {status}
        </div>
      )}

      <div style={{ marginTop: '20px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 'bold', margin: '0 0 12px' }}>Wyniki ({posts.length}):</h3>
        {posts.length === 0 && query ? (
          <p style={{ color: '#666' }}>Brak wyników</p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: '20px' }}>
            {posts.slice(0, 8).map(post => (
              <li key={post.id} style={{ marginBottom: '8px', fontSize: '13px' }}>
                <strong>{post.title.substring(0, 40)}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div style={{ marginTop: '20px', background: '#f5f5f5', padding: '12px', borderRadius: '4px', borderLeft: '3px solid #0d6efd' }}>
        <strong>Kod z AbortController:</strong>
        <pre style={{ margin: '10px 0 0', fontSize: '12px', overflow: 'auto' }}>
{`const controller = new AbortController();

fetch(url, { signal: controller.signal })
  .catch(err => {
    if (err.name === 'AbortError') {
      console.log('Request anulowany');
    }
  });

return () => {
  controller.abort();
};`}
        </pre>
      </div>
    </div>
  );
}

function StrictModeSection() {
  const [mounted, setMounted] = useState(true);
  const [renderCount, setRenderCount] = useState(0);

  const handleToggle = () => {
    setMounted(!mounted);
  };

  return (
    <div>
      <h2>StrictMode wyjaśnienie</h2>
      <p>Kliknij przycisk aby odmontować/zamontować komponent. W StrictMode zobaczysz efekt uruchamiający się dwukrotnie.</p>

      <button
        onClick={handleToggle}
        style={{
          padding: '10px 20px',
          fontSize: '14px',
          background: '#0d6efd',
          color: '#fff',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      >
        {mounted ? 'Odmontuj' : 'Zamontuj'} komponent
      </button>

      {mounted && <StrictModeDemo onRenderCountChange={setRenderCount} />}

      <div style={{ marginTop: '20px', padding: '16px', background: '#e7f3ff', borderRadius: '4px' }}>
        <p style={{ margin: '0 0 8px', fontSize: '14px' }}>
          <strong>Ilość uruchomień efektu (w dev mode):</strong> {renderCount}
        </p>
        <p style={{ margin: 0, fontSize: '13px', color: '#666' }}>
          Jeśli widzisz 2: mount → cleanup → mount. To normalne w StrictMode!
        </p>
      </div>

      <div style={{ marginTop: '20px', background: '#f9f9f9', padding: '16px', borderRadius: '4px', borderLeft: '3px solid #28a745' }}>
        <h3 style={{ margin: '0 0 12px', fontSize: '14px' }}>Dlaczego React robi to dwukrotnie?</h3>
        <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', lineHeight: '1.6' }}>
          <li><strong>Sprawdzenie cleanup:</strong> Upewniłem się, że cleanup naprawdę czyści zasoby</li>
          <li><strong>Wyłapywanie błędów:</strong> Jeśli zapomniałeś wyczyścić timer, zobaczysz dwa ticki</li>
          <li><strong>Tylko w development:</strong> W produkcji efekt wykonuje się normalnie raz</li>
        </ul>
      </div>

      <div style={{ marginTop: '20px', background: '#f5f5f5', padding: '12px', borderRadius: '4px', borderLeft: '3px solid #0d6efd' }}>
        <strong>Kod efektu w komponencie:</strong>
        <pre style={{ margin: '10px 0 0', fontSize: '12px', overflow: 'auto' }}>
{`useEffect(() => {
  console.log('Efekt uruchomiony');

  return () => {
    console.log('Cleanup wykonany');
  };
}, []);`}
        </pre>
      </div>
    </div>
  );
}

function StrictModeDemo({ onRenderCountChange }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(c => c + 1);
    onRenderCountChange(c => c + 1);

    return () => {
      console.log("Cleanup wykonany");
    };
  }, [onRenderCountChange]);

  return (
    <div style={{ marginTop: '16px', padding: '16px', background: '#f0f0f0', borderRadius: '4px' }}>
      <p style={{ margin: '0 0 8px' }}>
        Komponent jest zamontowany. Efekt uruchamiał się już.
      </p>
      <p style={{ margin: 0, fontSize: '13px', color: '#666' }}>
        Sprawdź konsolę aby zobaczyć "Efekt uruchomiony" i "Cleanup wykonany"
      </p>
    </div>
  );
}
