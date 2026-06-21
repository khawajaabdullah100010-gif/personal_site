import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true, maxlength: 100 },
    email:       { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone:       { type: String, trim: true, maxlength: 30, default: '' },
    budget:      { type: String, trim: true, maxlength: 20, default: '' },
    message:     { type: String, required: true, trim: true, maxlength: 2000 },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Contact = mongoose.model('Contact', contactSchema);
