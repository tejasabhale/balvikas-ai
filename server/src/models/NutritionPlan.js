import mongoose from 'mongoose';

const mealSuggestionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    foods: [{ type: String }],
  },
  { _id: false }
);

const nutritionPlanSchema = new mongoose.Schema(
  {
    childId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Child',
      required: true,
      unique: true,
    },
    ageGroupLabel: { type: String, default: '' },
    dietaryRestrictions: { type: String, default: '' },
    breakfast: [mealSuggestionSchema],
    lunch: [mealSuggestionSchema],
    eveningSnacks: [mealSuggestionSchema],
    dinner: [mealSuggestionSchema],
    localFoodsHighlight: [{ type: String }],
    generalGuidanceNote: { type: String, required: true },
    professionalReferralNote: { type: String, required: true },
    generatedByModel: { type: String, default: '' },
  },
  {
    timestamps: true,
  }
);

export const NutritionPlan = mongoose.model('NutritionPlan', nutritionPlanSchema);
