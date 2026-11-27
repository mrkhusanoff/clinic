import { createApp } from './src/app.js';
import { loadConfig } from './src/config.js';

let config;
try {
  config = loadConfig(process.env);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

createApp(config).listen(config.port, () => {
  const mode = Object.values(config.defects).some(Boolean) ? 'xatolar bilan' : 'etalon versiya (xatosiz)';
  console.warn(`ClinicBook http://localhost:${config.port} manzilida ishlamoqda (${mode}), saqlash: memory`);
});
