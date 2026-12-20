import mongoose from 'mongoose';

const defectSchema = new mongoose.Schema(
  {
    pcb: { type: mongoose.Schema.Types.ObjectId, ref: 'PCB', required: true, index: true },
    inspection: { type: mongoose.Schema.Types.ObjectId, ref: 'Inspection', required: true, index: true },
    category: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    status: { type: String, enum: ['open', 'resolved', 'waived'], default: 'open', index: true },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export default mongoose.model('Defect', defectSchema);
