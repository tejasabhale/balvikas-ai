import mongoose from 'mongoose';

const childSchema = new mongoose.Schema(
  {
    childCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Child name is required'],
      trim: true,
      maxlength: 120,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    ageDisplay: {
      type: String,
      trim: true,
      default: '',
    },
    gender: {
      type: String,
      enum: ['Female', 'Male', 'Other', 'Unknown'],
      default: 'Unknown',
    },
    bloodGroup: {
      type: String,
      trim: true,
      default: '',
    },
    centerId: {
      type: String,
      trim: true,
      default: 'AWC-01',
    },
    dietaryRestrictions: {
      type: String,
      trim: true,
      default: '',
    },
    followUpRequired: {
      type: Boolean,
      default: false,
    },
    followUpReason: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Child = mongoose.model('Child', childSchema);
