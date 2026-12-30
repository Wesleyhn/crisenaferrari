import * as migration_20261213_193953_inicial from './20261213_193953_inicial';
import * as migration_20261213_194154_funcao_padrao from './20261213_194154_funcao_padrao';
import * as migration_20261213_211748_posts_relacionados from './20261213_211748_posts_relacionados';
import * as migration_20261213_212622_dados_f1 from './20261213_212622_dados_f1';
import * as migration_20261213_220036_posts_pilotos_gps from './20261213_220036_posts_pilotos_gps';
import * as migration_20261213_224031_torcedores from './20261213_224031_torcedores';
import * as migration_20261214_001143_newsletter from './20261214_001143_newsletter';
import * as migration_20261214_030706_wec from './20261214_030706_wec';
import * as migration_20261214_103055_wec_robo from './20261214_103055_wec_robo';
import * as migration_20261214_124058_conta_completa from './20261214_124058_conta_completa';
import * as migration_20261226_213506_bolao from './20261226_213506_bolao';
import * as migration_20261226_222612_perfil_publico from './20261226_222612_perfil_publico';
import * as migration_20261226_230204_comentarios from './20261226_230204_comentarios';
import * as migration_20261227_010152_paginas_x from './20261227_010152_paginas_x';
import * as migration_20261227_021317_prima_ora from './20261227_021317_prima_ora';
import * as migration_20261227_031838_capacetes from './20261227_031838_capacetes';
import * as migration_20261227_121308_capacetes_pilotos from './20261227_121308_capacetes_pilotos';
import * as migration_20261227_123822_fiorano from './20261227_123822_fiorano';
import * as migration_20261227_133223_parceiros from './20261227_133223_parceiros';
import * as migration_20261227_134824_ferraris_com_nome from './20261227_134824_ferraris_com_nome';
import * as migration_20261227_140844_perfis_equipes from './20261227_140844_perfis_equipes';
import * as migration_20261227_151119_capacete_acca from './20261227_151119_capacete_acca';
import * as migration_20261227_163951_equipe_principal from './20261227_163951_equipe_principal';
import * as migration_20261227_173121_capacete_seta from './20261227_173121_capacete_seta';
import * as migration_20261227_173528_link_seta from './20261227_173528_link_seta';
import * as migration_20261228_225435_em_resumo from './20261228_225435_em_resumo';
import * as migration_20261228_230947_reacoes from './20261228_230947_reacoes';
import * as migration_20261228_233106_enquete from './20261228_233106_enquete';
import * as migration_20261229_131249_ligas from './20261229_131249_ligas';
import * as migration_20261229_135038_capacete_brasiliano from './20261229_135038_capacete_brasiliano';
import * as migration_20261229_175715_capacete_cuore from './20261229_175715_capacete_cuore';
import * as migration_20261229_183606_capacete_rubino from './20261229_183606_capacete_rubino';
import * as migration_20261230_102800_telemetria from './20261230_102800_telemetria';
import * as migration_20261230_124025_ritmo_de_corrida from './20261230_124025_ritmo_de_corrida';

export const migrations = [
  {
    up: migration_20261213_193953_inicial.up,
    down: migration_20261213_193953_inicial.down,
    name: '20261213_193953_inicial',
  },
  {
    up: migration_20261213_194154_funcao_padrao.up,
    down: migration_20261213_194154_funcao_padrao.down,
    name: '20261213_194154_funcao_padrao',
  },
  {
    up: migration_20261213_211748_posts_relacionados.up,
    down: migration_20261213_211748_posts_relacionados.down,
    name: '20261213_211748_posts_relacionados',
  },
  {
    up: migration_20261213_212622_dados_f1.up,
    down: migration_20261213_212622_dados_f1.down,
    name: '20261213_212622_dados_f1',
  },
  {
    up: migration_20261213_220036_posts_pilotos_gps.up,
    down: migration_20261213_220036_posts_pilotos_gps.down,
    name: '20261213_220036_posts_pilotos_gps',
  },
  {
    up: migration_20261213_224031_torcedores.up,
    down: migration_20261213_224031_torcedores.down,
    name: '20261213_224031_torcedores',
  },
  {
    up: migration_20261214_001143_newsletter.up,
    down: migration_20261214_001143_newsletter.down,
    name: '20261214_001143_newsletter',
  },
  {
    up: migration_20261214_030706_wec.up,
    down: migration_20261214_030706_wec.down,
    name: '20261214_030706_wec',
  },
  {
    up: migration_20261214_103055_wec_robo.up,
    down: migration_20261214_103055_wec_robo.down,
    name: '20261214_103055_wec_robo',
  },
  {
    up: migration_20261214_124058_conta_completa.up,
    down: migration_20261214_124058_conta_completa.down,
    name: '20261214_124058_conta_completa',
  },
  {
    up: migration_20261226_213506_bolao.up,
    down: migration_20261226_213506_bolao.down,
    name: '20261226_213506_bolao',
  },
  {
    up: migration_20261226_222612_perfil_publico.up,
    down: migration_20261226_222612_perfil_publico.down,
    name: '20261226_222612_perfil_publico',
  },
  {
    up: migration_20261226_230204_comentarios.up,
    down: migration_20261226_230204_comentarios.down,
    name: '20261226_230204_comentarios',
  },
  {
    up: migration_20261227_010152_paginas_x.up,
    down: migration_20261227_010152_paginas_x.down,
    name: '20261227_010152_paginas_x',
  },
  {
    up: migration_20261227_021317_prima_ora.up,
    down: migration_20261227_021317_prima_ora.down,
    name: '20261227_021317_prima_ora',
  },
  {
    up: migration_20261227_031838_capacetes.up,
    down: migration_20261227_031838_capacetes.down,
    name: '20261227_031838_capacetes',
  },
  {
    up: migration_20261227_121308_capacetes_pilotos.up,
    down: migration_20261227_121308_capacetes_pilotos.down,
    name: '20261227_121308_capacetes_pilotos',
  },
  {
    up: migration_20261227_123822_fiorano.up,
    down: migration_20261227_123822_fiorano.down,
    name: '20261227_123822_fiorano',
  },
  {
    up: migration_20261227_133223_parceiros.up,
    down: migration_20261227_133223_parceiros.down,
    name: '20261227_133223_parceiros',
  },
  {
    up: migration_20261227_134824_ferraris_com_nome.up,
    down: migration_20261227_134824_ferraris_com_nome.down,
    name: '20261227_134824_ferraris_com_nome',
  },
  {
    up: migration_20261227_140844_perfis_equipes.up,
    down: migration_20261227_140844_perfis_equipes.down,
    name: '20261227_140844_perfis_equipes',
  },
  {
    up: migration_20261227_151119_capacete_acca.up,
    down: migration_20261227_151119_capacete_acca.down,
    name: '20261227_151119_capacete_acca',
  },
  {
    up: migration_20261227_163951_equipe_principal.up,
    down: migration_20261227_163951_equipe_principal.down,
    name: '20261227_163951_equipe_principal',
  },
  {
    up: migration_20261227_173121_capacete_seta.up,
    down: migration_20261227_173121_capacete_seta.down,
    name: '20261227_173121_capacete_seta',
  },
  {
    up: migration_20261227_173528_link_seta.up,
    down: migration_20261227_173528_link_seta.down,
    name: '20261227_173528_link_seta',
  },
  {
    up: migration_20261228_225435_em_resumo.up,
    down: migration_20261228_225435_em_resumo.down,
    name: '20261228_225435_em_resumo',
  },
  {
    up: migration_20261228_230947_reacoes.up,
    down: migration_20261228_230947_reacoes.down,
    name: '20261228_230947_reacoes',
  },
  {
    up: migration_20261228_233106_enquete.up,
    down: migration_20261228_233106_enquete.down,
    name: '20261228_233106_enquete',
  },
  {
    up: migration_20261229_131249_ligas.up,
    down: migration_20261229_131249_ligas.down,
    name: '20261229_131249_ligas',
  },
  {
    up: migration_20261229_135038_capacete_brasiliano.up,
    down: migration_20261229_135038_capacete_brasiliano.down,
    name: '20261229_135038_capacete_brasiliano',
  },
  {
    up: migration_20261229_175715_capacete_cuore.up,
    down: migration_20261229_175715_capacete_cuore.down,
    name: '20261229_175715_capacete_cuore',
  },
  {
    up: migration_20261229_183606_capacete_rubino.up,
    down: migration_20261229_183606_capacete_rubino.down,
    name: '20261229_183606_capacete_rubino',
  },
  {
    up: migration_20261230_102800_telemetria.up,
    down: migration_20261230_102800_telemetria.down,
    name: '20261230_102800_telemetria',
  },
  {
    up: migration_20261230_124025_ritmo_de_corrida.up,
    down: migration_20261230_124025_ritmo_de_corrida.down,
    name: '20261230_124025_ritmo_de_corrida'
  },
];
