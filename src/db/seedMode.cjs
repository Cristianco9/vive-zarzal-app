'use strict';

// Los seeders de ejemplo (nombre con "-demo-") no deben cargarse en producción.
// Se ejecutan en cualquier otro entorno; en producción solo si se pide
// expresamente con SEED_DEMO=true.
const shouldSeedDemo = () =>
  process.env.NODE_ENV !== 'production' || process.env.SEED_DEMO === 'true';

module.exports = { shouldSeedDemo };
