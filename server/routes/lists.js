import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Papa from 'papaparse';
import xlsx from 'xlsx';
import Agent from '../models/Agent.js';
import List from '../models/List.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Set up multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

// File filter for CSV and Excel files
const fileFilter = (req, file, cb) => {
  const filetypes = /csv|xlsx|xls/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);
  
  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only CSV, XLSX, and XLS files are allowed'));
  }
};

const upload = multer({ 
  storage, 
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Parse CSV file
const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const file = fs.readFileSync(filePath, 'utf8');
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        resolve(results.data);
      },
      error: (error) => {
        reject(error);
      }
    });
  });
};

// Parse Excel file
const parseExcel = (filePath) => {
  const workbook = xlsx.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  return xlsx.utils.sheet_to_json(worksheet);
};

// Distribute lists among agents
const distributeLists = (data, agents) => {
  const agentCount = agents.length;
  const itemsPerAgent = Math.floor(data.length / agentCount);
  const remainder = data.length % agentCount;
  
  const distribution = {};
  
  agents.forEach((agent, index) => {
    const start = index * itemsPerAgent + Math.min(index, remainder);
    const end = start + itemsPerAgent + (index < remainder ? 1 : 0);
    
    distribution[agent._id] = data.slice(start, end).map(item => ({
      firstName: item.FirstName || '',
      phone: item.Phone || '',
      notes: item.Notes || ''
    }));
  });
  
  return distribution;
};

// Upload and distribute lists
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    // Get agents based on user role
    let agents;
    if (req.user.role === 'admin') {
      agents = await Agent.find({ role: 'agent' });
    } else if (req.user.role === 'agent') {
      agents = await Agent.find({ parentAgent: req.user.id });
    }
    
    if (agents.length === 0) {
      return res.status(400).json({ message: 'No agents found to distribute lists' });
    }
    
    // Parse file based on extension
    const filePath = req.file.path;
    const fileExt = path.extname(filePath).toLowerCase();
    
    let data;
    if (fileExt === '.csv') {
      data = await parseCSV(filePath);
    } else if (fileExt === '.xlsx' || fileExt === '.xls') {
      data = parseExcel(filePath);
    } else {
      return res.status(400).json({ message: 'Unsupported file format' });
    }
    
    // Validate data structure
    if (!data.length || !data[0].hasOwnProperty('FirstName') || 
        !data[0].hasOwnProperty('Phone') || !data[0].hasOwnProperty('Notes')) {
      return res.status(400).json({ 
        message: 'Invalid file format. CSV must contain FirstName, Phone, and Notes columns' 
      });
    }
    
    // Distribute lists among agents
    const distribution = distributeLists(data, agents);
    
    // Save distributed lists to database
    const savedLists = [];
    
    for (const [agentId, items] of Object.entries(distribution)) {
      if (items.length > 0) {
        const list = new List({
          agentId,
          items
        });
        
        await list.save();
        savedLists.push({
          agentId,
          listId: list._id,
          itemCount: items.length
        });
      }
    }
    
    // Clean up uploaded file
    fs.unlinkSync(filePath);
    
    res.status(201).json({
      message: 'Lists uploaded and distributed successfully',
      distribution: savedLists
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get lists based on user role and permissions
router.get('/', auth, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'admin') {
      // Admin sees all lists
      query = {};
    } else if (req.user.role === 'agent') {
      // Agent sees their lists and sub-agent lists
      const subAgents = await Agent.find({ parentAgent: req.user.id });
      const subAgentIds = subAgents.map(agent => agent._id);
      query = {
        $or: [
          { agentId: req.user.id },
          { agentId: { $in: subAgentIds } }
        ]
      };
    } else {
      // Sub-agent sees only their lists
      query = { agentId: req.user.id };
    }
    
    const lists = await List.find(query).populate('agentId', 'name email mobile role');
    res.json(lists);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get lists for a specific agent
router.get('/agent/:agentId', auth, async (req, res) => {
  try {
    const lists = await List.find({ agentId: req.params.agentId });
    
    if (!lists.length) {
      return res.status(404).json({ message: 'No lists found for this agent' });
    }
    
    res.json(lists);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;