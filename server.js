const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const events = require('events');

// Initializes express app and event emitter
const app = express();
const eventEmitter = new events.EventEmitter();
const port = 5500;

//Create 'logAnalysis' directory if it doesn't exist 
const logDir = path.join(__dirname,'logAnalysis');

if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}


// Multer storage configuration for file upload 
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, logDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    //cb(null, Date.now() + '-' + file.originalname);
    cb(null,`log_${timestamp}.log`);
  }
});
const upload = multer({ storage });

//Function to analyze log file 
function analyzeLogfile(filePath) {
    const logData = fs.readFileSync(filePath, 'utf-8');
    let infoCount=0, debugCount=0, errorCount=0; 

// Count ocurrences of each event type
infoCount = (logData.match(/\[INFO\]/g) || []).length;
debugCount = (logData.match(/\[DEBUG\]/g) || []).length;
errorCount = (logData.match(/\[ERROR\]/g) || []).length;

// Display results
console.log(`Total "INFO" event - ${infoCount} `);
console.log(`Total "DEBUG" event - ${debugCount} `);
console.log(`Total "ERROR" event - ${errorCount} `);

// Emit event to notify that analysis is complete
eventEmitter.emit(`logAnalysisCompleted`);

}

// Event listener for log analysis completion
eventEmitter.on('logAnalysisCompleted', () => {
  console.log('Log analysis completed successfully');
  //console.log('Summary:', result);
});

// Server static files from 'public' folder (optional for HTML upload for)
app.use(express.static(path.join(__dirname,'public')));

//Handle files upload and analysis
app.post('/upload', upload.single('logFile'), (req,res) => {
    const file = req.file;

    // Validate file type (only .log files)
    if (file && path.extname(file.originalname) == '.log') {
        // Analyze the upload file
        analyzeLogfile(file.path);

        // Respond to client
        res.status(200).send('File uploaded and analysis is in progess!');

    }
    else{
        res.status(400).send('Invalid file type. Only .lg files are allowed.');
    }
});

// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

