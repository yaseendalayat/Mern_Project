import mongoose from 'mongoose';

const listItemSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  notes: {
    type: String,
    trim: true
  }
});

const listSchema = new mongoose.Schema({
  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agent',
    required: true
  },
  items: [listItemSchema],
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

const List = mongoose.model('List', listSchema);

export default List;