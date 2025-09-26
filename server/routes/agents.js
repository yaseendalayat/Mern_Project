import express from 'express';
import Agent from '../models/Agent.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get all agents (for admin) or sub-agents (for agent)
router.get('/', auth, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'admin') {
      query = { role: 'agent', parentAgent: null };
    } else if (req.user.role === 'agent') {
      query = { parentAgent: req.user.id };
    }
    
    const agents = await Agent.find(query).select('-password');
    res.json(agents);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create a new agent/sub-agent
router.post('/', auth, async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body;
    
    // Check if agent already exists
    const existingAgent = await Agent.findOne({ email });
    if (existingAgent) {
      return res.status(400).json({ message: 'Agent with this email already exists' });
    }
    
    // Create new agent
    const agent = new Agent({
      name,
      email,
      mobile,
      password,
      role: req.user.role === 'admin' ? 'agent' : 'subagent',
      parentAgent: req.user.role === 'admin' ? null : req.user.id
    });
    
    await agent.save();
    
    res.status(201).json({
      message: 'Agent created successfully',
      agent: {
        id: agent._id,
        name: agent.name,
        email: agent.email,
        mobile: agent.mobile,
        role: agent.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Agent login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const agent = await Agent.findOne({ email });
    if (!agent) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const isMatch = await agent.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: agent._id, email: agent.email, role: agent.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );
    
    res.json({
      message: 'Login successful',
      token,
      agent: {
        id: agent._id,
        name: agent.name,
        email: agent.email,
        role: agent.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get agent by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id)
      .select('-password')
      .populate('parentAgent', 'name email');
    
    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }
    
    res.json(agent);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update agent
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, email, mobile } = req.body;
    
    // Find and update agent
    const agent = await Agent.findByIdAndUpdate(
      req.params.id,
      { name, email, mobile },
      { new: true }
    ).select('-password');
    
    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }
    
    res.json({
      message: 'Agent updated successfully',
      agent
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete agent
router.delete('/:id', auth, async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);
    
    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }
    
    // Check if user has permission to delete
    if (req.user.role === 'agent' && agent.parentAgent.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    // Delete agent and all their sub-agents
    await Agent.deleteMany({ 
      $or: [
        { _id: agent._id },
        { parentAgent: agent._id }
      ]
    });
    
    res.json({ message: 'Agent and associated sub-agents deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;