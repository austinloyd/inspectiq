import mongoose from 'mongoose';

const inspectionSchema = new mongoose.Schema(
  {
    pcb: { type: mongoose.Schema.Types.ObjectId, ref: 'PCB', required: true, index: true },
    inspector: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    result: { type: String, enum: ['pending', 'OK', 'NG'], default: 'pending', index: true },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: 4000, default: '' },
  },
  { timestamps: true },
);

export default mongoose.model('Inspection', inspectionSchema);
