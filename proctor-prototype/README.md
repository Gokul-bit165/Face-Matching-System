# 🎓 AI Proctor - Face Matching System

A complete prototype system for AI proctoring with real-time face-matching verification using **React** frontend and **Python FastAPI** backend.

## 📁 Project Structure

```
proctor-prototype/
├─ backend/
│   ├─ main.py                 # FastAPI server with endpoints
│   ├─ face_utils.py          # Face detection and embedding utilities
│   ├─ requirements.txt       # Python dependencies
│   └─ stored_embeddings/     # Storage for face embeddings
└─ frontend/
    ├─ src/
    │  ├─ App.jsx             # Main React component
    │  ├─ App.css             # Styling for main app
    │  ├─ faceCapture.js      # Webcam capture utilities
    │  ├─ websocket.js        # API communication (REST)
    │  ├─ adminViewer.jsx     # Admin dashboard component
    │  ├─ adminViewer.css     # Admin dashboard styling
    │  ├─ index.js            # React entry point
    │  └─ index.css           # Global styles
    ├─ public/
    │  └─ index.html          # HTML template
    └─ package.json           # Node dependencies
```

## ✨ Features

### Backend
- FastAPI REST API server
- Face embedding extraction using **InsightFace**
- Reference face storage as `.npy` files
- Cosine distance-based face matching
- Verification logging with JSON output
- Endpoints:
  - `POST /save-reference` - Store user reference face
  - `POST /verify` - Verify live frame against reference
  - `GET /logs/{date}` - Retrieve verification logs
  - `GET /health` - API health check

### Frontend
- React-based web interface
- Real-time webcam access
- Automatic face verification every 5 seconds
- Manual verification option
- Live results display
- Admin dashboard for viewing logs
- Beautiful gradient UI with responsive design

## 🚀 Setup & Installation

### Backend Setup

1. **Navigate to backend directory:**
   ```powershell
   cd backend
   ```

2. **Create virtual environment (recommended):**
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate
   ```

3. **Install dependencies:**
   ```powershell
   pip install -r requirements.txt
   ```

4. **Run the FastAPI server:**
   ```powershell
   uvicorn main:app --reload
   ```

   The backend will start at: `http://localhost:8000`
   
   API documentation available at: `http://localhost:8000/docs`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```powershell
   cd frontend
   ```

2. **Install dependencies:**
   ```powershell
   npm install
   ```

3. **Start the React development server:**
   ```powershell
   npm start
   ```

   The frontend will open at: `http://localhost:3000`

## 📖 Usage Instructions

### Step 1: Start Both Servers
- Start backend server (port 8000)
- Start frontend server (port 3000)
- Ensure both are running simultaneously

### Step 2: Capture Reference Face
1. Click **"Start Webcam"** button
2. Allow camera access when prompted
3. Position your face clearly in the frame
4. Click **"Capture Reference"** button
5. Wait for confirmation message

### Step 3: Start Testing
1. Click **"Start Test"** button
2. System will verify your face every 5 seconds automatically
3. View real-time results in the right panel
4. Green results = Face matches ✅
5. Red results = Face doesn't match ❌

### Step 4: View Admin Dashboard
1. Click **"Admin Dashboard"** button
2. Select date to view logs
3. Click **"Fetch Logs"** to retrieve verification history
4. View statistics and detailed log entries

## 🔧 Technical Details

### Face Matching Algorithm
- **Model:** InsightFace (buffalo_l)
- **Embedding Size:** 512 dimensions
- **Similarity Metric:** Cosine distance
- **Match Threshold:** 0.4 (configurable in `face_utils.py`)
- **Lower distance = More similar faces**

### API Endpoints

#### POST `/save-reference`
Upload reference face image
- **Input:** Image file (multipart/form-data)
- **Output:** Success status and embedding info

#### POST `/verify`
Verify face against reference
- **Input:** Image file (multipart/form-data)
- **Output:** Match status, distance, message

#### GET `/logs/{date}`
Retrieve logs for specific date
- **Input:** Date in YYYYMMDD format
- **Output:** Array of verification log entries

#### GET `/health`
Check API health status
- **Output:** Health status and timestamp

### Dependencies

**Backend:**
- fastapi - Web framework
- uvicorn - ASGI server
- insightface - Face recognition
- opencv-python - Image processing
- numpy - Numerical operations
- python-multipart - File upload support
- onnxruntime - Model inference

**Frontend:**
- react - UI framework
- react-dom - React DOM rendering
- react-scripts - Build tools
- axios - HTTP client

## 🎨 UI Features

- **Gradient Design:** Modern purple gradient theme
- **Real-time Status:** Live updates on verification status
- **Auto-scroll Results:** Latest results appear at top
- **Responsive Layout:** Works on desktop and tablets
- **Color-coded Results:** Green for match, red for no match
- **Admin Analytics:** Statistics dashboard with log viewer

## 📊 Verification Logs

Logs are stored in `backend/verification_logs/` directory as JSON files:
- Format: `verification_log_YYYYMMDD.json`
- Each log entry contains:
  - Timestamp
  - User ID
  - Match result (true/false)
  - Distance value
  - Threshold used

## 🛠️ Customization

### Adjust Match Threshold
Edit `backend/face_utils.py`, line ~60:
```python
threshold = 0.4  # Lower = stricter matching
```

### Change Verification Interval
Edit `frontend/src/App.jsx`, line ~172:
```javascript
}, 5000);  // 5000ms = 5 seconds
```

### Modify API URL
Edit `frontend/src/websocket.js`, line ~6:
```javascript
const API_BASE_URL = 'http://localhost:8000';
```

## ⚠️ Important Notes

1. **Camera Permissions:** Browser will request camera access - must allow
2. **HTTPS Required:** Some browsers require HTTPS for camera access in production
3. **Face Detection:** Ensure face is clearly visible and well-lit
4. **Single Face Only:** System detects only the first face in frame
5. **Backend First:** Always start backend before frontend

## 🐛 Troubleshooting

### Backend Issues
- **Import Error:** Ensure all packages installed: `pip install -r requirements.txt`
- **Model Download:** First run downloads InsightFace model (~100MB)
- **Port Conflict:** Change port in `main.py`: `uvicorn.run(app, port=8001)`

### Frontend Issues
- **Camera Access Denied:** Check browser permissions in settings
- **API Offline:** Verify backend is running on port 8000
- **CORS Error:** Backend already configured for CORS, check firewall
- **Build Errors:** Delete `node_modules` and run `npm install` again

### Face Detection Issues
- **No Face Detected:** Improve lighting, move closer to camera
- **False Negatives:** Adjust threshold in `face_utils.py`
- **Slow Performance:** Use GPU version of onnxruntime if available

## 📝 Development Notes

- **Production Deployment:** Change CORS origins in `main.py` to specific domains
- **Security:** Implement user authentication and authorization
- **Scalability:** Consider using Redis for embedding storage
- **Multi-user:** Extend system to support multiple user IDs
- **Database:** Add PostgreSQL/MongoDB for log storage

## 🎯 Future Enhancements

- [ ] WebSocket support for real-time streaming
- [ ] Multi-face detection and tracking
- [ ] Liveness detection (blink detection)
- [ ] Screen activity monitoring
- [ ] Audio analysis for speech detection
- [ ] Export logs to CSV/PDF
- [ ] Email alerts for suspicious activity
- [ ] Mobile app support
- [ ] GPU acceleration
- [ ] Docker containerization

## 📄 License

This is a prototype system for educational and demonstration purposes.

## 🤝 Support

For issues or questions:
1. Check troubleshooting section above
2. Review browser console for errors
3. Check backend terminal for error logs
4. Verify all dependencies are installed correctly

---

**Built with ❤️ using React + FastAPI + InsightFace**
