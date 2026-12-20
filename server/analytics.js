import { Router } from 'express';
import { authenticate } from './access.js';
import Defect from './Defect.js';
import Inspection from './Inspection.js';
import PCB from './PCB.js';

const router = Router();
router.use(authenticate);

router.get('/summary', async (request, response) => {
  const inspectionMatch = request.user.role === 'inspector' ? { inspector: request.user._id } : {};
  const [boardTotal, groupedResults, inspectionIds] = await Promise.all([
    PCB.countDocuments(),
    Inspection.aggregate([
      { $match: inspectionMatch },
      { $group: { _id: '$result', count: { $sum: 1 } } },
    ]),
    request.user.role === 'inspector'
      ? Inspection.find(inspectionMatch).distinct('_id')
      : Promise.resolve(null),
  ]);

  const counts = Object.fromEntries(groupedResults.map(({ _id, count }) => [_id, count]));
  const inspectionTotal = groupedResults.reduce((sum, group) => sum + group.count, 0);
  const completed = (counts.OK || 0) + (counts.NG || 0);
  const openDefects = await Defect.countDocuments({
    status: 'open',
    ...(inspectionIds ? { inspection: { $in: inspectionIds } } : {}),
  });

  return response.json({
    boardTotal,
    inspectionTotal,
    pendingInspections: counts.pending || 0,
    okInspections: counts.OK || 0,
    ngInspections: counts.NG || 0,
    openDefects,
    yieldRate: completed ? Math.round(((counts.OK || 0) / completed) * 100) : null,
  });
});

export default router;
