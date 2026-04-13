/**
 * Maps friendly test names to their spec file and optional grep pattern.
 * Add new entries here as new test scenarios are created.
 */
export const testMap = {
  acesso:        { file: 'tests/kasa.spec.js',        grep: null },
  login:         { file: 'tests/login.spec.js',        grep: null },
  buscar_time:   { file: 'tests/busca-time.spec.js',   grep: null },
  favoritar_time:{ file: 'tests/favoritos.spec.js',    grep: null },
};
