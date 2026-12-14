// HTML do e-mail de post novo, no mesmo visual do site e do e-mail do link mágico.
// E-mail não é página web: layout com tabelas e estilos dentro das tags, porque
// Gmail e Outlook ignoram boa parte do CSS moderno.

export type PostEmail = {
  title: string
  excerpt: string
  url: string
  coverUrl?: string | null
  author?: string | null
  unsubscribeUrl: string
}

// Escapa o texto do post: um título com "<" ou "&" não pode quebrar o HTML do e-mail.
const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const font = "Roboto,Arial,sans-serif"
// Sem baixar fonte de fora (filtros de spam e o Apple Mail desconfiam de recursos externos):
// quem tem Saira Condensed instalada vê ela; o resto vê Arial Narrow/Arial.
const display = "'Saira Condensed','Arial Narrow',Arial,sans-serif"

export function postEmailHtml(p: PostEmail) {
  const cover = p.coverUrl
    ? `<tr><td><a href="${esc(p.url)}"><img src="${esc(p.coverUrl)}" width="520" alt="" style="display:block; width:100%; max-width:520px; height:auto; border:0;"></a></td></tr>`
    : ''

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${esc(p.title)}</title>
  <style>
    :root { color-scheme: dark; }
    @media (max-width: 600px) { .card { padding: 28px 22px !important; } .title { font-size: 34px !important; } }
  </style>
</head>
<body style="margin:0; padding:0; background-color:#0b0b0c;">
  <!-- Prévia que o app de e-mail mostra na lista (ao lado do assunto). -->
  <div style="display:none; max-height:0; overflow:hidden; mso-hide:all;">${esc(p.excerpt)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b0b0c" style="background-color:#0b0b0c;">
    <tr><td align="center" style="padding:40px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">
        <tr><td style="padding:0 0 24px 0;">
          <a href="${esc(p.url.replace(/\/blog\/.*$/, ''))}" style="text-decoration:none;">
            <span style="font-family:${display}; font-size:28px; font-weight:700; letter-spacing:0.5px; color:#f5f5ee; text-transform:uppercase;">Crise na Ferrari</span><br>
            <span style="font-family:${font}; font-size:11px; letter-spacing:1px; color:#a7a7ac; text-transform:uppercase;">Burrinhos de Maranello</span>
          </a>
        </td></tr>
        <tr><td>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            <td height="4" bgcolor="#16884b" style="background-color:#16884b; font-size:0; line-height:0;">&nbsp;</td>
            <td height="4" bgcolor="#f5f5ee" style="background-color:#f5f5ee; font-size:0; line-height:0;">&nbsp;</td>
            <td height="4" bgcolor="#d91720" style="background-color:#d91720; font-size:0; line-height:0;">&nbsp;</td>
          </tr></table>
        </td></tr>
        ${cover}
        <tr><td class="card" bgcolor="#171719" style="background-color:#171719; border:1px solid #303034; border-top:0; padding:36px;">
          <p style="margin:0 0 8px 0; font-family:${font}; font-size:11px; letter-spacing:2px; color:#a7a7ac; text-transform:uppercase;">
            <span style="color:#ef1b24; font-size:14px;">&#9679;</span>&nbsp; Direto do box${p.author ? ` · ${esc(p.author)}` : ''}
          </p>
          <h1 class="title" style="margin:0 0 16px 0; font-family:${display}; font-size:40px; line-height:1.05; font-weight:700; color:#f5f5ee;">
            ${esc(p.title)}
          </h1>
          <p style="margin:0 0 28px 0; font-family:${font}; font-size:16px; line-height:24px; color:#a7a7ac;">${esc(p.excerpt)}</p>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
            <td align="center" bgcolor="#ef1b24" style="background-color:#ef1b24; border-radius:12px;">
              <a href="${esc(p.url)}" style="display:block; padding:16px 24px; font-family:${font}; font-size:16px; font-weight:700; color:#f5f5ee; text-decoration:none; border-radius:12px;">Ler no site</a>
            </td>
          </tr></table>
        </td></tr>
        <tr><td align="center" style="padding:24px 0 0 0; font-family:${font}; font-size:11px; line-height:18px; color:#a7a7ac;">
          <span style="letter-spacing:1px; text-transform:uppercase;">Sempre Ferrari. · Página não oficial · Feita por tifosi</span><br>
          Você recebe este e-mail porque ativou a newsletter na sua conta.<br>
          <a href="${esc(p.unsubscribeUrl)}" style="color:#a7a7ac;">Sair da newsletter</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

// Versão só texto: alguns apps de e-mail mostram só ela, e filtros de spam desconfiam de e-mail sem texto.
export const postEmailText = (p: PostEmail) =>
  `${p.title}\n\n${p.excerpt}\n\nLer no site: ${p.url}\n\n--\nCrise na Ferrari · Burrinhos de Maranello\nSair da newsletter: ${p.unsubscribeUrl}\n`
