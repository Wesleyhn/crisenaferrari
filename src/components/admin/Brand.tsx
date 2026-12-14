// Marca do site dentro do painel. Logo: tela de login. Icon: canto do painel (breadcrumb).
const stripe = (
  <span style={{ display: 'flex', height: 4, width: '100%' }} aria-hidden>
    <span style={{ flex: 1, background: '#16884b' }} />
    <span style={{ flex: 1, background: '#f5f5ee' }} />
    <span style={{ flex: 1, background: '#d91720' }} />
  </span>
)

export function Logo() {
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', gap: 6, alignItems: 'stretch' }}>
      <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: '0.02em', textTransform: 'uppercase', lineHeight: 1, color: 'var(--theme-text)' }}>
        Crise na Ferrari
      </span>
      {stripe}
      <span style={{ fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--theme-elevation-600)' }}>
        Painel dos Burrinhos de Maranello
      </span>
    </span>
  )
}

export function Icon() {
  return (
    <span
      style={{
        display: 'inline-grid',
        placeItems: 'center',
        // O painel reserva 18px para o ícone: maior que isso é cortado.
        width: 18,
        height: 18,
        borderRadius: 4,
        background: '#d91720',
        color: '#f5f5ee',
        fontSize: 8,
        fontWeight: 800,
        letterSpacing: 0,
      }}
      aria-label="Crise na Ferrari"
    >
      CF
    </span>
  )
}
