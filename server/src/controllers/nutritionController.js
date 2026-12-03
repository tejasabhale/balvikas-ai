import mongoose from 'mongoose';
import { Child } from '../models/Child.js';
import { NutritionPlan } from '../models/NutritionPlan.js';
import { generateNutritionGuidance } from '../services/geminiService.js';
import { computeAgeInfo } from '../utils/ageUtils.js';

export async function getChildNutrition(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid child ID format.' });
    }

    const child = await Child.findById(id).lean();
    if (!child) {
      return res.status(404).json({ error: 'Child profile not found.' });
    }

    const plan = await NutritionPlan.findOne({ childId: id }).lean();
    res.json({
      child: {
        _id: child._id,
        childCode: child.childCode,
        name: child.name,
        dietaryRestrictions: child.dietaryRestrictions,
        ageInfo: computeAgeInfo(child.dateOfBirth, child.ageDisplay),
      },
      nutritionPlan: plan || null,
    });
  } catch (err) {
    next(err);
  }
}

export async function generateChildNutrition(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid child ID format.' });
    }

    const child = await Child.findById(id);
    if (!child) {
      return res.status(404).json({ error: 'Child profile not found.' });
    }

    const dietaryRestrictions =
      req.body.dietaryRestrictions !== undefined
        ? String(req.body.dietaryRestrictions).trim()
        : child.dietaryRestrictions || '';

    if (req.body.dietaryRestrictions !== undefined) {
      child.dietaryRestrictions = dietaryRestrictions;
      await child.save();
    }

    const ageInfo = computeAgeInfo(child.dateOfBirth, child.ageDisplay);

    // Send only age context + dietary restrictions (never blood group or personal identifiers)
    const generated = await generateNutritionGuidance({
      ageLabel: ageInfo.label,
      ageGroupLabel: ageInfo.groupLabel,
      dietaryRestrictions,
    });

    const plan = await NutritionPlan.findOneAndUpdate(
      { childId: id },
      {
        childId: id,
        ageGroupLabel: generated.ageGroupLabel || ageInfo.groupLabel,
        dietaryRestrictions,
        breakfast: generated.breakfast || [],
        lunch: generated.lunch || [],
        eveningSnacks: generated.eveningSnacks || [],
        dinner: generated.dinner || [],
        localFoodsHighlight: generated.localFoodsHighlight || [],
        generalGuidanceNote:
          generated.generalGuidanceNote ||
          'General age-appropriate Indian food guidance only, not a medical prescription.',
        professionalReferralNote:
          generated.professionalReferralNote ||
          'For any suspected growth concerns, consult a qualified doctor, ANM, or healthcare professional.',
        generatedByModel: generated.generatedByModel || '',
      },
      { new: true, upsert: true }
    ).lean();

    res.json({
      nutritionPlan: plan,
    });
  } catch (err) {
    next(err);
  }
}
