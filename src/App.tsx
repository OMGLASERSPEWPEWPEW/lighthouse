export default function App() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100dvh',
      backgroundColor: '#0a0a0f',
      color: '#e0ddd4',
      fontFamily: "'JetBrains Mono', monospace",
    }}>
      <header style={{
        padding: '12px 20px',
        borderBottom: '1px solid #1e1e2e',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 18 }}>🔦</span>
          <span style={{ fontSize: 14, fontWeight: 600 }}>Lighthouse</span>
          <span style={{ fontSize: 9, color: '#666', marginLeft: 4 }}>v{__APP_VERSION__}</span>
        </div>
        <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#ef4444' }} title="Disconnected" />
      </header>
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#444' }}>
        <p>Graph canvas will render here</p>
      </main>
    </div>
  )
}
