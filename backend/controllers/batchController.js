const Batch = require('../models/Batch');
const Student = require('../models/Student');

const getBatches = async (req, res) => {
  try {
    const batches = await Batch.find().populate('teacher', 'name email').sort({ createdAt: -1 });

    const batchesWithCount = await Promise.all(
      batches.map(async (batch) => {
        const studentCount = await Student.countDocuments({ batch: batch._id, status: 'Active' });
        return {
          ...batch.toObject(),
          studentCount
        };
      })
    );

    res.json(batchesWithCount);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBatchById = async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id).populate('teacher', 'name email');
    if (!batch) {
      return res.status(404).json({ message: 'Batch not found' });
    }

    const students = await Student.find({ batch: batch._id });
    res.json({ batch, students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createBatch = async (req, res) => {
  try {
    const { batchName, className, startTime, cutoffTime, days, teacher } = req.body;

    const batch = await Batch.create({
      batchName,
      className,
      startTime,
      cutoffTime,
      days: days && days.length > 0 ? days : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      teacher: teacher || null
    });

    res.status(201).json(batch);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateBatch = async (req, res) => {
  try {
    const updatedBatch = await Batch.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('teacher', 'name email');

    if (!updatedBatch) {
      return res.status(404).json({ message: 'Batch not found' });
    }

    res.json(updatedBatch);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteBatch = async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ message: 'Batch not found' });
    }

    const studentCount = await Student.countDocuments({ batch: batch._id });
    if (studentCount > 0) {
      return res.status(400).json({
        message: `Cannot delete batch. There are ${studentCount} students assigned to this batch. Reassign them first.`
      });
    }

    await Batch.findByIdAndDelete(req.params.id);
    res.json({ message: 'Batch deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBatches,
  getBatchById,
  createBatch,
  updateBatch,
  deleteBatch
};
