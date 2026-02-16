import { Outlet, NavLink } from 'react-router-dom';

const nav = [
  { to: '/dashboard', label: 'Início' },
  { to: '/clientes', label: 'Clientes' },
  { to: '/produtos', label: 'Produtos' },
  { to: '/emitir', label: 'Emitir NF-e' },
  { to: '/notas', label: 'Consultar NF-e' },
  { to: '/configuracoes', label: 'Configurações' },
];

export default function Layout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside
        style={{
          width: 220,
          background: '#1e293b',
          color: '#f1f5f9',
          padding: '1rem 0',
        }}
      >
        <div style={{ padding: '0 1rem 1rem', fontWeight: 600, fontSize: '1.1rem' }}>
          NF-e Bellas
        </div>
        <nav>
          {nav.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                display: 'block',
                padding: '0.6rem 1rem',
                color: isActive ? '#fff' : '#94a3b8',
                background: isActive ? 'rgba(37, 99, 235, 0.3)' : 'transparent',
                textDecoration: 'none',
                borderLeft: isActive ? '3px solid #2563eb' : '3px solid transparent',
              })}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main style={{ flex: 1, padding: '1.5rem', overflow: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
}
