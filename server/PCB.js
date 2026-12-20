import mongoose from 'mongoose';

const pcbSchema = new mongoose.Schema(
  {
    serialNumber: { type: String, required: true, trim: true, unique: true, maxlength: 100 },
    partNumber: { type: String, required: true, trim: true, maxlength: 100 },
    revision: { type: String, trim: true, maxlength: 40, default: '' },
    batchNumber: { type: String, trim: true, maxlength: 100, default: '' },
    manufacturer: { type: String, trim: true, maxlength: 120, default: '' },
    status: {
      type: String,
      enum: ['pending', 'in_inspection', 'passed', 'failed'],
      default: 'pending',
    },
    notes: { type: String, trim: true, maxlength: 2000, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export default mongoose.model('PCB', pcbSchema);
