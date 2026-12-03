import { Child } from '../models/Child.js';
import { Measurement } from '../models/Measurement.js';
import { computeAgeInfo } from '../utils/ageUtils.js';

export async function getDashboardStats(_req, res, next) {
  try {
    const [totalChildren, totalMeasurements, followUpCount, recentMeasurementsRaw, recentScansRaw, allMeasurements] =
      await Promise.all([
        Child.countDocuments(),
        Measurement.countDocuments(),
        Child.countDocuments({ followUpRequired: true }),
        Measurement.find()
          .sort({ measurementDate: -1, createdAt: -1 })
          .limit(8)
          .populate('childId', 'name childCode gender dateOfBirth ageDisplay followUpRequired')
          .lean(),
        Measurement.find({ source: 'ai_scan' })
          .sort({ createdAt: -1 })
          .limit(5)
          .populate('childId', 'name childCode')
          .lean(),
        Measurement.find({}, { measurementDate: 1, weightKg: 1, heightCm: 1, source: 1 })
          .sort({ measurementDate: 1 })
          .lean(),
      ]);

    const recentMeasurements = recentMeasurementsRaw
      .filter((m) => m.childId)
      .map((m) => {
        const ageInfo = computeAgeInfo(m.childId.dateOfBirth, m.childId.ageDisplay);
        return {
          _id: m._id,
          childId: m.childId._id,
          childCode: m.childId.childCode,
          childName: m.childId.name,
          ageLabel: ageInfo.label,
          measurementDate: m.measurementDate,
          weightKg: m.weightKg,
          heightCm: m.heightCm,
          muacCm: m.muacCm,
          source: m.source,
          followUpRequired: m.childId.followUpRequired,
        };
      });

    const recentUploads = recentScansRaw
      .filter((m) => m.childId)
      .map((m) => ({
        _id: m._id,
        childId: m.childId._id,
        childCode: m.childId.childCode,
        childName: m.childId.name,
        measurementDate: m.measurementDate,
        createdAt: m.createdAt,
        verifiedBy: m.verifiedBy,
      }));

    // Build monthly overview buckets for Recharts
    const monthBuckets = new Map();
    for (const m of allMeasurements) {
      const d = new Date(m.measurementDate);
      if (Number.isNaN(d.getTime())) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      if (!monthBuckets.has(key)) {
        monthBuckets.set(key, { key, month: label, total: 0, aiScans: 0, manual: 0 });
      }
      const bucket = monthBuckets.get(key);
      bucket.total += 1;
      if (m.source === 'ai_scan') bucket.aiScans += 1;
      else bucket.manual += 1;
    }

    const growthOverview = Array.from(monthBuckets.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-8);

    res.json({
      totalChildren,
      totalMeasurements,
      followUpCount,
      recentUploads,
      recentMeasurements,
      growthOverview,
    });
  } catch (err) {
    next(err);
  }
}
