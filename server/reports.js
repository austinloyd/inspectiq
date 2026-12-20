import { Router } from 'express';
import { authenticate } from './access.js';
import Defect from './Defect.js';
import Inspection from './Inspection.js';

const router = Router();
router.use(authenticate);

export function csvCell(value) {
  let text = String(value ?? '');
  if (/^[\u0000-\u0020]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function dateFilter(value, label) {
  if (value === undefined) return null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw Object.assign(new Error(`${label} must use YYYY-MM-DD format.`), { status: 400 });
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw Object.assign(new Error(`${label} is not a valid date.`), { status: 400 });
  }
  return parsed;
}

router.get('/inspections.csv', async (request, response) => {
  let from;
  let to;
  try {
    from = dateFilter(request.query.from, 'from');
    to = dateFilter(request.query.to, 'to');
  } catch (error) {
    return response.status(error.status || 400).json({ message: error.message });
  }
  if (from && to && from > to) return response.status(400).json({ message: 'from must be before or equal to to.' });

  const filter = {};
  if (request.user.role === 'inspector') filter.inspector = request.user._id;
  if (from || to) {
    filter.startedAt = {};
    if (from) filter.startedAt.$gte = from;
    if (to) {
      const end = new Date(to);
      end.setUTCDate(end.getUTCDate() + 1);
      filter.startedAt.$lt = end;
    }
  }

  const inspections = await Inspection.find(filter)
    .sort({ startedAt: -1 })
    .limit(10000)
    .populate('pcb', 'serialNumber partNumber revision batchNumber')
    .populate('inspector', 'name email');
  const ids = inspections.map((inspection) => inspection._id);
  const defectCounts = await Defect.aggregate([
    { $match: { inspection: { $in: ids } } },
    { $group: { _id: '$inspection', count: { $sum: 1 } } },
  ]);
  const counts = new Map(defectCounts.map(({ _id, count }) => [_id.toString(), count]));
  const rows = [
    ['Serial number', 'Part number', 'Revision', 'Batch', 'Inspector', 'Started at', 'Completed at', 'Result', 'Defect count', 'Notes'],
    ...inspections.map((inspection) => [
      inspection.pcb?.serialNumber,
      inspection.pcb?.partNumber,
      inspection.pcb?.revision,
      inspection.pcb?.batchNumber,
      inspection.inspector?.name,
      inspection.startedAt?.toISOString(),
      inspection.completedAt?.toISOString(),
      inspection.result,
      counts.get(inspection._id.toString()) || 0,
      inspection.notes,
    ]),
  ];
  const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
  response.setHeader('Content-Type', 'text/csv; charset=utf-8');
  response.setHeader('Content-Disposition', 'attachment; filename="inspectiq-inspections.csv"');
  return response.send(csv);
});

export default router;
