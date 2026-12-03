import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import { getDashboardStats } from '../controllers/dashboardController.js';
import {
  listChildren,
  createChild,
  getChildById,
  updateChild,
  deleteChild,
  seedDemoDataset,
} from '../controllers/childController.js';
import { addMeasurement, getMeasurements } from '../controllers/measurementController.js';
import { analyzeRecord } from '../controllers/recordController.js';
import { getChildNutrition, generateChildNutrition } from '../controllers/nutritionController.js';
import { uploadRecordMiddleware } from '../middleware/upload.js';

const router = Router();

// Health & Dashboard
router.get('/health', getHealth);
router.get('/dashboard', getDashboardStats);

// Children
router.get('/children', listChildren);
router.post('/children', createChild);
router.post('/children/seed-demo', seedDemoDataset);
router.get('/children/:id', getChildById);
router.put('/children/:id', updateChild);
router.delete('/children/:id', deleteChild);

// Measurements
router.post('/children/:id/measurements', addMeasurement);
router.get('/children/:id/measurements', getMeasurements);

// AI Record Scanner
router.post('/records/analyze', uploadRecordMiddleware.single('document'), analyzeRecord);

// Nutrition Guidance
router.get('/children/:id/nutrition', getChildNutrition);
router.post('/children/:id/nutrition', generateChildNutrition);

export default router;
