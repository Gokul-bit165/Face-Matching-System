# 🐍 Running with Conda Base Environment

## Quick Start with Conda

### Step 1: Activate Conda Base Environment

Open PowerShell and run:

```powershell
conda activate base
```

### Step 2: Install Backend Dependencies

```powershell
cd c:\Users\gokul\face-macthing\proctor-prototype\backend
pip install -r requirements.txt
```

### Step 3: Run Backend Server

While still in the backend folder with conda base activated:

```powershell
uvicorn main:app --reload
```

**Backend will start at:** `http://localhost:8000`

Keep this terminal open!

---

## Step 4: Install Frontend Dependencies

Open a **NEW** PowerShell terminal:

```powershell
cd c:\Users\gokul\face-macthing\proctor-prototype\frontend
npm install
```

### Step 5: Run Frontend Server

```powershell
npm start
```

**Frontend will open at:** `http://localhost:3000`

---

## 🚀 Complete Commands Summary

### Terminal 1 (Backend with Conda):
```powershell
conda activate base
cd c:\Users\gokul\face-macthing\proctor-prototype\backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Terminal 2 (Frontend):
```powershell
cd c:\Users\gokul\face-macthing\proctor-prototype\frontend
npm install
npm start
```

---

## 📝 Important Notes

### ✅ Using Conda Base
- **No need to create venv** - Use your existing conda base environment
- All Python packages will install in conda base
- Make sure conda is in your PATH

### ⚠️ If Backend Dependencies Fail
Try installing with conda first, then pip for remaining packages:

```powershell
conda activate base
conda install numpy opencv -y
pip install fastapi uvicorn insightface python-multipart onnxruntime
```

### 🔍 Check Conda Installation
```powershell
conda --version
conda info --envs
```

---

## 🎯 One-Time Setup (First Run Only)

```powershell
# Terminal 1: Backend Setup
conda activate base
cd c:\Users\gokul\face-macthing\proctor-prototype\backend
pip install -r requirements.txt
uvicorn main:app --reload

# Terminal 2: Frontend Setup (New Terminal)
cd c:\Users\gokul\face-macthing\proctor-prototype\frontend
npm install
npm start
```

---

## 🔄 Daily Usage (After Setup)

### Quick Start:

**Terminal 1:**
```powershell
conda activate base
cd c:\Users\gokul\face-macthing\proctor-prototype\backend
uvicorn main:app --reload
```

**Terminal 2:**
```powershell
cd c:\Users\gokul\face-macthing\proctor-prototype\frontend
npm start
```

---

## 🐛 Troubleshooting

### Issue: "conda not recognized"
**Solution:** Add conda to PATH or use Anaconda Prompt

### Issue: "No module named 'insightface'"
**Solution:**
```powershell
conda activate base
pip install insightface onnxruntime
```

### Issue: Backend port already in use
**Solution:**
```powershell
# Use different port
uvicorn main:app --reload --port 8001

# Then update frontend/src/websocket.js:
# Change: const API_BASE_URL = 'http://localhost:8001';
```

---

## 🎨 Step-by-Step Visual Guide

### 1️⃣ Open PowerShell
```
Windows Key → Type "PowerShell" → Open
```

### 2️⃣ Activate Conda
```powershell
PS C:\Users\gokul> conda activate base
(base) PS C:\Users\gokul>  # Notice (base) prefix
```

### 3️⃣ Navigate and Install Backend
```powershell
(base) PS C:\Users\gokul> cd face-macthing\proctor-prototype\backend
(base) PS ...\backend> pip install -r requirements.txt
```

### 4️⃣ Start Backend
```powershell
(base) PS ...\backend> uvicorn main:app --reload
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

### 5️⃣ Open NEW PowerShell for Frontend
```
Windows Key → Type "PowerShell" → Open (New Window)
```

### 6️⃣ Install and Start Frontend
```powershell
PS C:\Users\gokul> cd face-macthing\proctor-prototype\frontend
PS ...\frontend> npm install
PS ...\frontend> npm start
```

### 7️⃣ Browser Opens Automatically
```
http://localhost:3000 → AI Proctor Interface
```

---

## ✅ Verification Checklist

After starting both servers:

- [ ] Backend terminal shows: "Application startup complete"
- [ ] Frontend opens in browser automatically
- [ ] Browser shows: "API Status: 🟢 Online"
- [ ] No error messages in either terminal
- [ ] Can click "Start Webcam" button

---

## 🎯 Expected Terminal Output

### Backend Terminal (with conda base):
```
(base) PS ...\backend> uvicorn main:app --reload
INFO:     Will watch for changes in these directories: [...]
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [12345] using StatReload
INFO:     Started server process [67890]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

### Frontend Terminal:
```
PS ...\frontend> npm start
Compiled successfully!

You can now view proctor-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.1.x:3000

webpack compiled with 0 errors
```

---

## 💡 Pro Tips

### Keep Backend Running
- Don't close backend terminal while using the app
- Backend logs show verification requests in real-time

### Hot Reload
- Backend: Auto-reloads when you edit Python files
- Frontend: Auto-reloads when you edit React files

### Stop Servers
- Press `Ctrl+C` in each terminal
- Or just close the terminal windows

---

## 🚀 All Set!

You're now running the AI Proctor with conda base environment!

**Access the app:** http://localhost:3000

**Next steps:**
1. Allow camera permissions
2. Capture reference face
3. Start test
4. Watch real-time verification!

---

**Need more help?** Check the main README.md or QUICKSTART.md
