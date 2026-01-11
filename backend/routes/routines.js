const express = require('express');
const router = express.Router();
const Routine = require('../models/Routine');
const auth = require('../middleware/auth');

// Get all routines for user
router.get('/', auth, async (req, res) => {
  try {
    const routines = await Routine.find({ user: req.userId });
    res.json(routines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add a new routine
router.post('/', auth, async (req, res) => {
  try {
    const { title, goal } = req.body;
    const routine = new Routine({ 
      user: req.userId, 
      title,
      goal: goal || 30
    });
    await routine.save();
    res.status(201).json(routine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const User = require('../models/User'); // Import User model

// Toggle routine completion for a SPECIFIC DATE
router.patch('/:id/toggle', auth, async (req, res) => {
  try {
    const { date } = req.body; // Expecting YYYY-MM-DD
    if (!date) return res.status(400).json({ message: 'Date is required' });

    const routine = await Routine.findOne({ _id: req.params.id, user: req.userId });
    if (!routine) return res.status(404).json({ message: 'Routine not found' });

    const user = await User.findById(req.userId);
    let xpGained = 0;
    let levelUp = false;

    const index = routine.completions.indexOf(date);
    if (index > -1) {
      // Remove (uncheck) - Optional: deduct XP? For now, we won't punish.
      routine.completions.splice(index, 1);
    } else {
      // Add (check) - Award XP
      routine.completions.push(date);
      
      // RPG Logic
      xpGained = 10;
      user.stats.xp += xpGained;
      user.stats.totalCompletions += 1;

      // Level Up Logic: Level * 100 XP required for next level
      const xpToNextLevel = user.stats.level * 100;
      if (user.stats.xp >= xpToNextLevel) {
        user.stats.level += 1;
        user.stats.xp -= xpToNextLevel; // Carry over surplus XP? Or reset? Let's carry over relative to tier
        // Simplified: user.stats.xp = 0; // Or keep accumulating? 
        // Let's use cumulative for simplicity in this MVP iteration? 
        // Actually, "xp >= level * 100" implies a curve. 
        // Let's do: XP resets to 0 (or carry over surplus) on level up.
        // Current implementation: Carry over surplus.
        levelUp = true;
      }
      await user.save();
    }

    await routine.save();
    
    // Return routine AND user stats
    res.json({ 
      routine, 
      userStats: user ? user.stats : null,
      levelUp,
      xpGained 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update routine (title/goal)
router.patch('/:id', auth, async (req, res) => {
  try {
    const { title, goal } = req.body;
    const routine = await Routine.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: { title, goal } },
      { new: true }
    );
    res.json(routine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete routine
router.delete('/:id', auth, async (req, res) => {
  try {
    await Routine.findOneAndDelete({ _id: req.params.id, user: req.userId });
    res.json({ message: 'Routine deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
