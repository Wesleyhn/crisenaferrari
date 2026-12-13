import * as migration_20261213_193953_inicial from './20261213_193953_inicial';
import * as migration_20261213_194154_funcao_padrao from './20261213_194154_funcao_padrao';
import * as migration_20261213_211748_posts_relacionados from './20261213_211748_posts_relacionados';
import * as migration_20261213_212622_dados_f1 from './20261213_212622_dados_f1';
import * as migration_20261213_220036_posts_pilotos_gps from './20261213_220036_posts_pilotos_gps';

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
    name: '20261213_220036_posts_pilotos_gps'
  },
];
