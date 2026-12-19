import mongoose from 'mongoose';
import { STATUSES } from '../shared/statuses.js';

const schema = new mongoose.Schema({
  company: { type: String, required: true, trim: true, maxlength: 80 },
  role: { type: String, required: true, trim: true, maxlength: 100 },
  status: { type: String, required: true, enum: STATUSES },
  notes: { type: String, maxlength: 400, default: '' },
}, { timestamps: true, versionKey: false });

export async function connectRepository(uri) {
  const connection = await mongoose.createConnection(uri, { serverSelectionTimeoutMS: 5000 }).asPromise();
  const Application = connection.model('Application', schema);
  return {
    list: () => Application.find().sort({ createdAt: -1, _id: -1 }).lean(),
    create: (data) => Application.create(data),
    update: (id, data) => Application.findByIdAndUpdate(id, { $set: data }, {
      new: true, runValidators: true,
    }).lean(),
    remove: async (id) => (await Application.deleteOne({ _id: id })).deletedCount === 1,
    close: () => connection.close(),
  };
}
