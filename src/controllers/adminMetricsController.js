import { getMetrics } from '../utils/metrics.js';

export const showMetrics = async (req, res) => {
  const metrics = await getMetrics();

  return res.render('admin/metrics', {
    title: 'Panel de métricas',
    metrics,
  });
};
