import { Router } from 'express';
import mongoose from 'mongoose';
import { authenticate } from './access.js';
import Defect from './Defect.js';
import Inspection from './Inspection.js';
import PCB from './PCB.js';

const router = Router();
router.use(authenticate);

function canManage(inspection, user) {
  const inspectorId = inspection.inspector?._id ?? inspection.inspector;
  return user.role !== 'inspector' || inspectorId.toString() === user.id;
}

router.get('/', async (request, response) => {
  const page = Math.max(1, Number.parseInt(request.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(request.query.limit, 10) || 20));
  const filter = {};
  if (request.user.role === 'inspector') filter.inspector = request.user.id;
  if (['pending', 'OK', 'NG'].includes(request.query.result)) filter.result = request.query.result;

  const [items, total] = await Promise.all([
    Inspection.find(filter).populate('pcb', 'serialNumber partNumber').populate('inspector', 'name email')
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Inspection.countDocuments(filter),
  ]);
  return response.json({ items, page, limit, total });
});

router.post('/', async (request, response) => {
  const { pcbId, notes = '' } = request.body ?? {};
  if (typeof pcbId !== 'string' || !mongoose.isValidObjectId(pcbId)) {
    return response.status(400).json({ message: 'A valid PCB id is required.' });
  }
  if (typeof notes !== 'string' || notes.length > 4000) {
    return response.status(400).json({ message: 'Notes must be 4000 characters or fewer.' });
  }
  const pcb = await PCB.findById(pcbId);
  if (!pcb) return response.status(404).json({ message: 'PCB not found.' });
  if (pcb.status === 'in_inspection') {
    return response.status(409).json({ message: 'This PCB already has an inspection in progress.' });
  }

  const inspection = await Inspection.create({ pcb: pcb.id, inspector: request.user.id, notes });
  pcb.status = 'in_inspection';
  await pcb.save();
  return response.status(201).json({ item: inspection });
});

router.get('/:id', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid inspection id.' });
  }
  const inspection = await Inspection.findById(request.params.id)
    .populate('pcb', 'serialNumber partNumber revision batchNumber status')
    .populate('inspector', 'name email');
  if (!inspection) return response.status(404).json({ message: 'Inspection not found.' });
  if (!canManage(inspection, request.user)) return response.status(403).json({ message: 'You do not have access to this inspection.' });
  const defects = await Defect.find({ inspection: inspection.id }).sort({ createdAt: -1 });
  return response.json({ item: inspection, defects });
});

router.post('/:id/defects', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid inspection id.' });
  }
  const inspection = await Inspection.findById(request.params.id);
  if (!inspection) return response.status(404).json({ message: 'Inspection not found.' });
  if (!canManage(inspection, request.user)) return response.status(403).json({ message: 'You do not have access to this inspection.' });
  if (inspection.result !== 'pending') return response.status(409).json({ message: 'Completed inspections cannot be changed.' });

  const { category, description, severity, location } = request.body ?? {};
  if (typeof category !== 'string' || !category.trim() || typeof description !== 'string' || !description.trim()) {
    return response.status(400).json({ message: 'Defect category and description are required.' });
  }
  const defect = await Defect.create({
    pcb: inspection.pcb,
    inspection: inspection.id,
    category,
    description,
    severity,
    location,
    reportedBy: request.user.id,
  });
  return response.status(201).json({ item: defect });
});

router.patch('/:id/defects/:defectId', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id) || !mongoose.isValidObjectId(request.params.defectId)) {
    return response.status(400).json({ message: 'Invalid inspection or defect id.' });
  }
  const inspection = await Inspection.findById(request.params.id);
  if (!inspection) return response.status(404).json({ message: 'Inspection not found.' });
  if (!canManage(inspection, request.user)) return response.status(403).json({ message: 'You do not have access to this inspection.' });
  if (inspection.result !== 'pending') return response.status(409).json({ message: 'Completed inspections cannot be changed.' });

  const status = request.body?.status;
  if (!['open', 'resolved', 'waived'].includes(status)) {
    return response.status(400).json({ message: 'A valid defect status is required.' });
  }
  const defect = await Defect.findOneAndUpdate(
    { _id: request.params.defectId, inspection: inspection.id },
    { status },
    { new: true, runValidators: true },
  );
  if (!defect) return response.status(404).json({ message: 'Defect not found.' });
  return response.json({ item: defect });
});

router.patch('/:id', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid inspection id.' });
  }
  const inspection = await Inspection.findById(request.params.id);
  if (!inspection) return response.status(404).json({ message: 'Inspection not found.' });
  if (!canManage(inspection, request.user)) return response.status(403).json({ message: 'You do not have access to this inspection.' });
  if (inspection.result !== 'pending') return response.status(409).json({ message: 'Inspection is already complete.' });

  const { notes, result } = request.body ?? {};
  if (notes !== undefined) {
    if (typeof notes !== 'string' || notes.length > 4000) return response.status(400).json({ message: 'Notes must be 4000 characters or fewer.' });
    inspection.notes = notes;
  }
  if (result !== undefined) {
    if (!['OK', 'NG'].includes(result)) return response.status(400).json({ message: 'Result must be OK or NG.' });
    const defects = await Defect.find({ inspection: inspection.id });
    if (result === 'NG' && defects.length === 0) return response.status(400).json({ message: 'Add at least one defect before marking NG.' });
    if (result === 'OK' && defects.length > 0) return response.status(400).json({ message: 'An inspection with defects cannot be marked OK.' });
    inspection.result = result;
    inspection.completedAt = new Date();
  }

  await inspection.save();
  if (inspection.result !== 'pending') {
    await PCB.findByIdAndUpdate(inspection.pcb, { status: inspection.result === 'OK' ? 'passed' : 'failed' });
  }
  return response.json({ item: inspection });
});

export default router;
