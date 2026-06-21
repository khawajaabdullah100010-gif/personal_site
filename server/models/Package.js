import mongoose from 'mongoose';

const packageSchema = new mongoose.Schema(
  {
    id:          { type: String, required: true, unique: true },
    name:        { type: String, required: true },
    price:       { type: Number, required: true },
    period:      { type: String, required: true },
    description: { type: String, required: true },
    features:    { type: [String], default: [] },
    featured:    { type: Boolean, default: false },
    badge:       { type: String, default: null },
    sortOrder:   { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Package = mongoose.model('Package', packageSchema);
