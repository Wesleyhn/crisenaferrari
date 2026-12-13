import * as migration_20261213_193953_inicial from './20261213_193953_inicial';
import * as migration_20261213_194154_funcao_padrao from './20261213_194154_funcao_padrao';
import * as migration_20261213_211748_posts_relacionados from './20261213_211748_posts_relacionados';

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
    name: '20261213_211748_posts_relacionados'
  },
];
