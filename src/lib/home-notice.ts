// O aviso do alto da home pessoal: UM só por vez, o mais importante. Função pura, testada em home-notice.test.ts.
export type Notice = { text: string; detail: string; href: string; action: string }

export type NoticeInput = {
  blocked: boolean
  hasDriver: boolean
  hasNickname: boolean
  race: { name: string; until: string; picked: boolean } | null // GP com palpites abertos
  newHelmet: string | null // ganhou no bolão há poucos dias e ainda não está usando
  team: { name: string; chosen: boolean } | null // a torcida atual, escolhida ou a do piloto
}

export function homeNotice(o: NoticeInput): Notice | null {
  if (o.blocked) return null
  if (!o.hasDriver) {
    return { text: 'Escolha o seu piloto principal', detail: 'Os números dele aparecem aqui, e você ganha o capacete.', href: '/conta#pilotos', action: 'Escolher piloto' }
  }
  if (o.race && !o.race.picked) {
    // Sem nickname não dá para palpitar: ele é o nome no ranking.
    return o.hasNickname
      ? { text: `Você ainda não palpitou: ${o.race.name}`, detail: `Os palpites fecham em ${o.race.until}.`, href: '/bolao', action: 'Dar o meu palpite' }
      : { text: 'Falta o seu nickname para jogar o bolão', detail: `É o nome que aparece no ranking. O ${o.race.name} já está aberto.`, href: '/conta#nickname', action: 'Escolher nickname' }
  }
  if (o.newHelmet) {
    return { text: `Você ganhou o capacete ${o.newHelmet}`, detail: 'Ele já está na sua coleção.', href: '/conta#capacete', action: 'Usar capacete' }
  }
  if (o.team && !o.team.chosen) {
    return { text: `A sua torcida é a ${o.team.name}?`, detail: 'Hoje vale a equipe do seu piloto. Confirme ou escolha outra.', href: '/conta#pilotos', action: 'Escolher equipe' }
  }
  return null
}
