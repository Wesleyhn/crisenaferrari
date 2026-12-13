import * as migration_20261213_193953_inicial from './20261213_193953_inicial';
import * as migration_20261213_194154_funcao_padrao from './20261213_194154_funcao_padrao';

export const migrations = [
  {
    up: migration_20261213_193953_inicial.up,
    down: migration_20261213_193953_inicial.down,
    name: '20261213_193953_inicial',
  },
  {
    up: migration_20261213_194154_funcao_padrao.up,
    down: migration_20261213_194154_funcao_padrao.down,
    name: '20261213_194154_funcao_padrao'
  },
];
