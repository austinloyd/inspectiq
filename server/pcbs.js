import { Router } from 'express';
import mongoose from 'mongoose';
import { authenticate, authorizeRoles } from './access.js';
import PCB from './PCB.js';

const router = Router();
const writable = [authenticate, authorizeRoles('supervisor', 'admin')];

router.use(authenticate);

router.get('/', async (request, response) => {
  const page = Math.max(1, Number.parseInt(request.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(request.query.limit, 10) || 20));
  const search = typeof request.query.q === 'string' ? request.query.q.trim() : '';
  if (search.length > 80) return response.status(400).json({ message: 'Search must be 80 characters or fewer.' });
  const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const filter = search
    ? { $or: [
        { serialNumber: { $regex: escapedSearch, $options: 'i' } },
        { partNumber: { $regex: escapedSearch, $options: 'i' } },
        { batchNumber: { $regex: escapedSearch, $options: 'i' } },
      ] }
    : {};

  const [items, total] = await Promise.all([
    PCB.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    PCB.countDocuments(filter),
  ]);
  return response.json({ items, page, limit, total });
});

router.get('/:id', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid PCB id.' });
  }
  const pcb = await PCB.findById(request.params.id);
  if (!pcb) return response.status(404).json({ message: 'PCB not found.' });
  return response.json({ item: pcb });
});

router.post('/', ...writable, async (request, response) => {
  const { serialNumber, partNumber, revision = '', batchNumber = '', manufacturer = '', notes = '' } = request.body ?? {};
  if (typeof serialNumber !== 'string' || !serialNumber.trim() || typeof partNumber !== 'string' || !partNumber.trim()) {
    return response.status(400).json({ message: 'Serial number and part number are required.' });
  }
  if ([revision, batchNumber, manufacturer, notes].some((value) => typeof value !== 'string')) {
    return response.status(400).json({ message: 'Optional PCB fields must be text.' });
  }
  try {
    const pcb = await PCB.create({
      serialNumber,
      partNumber,
      revision,
      batchNumber,
      manufacturer,
      notes,
      createdBy: request.user.id,
    });
    return response.status(201).json({ item: pcb });
  } catch (error) {
    if (error.code === 11000) return response.status(409).json({ message: 'Serial number already exists.' });
    throw error;
  }
});

router.patch('/:id', ...writable, async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid PCB id.' });
  }
  const allowed = ['serialNumber', 'partNumber', 'revision', 'batchNumber', 'manufacturer', 'status', 'notes'];
  const updates = Object.fromEntries(Object.entries(request.body ?? {}).filter(([key]) => allowed.includes(key)));
  const pcb = await PCB.findByIdAndUpdate(request.params.id, updates, { new: true, runValidators: true });
  if (!pcb) return response.status(404).json({ message: 'PCB not found.' });
  return response.json({ item: pcb });
});

router.delete('/:id', authenticate, authorizeRoles('admin'), async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid PCB id.' });
  }
  const pcb = await PCB.findByIdAndDelete(request.params.id);
  if (!pcb) return response.status(404).json({ message: 'PCB not found.' });
  return response.status(204).end();
});

export default router;
