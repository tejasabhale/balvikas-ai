import mongoose from 'mongoose';
import { Child } from '../models/Child.js';
import { Measurement } from '../models/Measurement.js';

export async function addMeasurement(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid child ID format.' });
    }

    const child = await Child.findById(id);
    if (!child) {
      return res.status(404).json({ error: 'Child profile not found.' });
    }

    const { measurementDate, weightKg, heightCm, muacCm, source, verifiedBy, notes } = req.body;

    if (weightKg == null && heightCm == null && muacCm == null) {
      return res.status(400).json({
        error: 'At least one measurement (weight, height, or MUAC) is required.',
      });
    }

    const measurement = await Measurement.create({
      childId: id,
      measurementDate: measurementDate ? new Date(measurementDate) : new Date(),
      weightKg: weightKg !== '' && weightKg != null ? Number(weightKg) : null,
      heightCm: heightCm !== '' && heightCm != null ? Number(heightCm) : null,
      muacCm: muacCm !== '' && muacCm != null ? Number(muacCm) : null,
      source: source === 'ai_scan' ? 'ai_scan' : 'manual',
      verifiedBy: verifiedBy ? String(verifiedBy).trim() : 'Anganwadi Worker',
      notes: notes ? String(notes).trim() : '',
    });

    // Touch child's updatedAt
    child.updatedAt = new Date();
    await child.save();

    res.status(201).json({ measurement });
  } catch (err) {
    next(err);
  }
}

export async function getMeasurements(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid child ID format.' });
    }

    const measurements = await Measurement.find({ childId: id })
      .sort({ measurementDate: 1, createdAt: 1 })
      .lean();

    res.json({ measurements });
  } catch (err) {
    next(err);
  }
}
