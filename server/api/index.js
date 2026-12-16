const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: [
    'capacitor://localhost',
    'ionic://localhost',
    'http://localhost',
    'http://localhost:3000',
    'https://nomadly.com',
    'https://www.nomadly.com'
  ],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Authorization', 'Content-Type']
}));
app.use(express.json());

// Supabase client
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Memory store for jobs
const jobs = new Map();

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const jobId = req.jobId; // Set in middleware
    const dir = path.join(__dirname, '..', 'jobs', jobId, 'images');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB max par fichier
});

// Auth Middleware
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = authHeader.split(' ')[1];
  if (token !== process.env.API_SECRET_KEY) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
};

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/v1/scan/process', authMiddleware, (req, res, next) => {
  const jobId = uuidv4();
  req.jobId = jobId; // Pass to multer
  next();
}, upload.array('images'), (req, res) => {
  const jobId = req.jobId;
  
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No images provided' });
  }

  console.log(`📦 [${jobId}] Received ${req.files.length} images`);
  
  jobs.set(jobId, { status: 'queued', progress: 0, url: null, error: null });
  
  // Respond immediately
  res.json({ jobId, status: 'queued' });
  
  // Process in background
  processJob(jobId);
});

app.get('/api/v1/scan/status/:jobId', authMiddleware, (req, res) => {
  const job = jobs.get(req.params.jobId);
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }
  res.json(job);
});

async function processJob(jobId) {
  const jobDir = path.join(__dirname, '..', 'jobs', jobId);
  const imagesDir = path.join(jobDir, 'images');
  const outputDir = path.join(jobDir, 'output');
  
  fs.mkdirSync(outputDir, { recursive: true });
  
  jobs.set(jobId, { status: 'processing', progress: 0, url: null, error: null });
  console.log(`🚀 [${jobId}] Starting process_scan.py`);

  const pyScript = path.join(__dirname, 'process_scan.py');
  const pythonProcess = spawn('python3', [pyScript, imagesDir, outputDir]);
  
  pythonProcess.stdout.on('data', (data) => {
    const lines = data.toString().split('\n');
    for (const line of lines) {
      if (line.startsWith('PROGRESS:')) {
        const progress = parseInt(line.replace('PROGRESS:', '').trim(), 10);
        if (!isNaN(progress)) {
          const job = jobs.get(jobId);
          if (job) {
             job.progress = progress;
             jobs.set(jobId, job);
          }
        }
      } else if (line.startsWith('SUCCESS:')) {
        // Handled in close event
      } else if (line.trim() !== '') {
         console.log(`ℹ️ [${jobId}] ${line.trim()}`);
      }
    }
  });

  pythonProcess.stderr.on('data', (data) => {
    console.error(`⚠️ [${jobId}] py_stderr: ${data}`);
  });

  pythonProcess.on('close', async (code) => {
    console.log(`🏁 [${jobId}] Process exited with code ${code}`);
    
    if (code !== 0) {
      jobs.set(jobId, { status: 'error', progress: jobs.get(jobId).progress, url: null, error: 'Python process failed' });
      return;
    }
    
    const glbPath = path.join(outputDir, 'model.glb');
    if (!fs.existsSync(glbPath)) {
       jobs.set(jobId, { status: 'error', progress: 100, url: null, error: 'Output GLB not found' });
       return;
    }

    try {
      console.log(`☁️ [${jobId}] Uploading to Supabase...`);
      const fileBuffer = fs.readFileSync(glbPath);
      const destination = `scans/${jobId}/model.glb`;
      
      const { data, error } = await supabase.storage
        .from('virtual-tours')
        .upload(destination, fileBuffer, {
          contentType: 'model/gltf-binary',
          upsert: true
        });
        
      if (error) throw error;
      
      const { data: publicUrlData } = supabase.storage
        .from('virtual-tours')
        .getPublicUrl(destination);
        
      const publicUrl = publicUrlData.publicUrl;
      console.log(`✅ [${jobId}] Uploaded successfully: ${publicUrl}`);
      
      jobs.set(jobId, { status: 'done', progress: 100, url: publicUrl, error: null });
      
      // Cleanup
      console.log(`🧹 [${jobId}] Cleaning up files...`);
      fs.rmSync(jobDir, { recursive: true, force: true });
      
    } catch (err) {
      console.error(`❌ [${jobId}] Upload error:`, err);
      jobs.set(jobId, { status: 'error', progress: 100, url: null, error: err.message });
    }
  });
}

app.listen(PORT, () => {
  console.log(`🚀 LiDAR API running on port ${PORT}`);
});
