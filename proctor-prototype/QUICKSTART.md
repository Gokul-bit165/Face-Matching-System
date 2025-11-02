# Quick Start Guide - AI Proctor

## Windows Quick Setup

### Option 1: Using PowerShell Script
```powershell
cd proctor-prototype
.\setup.ps1
```

### Option 2: Manual Setup

**Terminal 1 - Backend:**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate
pip install -r requirements.txt
uvicorn main:app --reload
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm install
npm start
```

## Access URLs

- **Frontend App:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **API Docs:** http://localhost:8000/docs

## First Use

1. Allow camera permissions in browser
2. Click "Start Webcam"
3. Click "Capture Reference" to save your face
4. Click "Start Test" for automatic verification
5. View results in real-time

## Troubleshooting

### Backend won't start
- Ensure Python 3.8+ installed
- Run: `pip install --upgrade pip`
- Try: `python -m pip install -r requirements.txt`

### Frontend won't start
- Ensure Node.js 14+ installed
- Delete `node_modules` folder
- Run: `npm install` again

### Camera not working
- Check browser permissions (usually in address bar)
- Use Chrome or Edge (recommended)
- Ensure no other app is using the camera

## Need Help?

Check the main README.md for detailed documentation.
