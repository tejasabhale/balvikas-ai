import mongoose from 'mongoose';
import { Child } from '../models/Child.js';
import { Measurement } from '../models/Measurement.js';
import { NutritionPlan } from '../models/NutritionPlan.js';
import { computeAgeInfo, generateChildCode } from '../utils/ageUtils.js';

function formatChildResponse(child, latestMeasurement = null) {
  const ageInfo = computeAgeInfo(child.dateOfBirth, child.ageDisplay);
  return {
    ...child,
    ageLabel: ageInfo.label,
    ageMonths: ageInfo.months,
    ageGroupLabel: ageInfo.groupLabel,
    latestWeightKg: latestMeasurement?.weightKg ?? null,
    latestHeightCm: latestMeasurement?.heightCm ?? null,
    latestMuacCm: latestMeasurement?.muacCm ?? null,
    lastMeasurementDate: latestMeasurement?.measurementDate ?? null,
  };
}

export async function listChildren(req, res, next) {
  try {
    const search = (req.query.search || '').trim();
    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { childCode: { $regex: search, $options: 'i' } },
        { centerId: { $regex: search, $options: 'i' } },
      ];
    }

    const children = await Child.find(filter).sort({ updatedAt: -1 }).lean();
    const childIds = children.map((c) => c._id);

    const latestMeasurements = await Measurement.aggregate([
      { $match: { childId: { $in: childIds } } },
      { $sort: { measurementDate: -1, createdAt: -1 } },
      {
        $group: {
          _id: '$childId',
          measurementDate: { $first: '$measurementDate' },
          weightKg: { $first: '$weightKg' },
          heightCm: { $first: '$heightCm' },
          muacCm: { $first: '$muacCm' },
        },
      },
    ]);

    const measurementMap = new Map(latestMeasurements.map((m) => [String(m._id), m]));
    const data = children.map((c) => formatChildResponse(c, measurementMap.get(String(c._id))));

    res.json({ children: data, count: data.length });
  } catch (err) {
    next(err);
  }
}

export async function createChild(req, res, next) {
  try {
    const {
      name,
      dateOfBirth,
      ageDisplay,
      gender,
      bloodGroup,
      centerId,
      dietaryRestrictions,
      followUpRequired,
      followUpReason,
      notes,
      initialMeasurement,
    } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Child name is required.' });
    }

    const child = await Child.create({
      childCode: generateChildCode(),
      name: String(name).trim(),
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      ageDisplay: ageDisplay ? String(ageDisplay).trim() : '',
      gender: ['Female', 'Male', 'Other', 'Unknown'].includes(gender) ? gender : 'Unknown',
      bloodGroup: bloodGroup ? String(bloodGroup).trim() : '',
      centerId: centerId ? String(centerId).trim() : 'AWC-01',
      dietaryRestrictions: dietaryRestrictions ? String(dietaryRestrictions).trim() : '',
      followUpRequired: Boolean(followUpRequired),
      followUpReason: followUpReason ? String(followUpReason).trim() : '',
      notes: notes ? String(notes).trim() : '',
    });

    let createdMeasurement = null;
    if (
      initialMeasurement &&
      (initialMeasurement.weightKg != null ||
        initialMeasurement.heightCm != null ||
        initialMeasurement.muacCm != null)
    ) {
      createdMeasurement = await Measurement.create({
        childId: child._id,
        measurementDate: initialMeasurement.measurementDate
          ? new Date(initialMeasurement.measurementDate)
          : new Date(),
        weightKg: initialMeasurement.weightKg ?? null,
        heightCm: initialMeasurement.heightCm ?? null,
        muacCm: initialMeasurement.muacCm ?? null,
        source: initialMeasurement.source === 'ai_scan' ? 'ai_scan' : 'manual',
        verifiedBy: initialMeasurement.verifiedBy || 'Anganwadi Worker',
        notes: initialMeasurement.notes || '',
      });
    }

    res.status(201).json({
      child: formatChildResponse(child.toObject(), createdMeasurement),
      measurement: createdMeasurement,
    });
  } catch (err) {
    next(err);
  }
}

export async function getChildById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid child ID format.' });
    }

    const child = await Child.findById(id).lean();
    if (!child) {
      return res.status(404).json({ error: 'Child profile not found.' });
    }

    const measurements = await Measurement.find({ childId: id })
      .sort({ measurementDate: 1, createdAt: 1 })
      .lean();

    const latest = measurements.length > 0 ? measurements[measurements.length - 1] : null;

    res.json({
      child: formatChildResponse(child, latest),
      measurements,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateChild(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid child ID format.' });
    }

    const allowedFields = [
      'name',
      'dateOfBirth',
      'ageDisplay',
      'gender',
      'bloodGroup',
      'centerId',
      'dietaryRestrictions',
      'followUpRequired',
      'followUpReason',
      'notes',
    ];

    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        if (key === 'dateOfBirth') {
          updates.dateOfBirth = req.body[key] ? new Date(req.body[key]) : null;
        } else {
          updates[key] = req.body[key];
        }
      }
    }

    const child = await Child.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!child) {
      return res.status(404).json({ error: 'Child profile not found.' });
    }

    const latest = await Measurement.findOne({ childId: id })
      .sort({ measurementDate: -1, createdAt: -1 })
      .lean();

    res.json({ child: formatChildResponse(child, latest) });
  } catch (err) {
    next(err);
  }
}

export async function deleteChild(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid child ID format.' });
    }

    const child = await Child.findByIdAndDelete(id);
    if (!child) {
      return res.status(404).json({ error: 'Child profile not found.' });
    }

    await Promise.all([
      Measurement.deleteMany({ childId: id }),
      NutritionPlan.deleteMany({ childId: id }),
    ]);

    res.json({ message: 'Child profile and associated records deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function seedDemoDataset(_req, res, next) {
  try {
    const existingDemo = await Child.countDocuments({ isDemo: true });
    if (existingDemo > 0) {
      return res.status(200).json({
        message: 'Fictional demo dataset is already loaded.',
        seeded: false,
      });
    }

    const demoChildren = [
      {
        childCode: 'PS-DEMO-001',
        name: 'Aarav Sharma (Demo)',
        dateOfBirth: new Date('2023-08-14'),
        gender: 'Male',
        centerId: 'AWC-Pune-04',
        dietaryRestrictions: 'Vegetarian, no eggs',
        followUpRequired: false,
        notes: 'Fictional demo record for showcase.',
        isDemo: true,
        history: [
          { measurementDate: new Date('2026-07-10'), weightKg: 12.1, heightCm: 88.5, muacCm: 14.2, source: 'manual' },
          { measurementDate: new Date('2026-09-12'), weightKg: 12.6, heightCm: 90.2, muacCm: 14.5, source: 'ai_scan' },
          { measurementDate: new Date('2026-11-15'), weightKg: 13.1, heightCm: 91.8, muacCm: 14.8, source: 'ai_scan' },
        ],
      },
      {
        childCode: 'PS-DEMO-002',
        name: 'Kavya Patil (Demo)',
        dateOfBirth: new Date('2024-05-22'),
        gender: 'Female',
        centerId: 'AWC-Pune-04',
        dietaryRestrictions: 'None',
        followUpRequired: true,
        followUpReason: 'Schedule next monthly weight check and ANM review.',
        notes: 'Fictional demo record for showcase.',
        isDemo: true,
        history: [
          { measurementDate: new Date('2026-08-05'), weightKg: 9.8, heightCm: 79.0, muacCm: 13.1, source: 'manual' },
          { measurementDate: new Date('2026-10-08'), weightKg: 10.1, heightCm: 80.5, muacCm: 13.2, source: 'ai_scan' },
          { measurementDate: new Date('2026-11-28'), weightKg: 10.3, heightCm: 81.4, muacCm: 13.4, source: 'manual' },
        ],
      },
      {
        childCode: 'PS-DEMO-003',
        name: 'Vivaan Deshmukh (Demo)',
        dateOfBirth: new Date('2022-03-11'),
        gender: 'Male',
        centerId: 'AWC-Pune-04',
        dietaryRestrictions: 'Lactose sensitive (prefer curd/dal)',
        followUpRequired: false,
        notes: 'Fictional demo record for showcase.',
        isDemo: true,
        history: [
          { measurementDate: new Date('2026-06-20'), weightKg: 15.2, heightCm: 101.0, muacCm: 15.6, source: 'manual' },
          { measurementDate: new Date('2026-09-18'), weightKg: 15.8, heightCm: 102.6, muacCm: 15.9, source: 'manual' },
          { measurementDate: new Date('2026-11-20'), weightKg: 16.3, heightCm: 104.1, muacCm: 16.1, source: 'ai_scan' },
        ],
      },
    ];

    for (const item of demoChildren) {
      const { history, ...childData } = item;
      const child = await Child.create(childData);
      await Measurement.insertMany(
        history.map((h) => ({
          ...h,
          childId: child._id,
          verifiedBy: 'Demo Anganwadi Worker',
        }))
      );
    }

    res.status(201).json({
      message: 'Fictional demo dataset loaded successfully.',
      seeded: true,
    });
  } catch (err) {
    next(err);
  }
}
