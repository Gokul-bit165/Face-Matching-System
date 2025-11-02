import React, { useState, useRef, useEffect } from 'react';
import { initWebcam, stopWebcam, captureFrame, checkBrowserSupport } from './faceCapture';
import { saveReference, verifyFace, quickVerifyFace, checkHealth } from './websocket';
import AdminViewer from './adminViewer';
import './App.css';

function App() {
  const [view, setView] = useState('proctor'); // 'proctor' or 'admin'
  const [webcamActive, setWebcamActive] = useState(false);
  const [testRunning, setTestRunning] = useState(false);
  const [referenceSet, setReferenceSet] = useState(false);
  const [verificationResults, setVerificationResults] = useState([]);
  const [currentStatus, setCurrentStatus] = useState('');
  const [apiStatus, setApiStatus] = useState('checking');
  const [userName, setUserName] = useState('');
  const [currentUser, setCurrentUser] = useState('');
  const [uploadMode, setUploadMode] = useState(false);
  const [verifyingUpload, setVerifyingUpload] = useState(false);
  const [batchResults, setBatchResults] = useState([]);
  const [showBatchResults, setShowBatchResults] = useState(false);
  const [quickVerifyMode, setQuickVerifyMode] = useState(false);
  const [quickVerifyResults, setQuickVerifyResults] = useState([]);
  
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);
  const fileInputRef = useRef(null);
  const verifyFileInputRef = useRef(null);
  const quickVerifyInputRef = useRef(null);

  // Check API health on mount
  useEffect(() => {
    checkAPIHealth();
    // Recheck every 10 seconds
    const healthInterval = setInterval(checkAPIHealth, 10000);
    return () => clearInterval(healthInterval);
  }, []);

  const checkAPIHealth = async () => {
    try {
      const response = await checkHealth();
      setApiStatus('online');
      console.log('✅ Backend API is online:', response);
    } catch (error) {
      setApiStatus('offline');
      console.error('❌ Backend API is offline:', error.message);
      // Retry after 2 seconds
      setTimeout(checkAPIHealth, 2000);
    }
  };

  // Check browser support
  useEffect(() => {
    if (!checkBrowserSupport()) {
      alert('Your browser does not support required features. Please use a modern browser.');
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        stopWebcam(streamRef.current);
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const handleStartWebcam = async () => {
    try {
      setCurrentStatus('Starting webcam...');
      const stream = await initWebcam(videoRef.current);
      streamRef.current = stream;
      setWebcamActive(true);
      setCurrentStatus('Webcam ready');
    } catch (error) {
      setCurrentStatus(`Error: ${error.message}`);
      alert(error.message);
    }
  };

  const handleStopWebcam = () => {
    if (streamRef.current) {
      stopWebcam(streamRef.current);
      streamRef.current = null;
      setWebcamActive(false);
      setCurrentStatus('Webcam stopped');
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      setTestRunning(false);
    }
  };

  const handleCaptureReference = async () => {
    if (!userName.trim()) {
      alert('Please enter your name first');
      return;
    }

    if (!videoRef.current) {
      alert('Webcam not active');
      return;
    }

    try {
      const userId = userName.trim().toLowerCase().replace(/\s+/g, '_');
      setCurrentStatus('Capturing reference face...');
      const imageBlob = await captureFrame(videoRef.current);
      
      setCurrentStatus('Saving reference to backend...');
      const response = await saveReference(imageBlob, userId);
      
      setReferenceSet(true);
      setCurrentUser(userName);
      setCurrentStatus(`✅ Reference face saved for ${userName}!`);
      alert(`Reference face saved for ${userName}! You can now start the test.`);
      
      console.log('Reference saved:', response);
    } catch (error) {
      setCurrentStatus(`❌ Error: ${error.response?.data?.detail || error.message}`);
      alert(`Failed to save reference: ${error.response?.data?.detail || error.message}`);
    }
  };

  const handleUploadReference = async (event) => {
    if (!userName.trim()) {
      alert('Please enter your name first');
      return;
    }

    const file = event.target.files[0];
    if (!file) return;

    try {
      const userId = userName.trim().toLowerCase().replace(/\s+/g, '_');
      setCurrentStatus('Uploading reference photo...');
      
      const response = await saveReference(file, userId);
      
      setReferenceSet(true);
      setCurrentUser(userName);
      setCurrentStatus(`✅ Reference photo saved for ${userName}!`);
      alert(`Reference photo saved for ${userName}! You can now start the test.`);
      
      console.log('Reference saved:', response);
    } catch (error) {
      setCurrentStatus(`❌ Error: ${error.response?.data?.detail || error.message}`);
      alert(`Failed to save reference: ${error.response?.data?.detail || error.message}`);
    }
  };

  const handleSwitchUser = () => {
    setReferenceSet(false);
    setCurrentUser('');
    setUserName('');
    setVerificationResults([]);
    if (testRunning) {
      handleStopTest();
    }
  };

  const handleUploadForVerification = async (event) => {
    if (!referenceSet) {
      alert('Please capture/upload reference face first');
      return;
    }

    const files = Array.from(event.target.files);
    if (!files || files.length === 0) return;

    try {
      const userId = userName.trim().toLowerCase().replace(/\s+/g, '_');
      setVerifyingUpload(true);
      setBatchResults([]);
      setShowBatchResults(true);
      setCurrentStatus(`🔍 Analyzing ${files.length} photo(s)...`);
      
      const results = [];
      let totalMatches = 0;
      let totalFaces = 0;
      
      // Process each file
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setCurrentStatus(`🔍 Processing ${i + 1}/${files.length}: ${file.name}...`);
        
        try {
          const result = await verifyFace(file, userId);
          
          const matched = result.faces_results?.filter(f => f.match).length || (result.match ? 1 : 0);
          totalMatches += matched;
          totalFaces += result.faces_detected || 1;
          
          results.push({
            fileName: file.name,
            success: true,
            match: result.match,
            distance: result.distance,
            facesDetected: result.faces_detected || 1,
            facesResults: result.faces_results || [],
            message: result.message
          });
        } catch (error) {
          results.push({
            fileName: file.name,
            success: false,
            error: error.response?.data?.detail || error.message
          });
        }
      }
      
      setBatchResults(results);
      
      // Summary in status
      setCurrentStatus(
        `✅ Batch Complete: ${files.length} photos analyzed | ` +
        `Total faces: ${totalFaces} | Matched: ${totalMatches} | Unknown: ${totalFaces - totalMatches}`
      );
      
      // Add to results history
      const summaryResult = {
        timestamp: new Date().toLocaleTimeString(),
        match: totalMatches > 0,
        distance: 0,
        message: `📸 Batch Verification: ${files.length} photos, ${totalFaces} faces, ${totalMatches} matched`,
        user: currentUser,
        type: 'batch',
        batchSize: files.length,
        totalFaces: totalFaces,
        totalMatches: totalMatches
      };
      
      setVerificationResults(prev => [summaryResult, ...prev].slice(0, 10));
      
      console.log('Batch verification complete:', results);
      setVerifyingUpload(false);
      
      // Reset file input
      event.target.value = '';
    } catch (error) {
      setCurrentStatus(`❌ Error: ${error.message}`);
      setVerifyingUpload(false);
      event.target.value = '';
    }
  };

  const handleQuickVerify = async (event) => {
    const files = Array.from(event.target.files);
    if (!files || files.length === 0) return;

    try {
      setVerifyingUpload(true);
      setQuickVerifyMode(true);
      setQuickVerifyResults([]);
      setCurrentStatus(`🔬 Quick Verify: Analyzing ${files.length} photo(s) against all stored users...`);
      
      const results = [];
      let totalFaces = 0;
      let totalIdentified = 0;
      
      // Process each file
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setCurrentStatus(`🔬 Processing ${i + 1}/${files.length}: ${file.name}...`);
        
        try {
          const result = await quickVerifyFace(file);
          
          totalFaces += result.faces_detected || 0;
          totalIdentified += result.identified_faces || 0;
          
          results.push({
            fileName: file.name,
            success: true,
            facesDetected: result.faces_detected || 0,
            identifiedFaces: result.identified_faces || 0,
            unknownFaces: result.unknown_faces || 0,
            faceMatches: result.face_matches || [],
            message: result.message
          });
        } catch (error) {
          results.push({
            fileName: file.name,
            success: false,
            error: error.response?.data?.detail || error.message
          });
        }
      }
      
      setQuickVerifyResults(results);
      
      // Summary in status
      setCurrentStatus(
        `✅ Quick Verify Complete: ${files.length} photos | ` +
        `Total faces: ${totalFaces} | Identified: ${totalIdentified} | Unknown: ${totalFaces - totalIdentified}`
      );
      
      console.log('Quick verification complete:', results);
      setVerifyingUpload(false);
      
      // Reset file input
      event.target.value = '';
    } catch (error) {
      setCurrentStatus(`❌ Error: ${error.message}`);
      setVerifyingUpload(false);
      event.target.value = '';
    }
  };

  const handleManualVerify = async () => {
    if (!videoRef.current) {
      alert('Webcam not active');
      return;
    }

    if (!referenceSet) {
      alert('Please capture reference face first');
      return;
    }

    try {
      const userId = userName.trim().toLowerCase().replace(/\s+/g, '_');
      setCurrentStatus('Verifying face...');
      const imageBlob = await captureFrame(videoRef.current);
      const result = await verifyFace(imageBlob, userId);
      
      const newResult = {
        timestamp: new Date().toLocaleTimeString(),
        match: result.match,
        distance: result.distance,
        message: result.message,
        user: currentUser
      };
      
      setVerificationResults(prev => [newResult, ...prev].slice(0, 10));
      
      const statusEmoji = result.match ? '✅' : '❌';
      setCurrentStatus(`${statusEmoji} ${result.message} (Distance: ${result.distance})`);
      
      console.log('Verification result:', result);
    } catch (error) {
      setCurrentStatus(`❌ Error: ${error.response?.data?.detail || error.message}`);
    }
  };

  const handleStartTest = () => {
    if (!referenceSet) {
      alert('Please capture reference face first');
      return;
    }

    if (!webcamActive) {
      alert('Please start webcam first');
      return;
    }

    setTestRunning(true);
    setCurrentStatus('🎯 Test started - Verifying every 5 seconds...');
    
    // Verify immediately
    handleManualVerify();
    
    // Then verify every 5 seconds
    intervalRef.current = setInterval(async () => {
      try {
        const userId = userName.trim().toLowerCase().replace(/\s+/g, '_');
        const imageBlob = await captureFrame(videoRef.current);
        const result = await verifyFace(imageBlob, userId);
        
        const newResult = {
          timestamp: new Date().toLocaleTimeString(),
          match: result.match,
          distance: result.distance,
          message: result.message,
          user: currentUser
        };
        
        setVerificationResults(prev => [newResult, ...prev].slice(0, 10));
        
        const statusEmoji = result.match ? '✅' : '❌';
        setCurrentStatus(`${statusEmoji} ${result.message} (Distance: ${result.distance})`);
        
      } catch (error) {
        console.error('Auto-verification error:', error);
      }
    }, 5000);
  };

  const handleStopTest = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setTestRunning(false);
    setCurrentStatus('Test stopped');
  };

  if (view === 'admin') {
    return (
      <div className="app">
        <button className="view-toggle" onClick={() => setView('proctor')}>
          ← Back to Proctor
        </button>
        <AdminViewer />
      </div>
    );
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>🎓 AI Proctor - Face Matching System</h1>
          <p>Real-time face verification for online assessments</p>
          <div className="api-status">
            API Status: 
            <span className={`status-indicator ${apiStatus}`}>
              {apiStatus === 'online' ? '🟢 Online' : '🔴 Offline'}
            </span>
          </div>
          {currentUser && (
            <div className="current-user">
              👤 Current User: <strong>{currentUser}</strong>
              <button className="btn-switch" onClick={handleSwitchUser}>
                Switch User
              </button>
            </div>
          )}
        </header>

        <div className="main-content">
          <div className="video-section">
            {!referenceSet && (
              <div className="user-input-section">
                <label htmlFor="userName">Enter Your Name:</label>
                <input
                  id="userName"
                  type="text"
                  placeholder="Enter your full name"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="user-input"
                />
              </div>
            )}

            <div className="video-container">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={webcamActive ? 'active' : ''}
              />
              {!webcamActive && (
                <div className="video-placeholder">
                  📹 Camera Off
                </div>
              )}
            </div>

            <div className="control-buttons">
              {!webcamActive ? (
                <button className="btn btn-primary" onClick={handleStartWebcam}>
                  📹 Start Webcam
                </button>
              ) : (
                <button className="btn btn-danger" onClick={handleStopWebcam}>
                  🛑 Stop Webcam
                </button>
              )}

              <button
                className="btn btn-secondary"
                onClick={handleCaptureReference}
                disabled={!webcamActive || referenceSet}
              >
                📸 Capture from Webcam
              </button>

              <button
                className="btn btn-upload"
                onClick={() => fileInputRef.current.click()}
                disabled={referenceSet}
              >
                📁 Upload Photo
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadReference}
                style={{ display: 'none' }}
              />

              <button
                className="btn btn-info"
                onClick={handleManualVerify}
                disabled={!webcamActive || !referenceSet}
              >
                🔍 Manual Verify
              </button>
            </div>

            <div className="test-controls">
              {!testRunning ? (
                <button
                  className="btn btn-success btn-large"
                  onClick={handleStartTest}
                  disabled={!webcamActive || !referenceSet}
                >
                  🎯 Start Test (Auto-verify every 5s)
                </button>
              ) : (
                <button
                  className="btn btn-warning btn-large"
                  onClick={handleStopTest}
                >
                  ⏸️ Stop Test
                </button>
              )}
            </div>

            <div className="upload-verify-section">
              <button
                className="btn btn-upload-verify"
                onClick={() => verifyFileInputRef.current.click()}
                disabled={!referenceSet || verifyingUpload}
              >
                {verifyingUpload ? '⏳ Processing...' : '🖼️ Upload Photos for Biometric Verification'}
              </button>
              <input
                ref={verifyFileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleUploadForVerification}
                style={{ display: 'none' }}
              />
              <p className="upload-hint">
                📁 Select multiple photos at once - System will identify which faces belong to {currentUser || 'you'}
              </p>
            </div>

            <div className="quick-verify-section">
              <button
                className="btn btn-quick-verify"
                onClick={() => quickVerifyInputRef.current.click()}
                disabled={verifyingUpload}
              >
                {verifyingUpload ? '⏳ Processing...' : '🔬 Quick Verify - Test All Photos'}
              </button>
              <input
                ref={quickVerifyInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleQuickVerify}
                style={{ display: 'none' }}
              />
              <p className="upload-hint">
                🚀 No login needed! Upload photos to identify ALL registered users automatically
              </p>
            </div>

            {currentStatus && (
              <div className="status-bar">
                <strong>Status:</strong> {currentStatus}
              </div>
            )}
          </div>

          <div className="results-section">
            <div className="results-header">
              <h2>📊 Verification Results</h2>
              <button className="btn btn-admin" onClick={() => setView('admin')}>
                👤 Admin Dashboard
              </button>
            </div>

            {quickVerifyMode && quickVerifyResults.length > 0 && (
              <div className="batch-results quick-verify-results">
                <div className="batch-header">
                  <h3>🔬 Quick Verify - Classification Results</h3>
                  <button className="btn-close-batch" onClick={() => setQuickVerifyMode(false)}>
                    ✕
                  </button>
                </div>
                <div className="batch-summary">
                  <div className="batch-stat">
                    <span className="stat-label">Photos Analyzed:</span>
                    <span className="stat-value">{quickVerifyResults.length}</span>
                  </div>
                  <div className="batch-stat">
                    <span className="stat-label">Total Faces:</span>
                    <span className="stat-value">
                      {quickVerifyResults.reduce((sum, r) => sum + (r.facesDetected || 0), 0)}
                    </span>
                  </div>
                  <div className="batch-stat success">
                    <span className="stat-label">✅ Identified:</span>
                    <span className="stat-value">
                      {quickVerifyResults.reduce((sum, r) => sum + (r.identifiedFaces || 0), 0)}
                    </span>
                  </div>
                  <div className="batch-stat danger">
                    <span className="stat-label">❓ Unknown:</span>
                    <span className="stat-value">
                      {quickVerifyResults.reduce((sum, r) => sum + (r.unknownFaces || 0), 0)}
                    </span>
                  </div>
                </div>
                <div className="batch-images-grid">
                  {quickVerifyResults.map((result, idx) => (
                    <div key={idx} className={`batch-image-card ${result.success ? (result.identifiedFaces > 0 ? 'matched' : 'not-matched') : 'error'}`}>
                      <div className="image-card-header">
                        <span className="image-name">{result.fileName}</span>
                        {result.success && (
                          <span className={`match-badge ${result.identifiedFaces > 0 ? 'badge-success' : 'badge-danger'}`}>
                            {result.identifiedFaces > 0 ? `✅ ${result.identifiedFaces} Identified` : '❓ All Unknown'}
                          </span>
                        )}
                      </div>
                      {result.success ? (
                        <>
                          <div className="image-stats">
                            <span>👥 {result.facesDetected} face(s)</span>
                            <span>✅ {result.identifiedFaces} identified</span>
                            <span>❓ {result.unknownFaces} unknown</span>
                          </div>
                          {result.faceMatches && result.faceMatches.length > 0 && (
                            <div className="faces-breakdown">
                              {result.faceMatches.map((face, fIdx) => (
                                <div key={fIdx} className={`face-chip ${face.user_id !== 'unknown' ? 'chip-success' : 'chip-danger'}`}>
                                  Face {face.face_id}: {face.user_id !== 'unknown' ? `✅ ${face.user_id}` : '❓ Unknown'} ({face.distance.toFixed(3)})
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="error-message">❌ {result.error}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showBatchResults && batchResults.length > 0 && (
              <div className="batch-results">
                <div className="batch-header">
                  <h3>🔬 Biometric Batch Analysis</h3>
                  <button className="btn-close-batch" onClick={() => setShowBatchResults(false)}>
                    ✕
                  </button>
                </div>
                <div className="batch-summary">
                  <div className="batch-stat">
                    <span className="stat-label">Photos Analyzed:</span>
                    <span className="stat-value">{batchResults.length}</span>
                  </div>
                  <div className="batch-stat">
                    <span className="stat-label">Total Faces:</span>
                    <span className="stat-value">
                      {batchResults.reduce((sum, r) => sum + (r.facesDetected || 0), 0)}
                    </span>
                  </div>
                  <div className="batch-stat success">
                    <span className="stat-label">✅ Matched ({currentUser}):</span>
                    <span className="stat-value">
                      {batchResults.reduce((sum, r) => sum + (r.facesResults?.filter(f => f.match).length || 0), 0)}
                    </span>
                  </div>
                  <div className="batch-stat danger">
                    <span className="stat-label">❌ Unknown Persons:</span>
                    <span className="stat-value">
                      {batchResults.reduce((sum, r) => {
                        const matched = r.facesResults?.filter(f => f.match).length || 0;
                        return sum + ((r.facesDetected || 0) - matched);
                      }, 0)}
                    </span>
                  </div>
                </div>
                <div className="batch-images-grid">
                  {batchResults.map((result, idx) => (
                    <div key={idx} className={`batch-image-card ${result.success ? (result.match ? 'matched' : 'not-matched') : 'error'}`}>
                      <div className="image-card-header">
                        <span className="image-name">{result.fileName}</span>
                        {result.success && (
                          <span className={`match-badge ${result.match ? 'badge-success' : 'badge-danger'}`}>
                            {result.match ? '✅ Match Found' : '❌ No Match'}
                          </span>
                        )}
                      </div>
                      {result.success ? (
                        <>
                          <div className="image-stats">
                            <span>👥 {result.facesDetected} face(s)</span>
                            <span>📏 Best: {result.distance}</span>
                          </div>
                          {result.facesResults && result.facesResults.length > 0 && (
                            <div className="faces-breakdown">
                              {result.facesResults.map((face, fIdx) => (
                                <div key={fIdx} className={`face-chip ${face.match ? 'chip-success' : 'chip-danger'}`}>
                                  Face {face.face_id}: {face.match ? `✅ ${currentUser}` : '❌ Unknown'} ({face.distance.toFixed(3)})
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="error-message">❌ {result.error}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {verificationResults.length === 0 ? (
              <div className="no-results">
                No verification results yet. Start the test to see results.
              </div>
            ) : (
              <div className="results-list">
                {verificationResults.map((result, index) => (
                  <div
                    key={index}
                    className={`result-item ${result.match ? 'match' : 'no-match'} ${result.type === 'uploaded' ? 'uploaded' : ''} ${result.type === 'batch' ? 'batch' : ''}`}
                  >
                    <div className="result-header">
                      <div className="result-time">{result.timestamp}</div>
                      {result.type === 'uploaded' && (
                        <span className="result-badge">
                          📷 Uploaded {result.facesDetected > 1 ? `(${result.facesDetected} faces)` : ''}
                        </span>
                      )}
                      {result.type === 'batch' && (
                        <span className="result-badge batch-badge">
                          🔬 Batch ({result.batchSize} photos)
                        </span>
                      )}
                    </div>
                    <div className="result-user">👤 {result.user}</div>
                    <div className="result-status">
                      {result.match ? '✅ MATCH' : '❌ NO MATCH'}
                    </div>
                    {result.type !== 'batch' && (
                      <div className="result-distance">
                        Best Distance: {result.distance}
                      </div>
                    )}
                    <div className="result-message">{result.message}</div>
                    {result.facesResults && result.facesResults.length > 1 && (
                      <div className="faces-detail">
                        {result.facesResults.map((face, idx) => (
                          <div key={idx} className={`face-item ${face.match ? 'face-match' : 'face-nomatch'}`}>
                            Face {face.face_id}: {face.match ? '✅' : '❌'} ({face.distance.toFixed(4)})
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <footer className="footer">
          <p>💡 Instructions:</p>
          <ol>
            <li>Enter your name in the input field</li>
            <li>Start webcam OR upload a reference photo</li>
            <li>Capture your reference face from webcam or use uploaded photo</li>
            <li>Start the test for automatic verification every 5 seconds</li>
            <li>To add another user, click "Switch User" and repeat</li>
          </ol>
        </footer>
      </div>
    </div>
  );
}

export default App;
