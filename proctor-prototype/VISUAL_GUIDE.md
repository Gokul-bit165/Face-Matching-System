# 🎬 Visual Usage Guide

## 📸 Step-by-Step Screenshots Guide

### Step 1: Launch Application

**Open PowerShell in project directory:**
```powershell
cd c:\Users\gokul\face-macthing\proctor-prototype
.\start.ps1
```

**Expected Result:**
- Two PowerShell windows will open
- Backend window shows: "INFO: Application startup complete"
- Frontend window will open browser automatically at http://localhost:3000

---

### Step 2: Initial Screen

**You will see:**
- 🎓 AI Proctor title
- API Status indicator (should show 🟢 Online)
- Black video placeholder (📹 Camera Off)
- Control buttons (disabled until webcam starts)

---

### Step 3: Start Webcam

**Click: "📹 Start Webcam" button**

**Browser will prompt:**
```
localhost:3000 wants to use your camera
[Block] [Allow]
```

**Click "Allow"**

**Result:**
- Live video feed appears
- Your face should be visible
- Buttons become enabled
- Status shows: "Webcam ready"

---

### Step 4: Capture Reference Face

**Position yourself:**
- Face centered in frame
- Good lighting
- Look directly at camera

**Click: "📸 Capture Reference" button**

**Expected:**
- Status shows: "Capturing reference face..."
- Then: "Saving reference to backend..."
- Finally: "✅ Reference face saved successfully!"
- Alert popup confirms success

**What happens behind the scenes:**
```
1. Frame captured from webcam
2. Face detected in frame
3. 512-dimension embedding extracted
4. Saved as ref.npy in backend/stored_embeddings/
```

---

### Step 5: Start Automatic Testing

**Click: "🎯 Start Test (Auto-verify every 5s)" button**

**Immediate effects:**
- Button changes to "⏸️ Stop Test"
- Status shows: "🎯 Test started - Verifying every 5 seconds..."
- First verification happens immediately
- Results appear in right panel

**Right Panel Shows:**
```
📊 Verification Results
┌─────────────────────────────┐
│ 10:30:45 AM                 │
│ ✅ MATCH                     │
│ Distance: 0.1234            │
│ Face matches reference      │
└─────────────────────────────┘
```

**Color Coding:**
- Green background = ✅ Match (distance < 0.4)
- Red background = ❌ No Match (distance ≥ 0.4)

---

### Step 6: Understanding Results

**Match Result (Green):**
```
Time: 10:30:45 AM
Status: ✅ MATCH
Distance: 0.1234
Message: Face matches reference
```
**Interpretation:** Same person as reference

**No Match Result (Red):**
```
Time: 10:30:50 AM
Status: ❌ NO MATCH
Distance: 0.5678
Message: Face does not match reference
```
**Interpretation:** Different person or no face detected

**Distance Values:**
- 0.00 - 0.20: Excellent match (same person, similar conditions)
- 0.20 - 0.40: Good match (same person, different angles/lighting)
- 0.40 - 0.60: Poor match (might be different person)
- 0.60+: No match (definitely different person)

---

### Step 7: Admin Dashboard

**Click: "👤 Admin Dashboard" button**

**New View Appears:**
- Date selector (defaults to today)
- "🔍 Fetch Logs" button
- Statistics cards
- Detailed log table

**Statistics Show:**
```
┌─────────────────────┐  ┌─────────────────────┐
│ Total Verifications │  │ Matches             │
│        127          │  │      119 (Green)    │
└─────────────────────┘  └─────────────────────┘

┌─────────────────────┐  ┌─────────────────────┐
│ Mismatches          │  │ Avg Distance        │
│      8 (Red)        │  │      0.2145         │
└─────────────────────┘  └─────────────────────┘
```

**Log Table Shows:**
| # | Timestamp | User ID | Match Status | Distance | Threshold |
|---|-----------|---------|--------------|----------|-----------|
| 1 | 10:30:45  | ref     | ✅ Match     | 0.1234   | 0.4       |
| 2 | 10:30:50  | ref     | ✅ Match     | 0.1456   | 0.4       |
| 3 | 10:30:55  | ref     | ❌ No Match  | 0.5678   | 0.4       |

---

### Step 8: Testing Different Scenarios

**Scenario 1: Same Person (Expected: ✅ Match)**
- Keep looking at camera normally
- Results should show green boxes
- Distance should be < 0.4

**Scenario 2: Different Person (Expected: ❌ No Match)**
- Have someone else sit in front of camera
- Results should show red boxes
- Distance should be > 0.4

**Scenario 3: No Face (Expected: ❌ No Match)**
- Move away from camera
- Cover face
- Results show: "No face detected in frame"
- Distance: 999.0

**Scenario 4: Multiple Angles (Expected: ✅ Match)**
- Turn head slightly left/right
- Should still match if distance < 0.4
- May have slightly higher distance

---

### Step 9: Console Logs

**Open Browser DevTools (F12)**

**Look for messages:**
```
✅ Webcam initialized successfully
📸 Frame captured: 245678 bytes
📤 Saving reference face...
✅ Reference saved: {success: true}
🔍 Verifying face...
✅ Verification result: {match: true, distance: 0.1234}
```

**Backend Terminal Shows:**
```
INFO:     Started server process
INFO:     Application startup complete
No face detected in image (if face not found)
Embedding saved to stored_embeddings/ref.npy
```

---

### Step 10: Stopping the Application

**Stop Test:**
- Click "⏸️ Stop Test" button
- Auto-verification stops
- Results remain visible

**Stop Webcam:**
- Click "🛑 Stop Webcam" button
- Video feed stops
- Camera light turns off

**Stop Servers:**
- Close backend PowerShell window (or Ctrl+C)
- Close frontend PowerShell window (or Ctrl+C)
- Browser tab can be closed

---

## 🎯 Common Visual Indicators

### Status Bar Colors
```
🟢 Green Border: Success/Good news
🔵 Blue Border: Information
🟡 Yellow Border: Warning
🔴 Red Border: Error
```

### Button States
```
Enabled: Full color, clickable
Disabled: Faded/gray, not clickable
Active: Brighter, currently running
```

### Result Cards
```
Green Background: ✅ Face matches
Red Background: ❌ Face doesn't match
Scroll Bar: More than 10 results available
```

---

## 📱 UI Layout

```
┌─────────────────────────────────────────────────────────────────┐
│                   🎓 AI Proctor - Face Matching System          │
│              Real-time face verification for online tests       │
│                    API Status: 🟢 Online                        │
├──────────────────────────────┬──────────────────────────────────┤
│                              │                                  │
│      VIDEO FEED AREA         │    📊 VERIFICATION RESULTS       │
│      (Webcam Stream)         │                                  │
│         640x480              │    [Latest results appear here]  │
│                              │                                  │
├──────────────────────────────┤    Result 1: ✅ Match            │
│  [📹 Start] [📸 Capture]     │    Result 2: ✅ Match            │
│  [🔍 Verify] [👤 Admin]      │    Result 3: ❌ No Match         │
├──────────────────────────────┤    ...                           │
│  [🎯 Start Test (5s Auto)]   │                                  │
├──────────────────────────────┴──────────────────────────────────┤
│  Status: Test started - Verifying every 5 seconds...            │
├─────────────────────────────────────────────────────────────────┤
│  💡 Instructions:                                               │
│  1. Start webcam and allow camera access                        │
│  2. Capture your reference face                                 │
│  3. Start test for automatic verification                       │
│  4. View results in real-time                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎨 Color Scheme

**Primary Colors:**
- Purple Gradient: #667eea → #764ba2
- Success Green: #10b981
- Error Red: #ef4444
- Info Blue: #3b82f6

**Status Colors:**
- Match: Light green background (#ecfdf5)
- No Match: Light red background (#fef2f2)
- Neutral: Light gray (#f3f4f6)

---

## ✨ Animation Effects

**Hover Effects:**
- Buttons lift up (translateY -2px)
- Shadow increases
- Slight color brightening

**Result Cards:**
- Slide in from right
- Fade in animation
- Hover: Slide right slightly

**Status Updates:**
- Fade transition
- Border color change
- Text color change

---

## 📊 Performance Indicators

**Good Performance:**
- Verification completes in < 2 seconds
- Results appear smoothly
- No lag in video feed
- Distance updates every 5 seconds

**Performance Issues:**
- Slow frame capture (check camera)
- Slow verification (backend overloaded)
- Jerky video (CPU/GPU usage high)
- Delayed results (network issue)

---

## 🎯 Success Indicators

**System Working Correctly:**
✅ Green API status
✅ Live video feed
✅ Reference saved successfully
✅ Results appearing every 5 seconds
✅ Distance values < 0.4 for same person
✅ Admin logs accessible

**Need Troubleshooting:**
❌ Red API status
❌ Black video screen
❌ "No face detected" messages
❌ Very high distance values
❌ No results appearing
❌ Console errors (F12)

---

## 💡 Pro Tips

**Better Results:**
1. Good lighting (face front, even lighting)
2. Center face in frame
3. Remove glasses/hats for reference
4. Stay still during reference capture
5. Maintain similar distance from camera

**Troubleshooting:**
1. F12 to open console and check errors
2. Check backend terminal for Python errors
3. Verify webcam works in other apps
4. Clear browser cache if UI issues
5. Restart servers if stuck

---

**This completes the visual guide! Follow these steps for best results. 🎉**
