module.exports = {
  forbidden: [
    {
      name: 'core-no-adapters',
      severity: 'error',
      comment: 'El nucleo no importa adaptadores ni infraestructura',
      from: { path: '^src/(domain|application)' },
      to: { path: '^src/(adapters|infrastructure)' },
    },
    {
      name: 'core-no-libraries',
      severity: 'error',
      comment: 'El nucleo no importa librerias externas ni modulos de Node',
      from: { path: '^src/(domain|application)' },
      to: { dependencyTypes: ['npm', 'npm-dev', 'core'] },
    },
    {
      name: 'domain-no-application',
      severity: 'error',
      from: { path: '^src/domain' },
      to: { path: '^src/application' },
    },
    {
      name: 'inbound-adapters-isolated',
      severity: 'error',
      comment: 'Un adaptador de entrada no importa otros adaptadores',
      from: { path: '^src/adapters/in/([^/]+)/' },
      to: { path: '^src/adapters/', pathNot: '^src/adapters/in/$1/' },
    },
    {
      name: 'outbound-adapters-isolated',
      severity: 'error',
      comment: 'Un adaptador de salida no importa otros adaptadores',
      from: { path: '^src/adapters/out/([^/]+/[^/]+)/' },
      to: { path: '^src/adapters/', pathNot: '^src/adapters/out/$1/' },
    },
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
  },
};
