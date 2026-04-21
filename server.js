const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'database.json');

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve the main HTML file directly from the central server!
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'vvv.html'));
});

// Initialize database file if it does not exist
if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ accounts: [], members: [], tasks: [], notifications: [] }));
}

function readDB() {
    const data = fs.readFileSync(DB_FILE);
    return JSON.parse(data);
}

function writeDB(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// API endpoint to fetch all data
app.get('/api/data', (req, res) => {
    const db = readDB();
    res.json(db);
});

// API endpoint to sync the frontend state directly to AWS
app.post('/api/sync', (req, res) => {
    const { accounts, members, tasks, notifications } = req.body;
    
    // We only merge or update depending on simple overwrite logic to keep it simple for now
    const db = readDB();
    
    // Simple sync algorithm: Client state overwrites server state if client sends data. 
    // For a multi-client production app, this would be more complex, but this handles basic sync.
    if (accounts) db.accounts = accounts;
    if (members) db.members = members;
    if (tasks) db.tasks = tasks;
    if (notifications) db.notifications = notifications;

    writeDB(db);
    res.json({ success: true });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('');
    console.log('===================================================');
    console.log(` SERVER RUNNING CORRECTLY ON EC2! `);
    console.log(` Port: ${PORT}`);
    console.log(` Access your site via: http://<YOUR_AWS_PUBLIC_IP>:3000`);
    console.log('===================================================');
});
