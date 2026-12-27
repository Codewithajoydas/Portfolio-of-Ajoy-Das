* { box-sizing: border-box; margin: 0; padding: 0; }
body { min-height: 100vh; display: grid; place-items: center; background: #f8fafc; color: #0f172a; font-family: system-ui, sans-serif; padding: 16px; }
.arena { width: 100%; max-width: 400px; background: #fff; border: 1px solid #cbd5e1; padding: 28px; text-align: center; }
h1 { font-size: 1.25rem; margin-bottom: 8px; }
#score { font-size: .9rem; color: #475569; margin-bottom: 20px; font-weight: 600; }
.picks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 18px; }
button { padding: 12px 6px; border: 1px solid #0f172a; background: #0f172a; color: #fff; font-weight: 600; cursor: pointer; }
button:hover { background: #1e40af; border-color: #1e40af; }
#result { font-size: .95rem; font-weight: 600; min-height: 1.4em; }
