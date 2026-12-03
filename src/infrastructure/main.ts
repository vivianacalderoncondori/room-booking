import { loadConfig } from './config';
import { buildContainer } from './container';

try {
  process.loadEnvFile();
} catch {
  // Sin archivo .env: se usan los valores por defecto
}

const container = buildContainer(loadConfig(process.env));
container.cli
  .run()
  .catch((error: unknown) => {
    console.error('Error inesperado:', error);
    process.exitCode = 1;
  })
  .finally(() => container.close());
