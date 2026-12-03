import mongoose from 'mongoose';

const measurementSchema = new mongoose.Schema(
  {
    childId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Child',
      required: true,
      index: true,
    },
    measurementDate: {
      type: Date,
      required: [true, 'Measurement date is required'],
    },
    weightKg: {
      type: Number,
      min: [0.5, 'Weight must be at least 0.5 kg'],
      max: [150, 'Weight must be under 150 kg'],
      default: null,
    },
    heightCm: {
      type: Number,
      min: [20, 'Height must be at least 20 cm'],
      max: [220, 'Height must be under 220 cm'],
      default: null,
    },
    muacCm: {
      type: Number,
      min: [4, 'MUAC must be at least 4 cm'],
      max: [50, 'MUAC must be under 50 cm'],
      default: null,
    },
    source: {
      type: String,
      enum: ['manual', 'ai_scan'],
      default: 'manual',
    },
    verifiedBy: {
      type: String,
      trim: true,
      default: 'Anganwadi Worker',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

measurementSchema.index({ childId: 1, measurementDate: -1 });

export const Measurement = mongoose.model('Measurement', measurementSchema);
