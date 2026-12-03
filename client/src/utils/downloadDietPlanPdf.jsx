import { pdf } from '@react-pdf/renderer';
import { apiService } from '../api/client.js';
import ChildDietPlanPDF from '../components/ChildDietPlanPDF.jsx';

export function sanitizeChildNameForFilename(name) {
  const cleaned = String(name || 'Child')
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_');
  return cleaned || 'Child';
}

export async function downloadDietPlanPdf(childId) {
  if (!childId) {
    throw new Error('No child selected.');
  }

  const [childRes, nutritionRes] = await Promise.all([
    apiService.getChild(childId),
    apiService.getNutrition(childId),
  ]);

  const child = childRes?.child;
  const plan = nutritionRes?.nutritionPlan;

  const hasMeals =
    plan &&
    ((Array.isArray(plan.breakfast) && plan.breakfast.length > 0) ||
      (Array.isArray(plan.lunch) && plan.lunch.length > 0) ||
      (Array.isArray(plan.eveningSnacks) && plan.eveningSnacks.length > 0) ||
      (Array.isArray(plan.dinner) && plan.dinner.length > 0));

  if (!plan || !hasMeals) {
    const err = new Error(
      'No nutrition plan exists for this child yet. Please generate a meal plan on the Nutrition Guidance page first.'
    );
    err.code = 'NO_NUTRITION_PLAN';
    throw err;
  }

  const blob = await pdf(<ChildDietPlanPDF child={child} plan={plan} />).toBlob();
  const dateStr = new Date().toISOString().split('T')[0];
  const safeName = sanitizeChildNameForFilename(child?.name);
  const filename = `BalvikasAI_DietPlan_${safeName}_${dateStr}.pdf`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { filename };
}
