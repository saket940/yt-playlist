const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const { exec } = require('child_process');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(bodyParser.json());

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Handle playlist submission
app.post('/api/download', (req, res) => {
    const { playlistUrl } = req.body;

    if (!playlistUrl) {
        return res.status(400).json({ error: 'Missing playlist URL' });
    }

    // Validate URL format
    if (!playlistUrl.includes('youtube.com/playlist') && !playlistUrl.includes('youtube.com/watch?v=')) {
        return res.status(400).json({ error: 'Please provide a valid YouTube playlist URL' });
    }

    console.log(`Starting download for playlist: ${playlistUrl}`);

    
    const pythonScript = path.join(__dirname, 'download.py');
    fs.writeFile("a.txt",playlistUrl,()=>{
        console.log(playlistUrl)
    })
    const command = `python "${pythonScript}"`;

    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error('Python script error:', error);
            console.error('stderr:', stderr);
            
            // Check if it's a common error
            if (stderr && stderr.includes('403')) {
                return res.status(500).json({
                    error: 'YouTube blocked the download (403 Forbidden). This is common with some videos. Try again later or use a different playlist.'
                });
            }
            
            return res.status(500).json({
                error: 'Failed to download videos. Please check if Python and required packages are installed.'
            });
        }

        console.log('Python script output:', stdout);
        
        // Check if any videos were actually downloaded
        if (stdout && stdout.includes('0/') && stdout.includes('videos downloaded successfully')) {
            return res.json({
                message: 'Download attempted but no videos were successfully downloaded. This might be due to YouTube restrictions or unavailable videos.',
                output: stdout
            });
        }
        
        return res.json({
            message: 'Download completed! Check the uploads folder for downloaded videos.',
            output: stdout
        });
    });
});

// Get list of downloaded videos
app.get('/api/videos', (req, res) => {
    try {
        const files = fs.readdirSync(uploadsDir);
        const videoFiles = files.filter(file => {
            const ext = path.extname(file).toLowerCase();
            return ['.mp4', '.webm', '.mkv', '.avi', '.mov'].includes(ext);
        });

        const videos = videoFiles.map(file => ({
            name: file,
            path: `/uploads/${file}`,
            size: fs.statSync(path.join(uploadsDir, file)).size
        }));

        res.json({ videos });
    } catch (error) {
        res.status(500).json({ error: 'Failed to read videos directory' });
    }
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📁 Videos will be saved to: ${uploadsDir}`);
    console.log(`⚠️  Make sure you have Python, pytube, and yt-dlp installed!`);
});