from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import face_utils
from datetime import datetime
from typing import Dict
import json
import os
import numpy as np

app = FastAPI(title="Face Matching Proctor API")

# CORS configuration - allow frontend to access backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Directory for logs
LOG_DIR = "verification_logs"
os.makedirs(LOG_DIR, exist_ok=True)


@app.get("/")
async def root():
    """Root endpoint - API health check"""
    return {
        "status": "online",
        "message": "Face Matching Proctor API",
        "version": "2.0",
        "endpoints": {
            "/save-reference": "POST - Save reference face embedding",
            "/verify": "POST - Verify face against reference",
            "/quick-verify": "POST - Quick verify against all stored users",
            "/logs/{date}": "GET - Get verification logs",
            "/health": "GET - Health check"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat()
    }


@app.post("/save-reference")
async def save_reference(file: UploadFile = File(...), user_id: str = "ref"):
    """
    Save reference face embedding.
    
    Args:
        file: Image file containing the reference face
        user_id: User identifier (default: "ref")
        
    Returns:
        Success status and message
    """
    try:
        # Read image bytes
        image_bytes = await file.read()
        
        if not image_bytes:
            raise HTTPException(status_code=400, detail="Empty file uploaded")
        
        # Extract face embedding
        embedding = face_utils.get_embedding_from_bytes(image_bytes)
        
        if embedding is None:
            raise HTTPException(
                status_code=400, 
                detail="No face detected in image. Please ensure face is clearly visible."
            )
        
        # Save embedding
        success = face_utils.save_embedding(embedding, user_id)
        
        if not success:
            raise HTTPException(status_code=500, detail="Failed to save embedding")
        
        return JSONResponse(content={
            "success": True,
            "message": f"Reference face saved successfully for user: {user_id}",
            "embedding_shape": embedding.shape[0],
            "timestamp": datetime.now().isoformat()
        })
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")


@app.post("/verify")
async def verify_face(file: UploadFile = File(...), user_id: str = "ref"):
    """
    Verify face(s) against saved reference embedding.
    Supports multiple face detection in uploaded images.
    
    Args:
        file: Image file containing face(s) to verify
        user_id: User identifier (default: "ref")
        
    Returns:
        Verification result with match status and distance
    """
    try:
        # Read image bytes
        image_bytes = await file.read()
        
        if not image_bytes:
            raise HTTPException(status_code=400, detail="Empty file uploaded")
        
        # Load reference embedding
        reference_embedding = face_utils.load_embedding(user_id)
        
        if reference_embedding is None:
            raise HTTPException(
                status_code=404, 
                detail=f"No reference embedding found for user: {user_id}. Please save reference first."
            )
        
        # Extract all face embeddings from uploaded image
        all_embeddings = face_utils.get_all_embeddings_from_bytes(image_bytes)
        
        if not all_embeddings or len(all_embeddings) == 0:
            return JSONResponse(content={
                "success": True,
                "match": False,
                "distance": 999.0,
                "message": "No face detected in frame",
                "faces_detected": 0,
                "timestamp": datetime.now().isoformat()
            })
        
        # Check all detected faces
        faces_results = []
        best_match = None
        best_distance = float('inf')
        
        for idx, current_embedding in enumerate(all_embeddings):
            distance, is_match = face_utils.compare_embeddings(reference_embedding, current_embedding)
            faces_results.append({
                "face_id": idx + 1,
                "match": bool(is_match),
                "distance": float(distance)
            })
            
            if distance < best_distance:
                best_distance = distance
                best_match = is_match
        
        # Determine overall message
        num_faces = len(all_embeddings)
        matched_faces = sum(1 for r in faces_results if r["match"])
        
        if num_faces > 1:
            if matched_faces > 0:
                message = f"✅ Detected {num_faces} faces: {matched_faces} matched (logged-in user), {num_faces - matched_faces} unknown"
            else:
                message = f"⚠️ Detected {num_faces} faces: All are unknown persons (not the logged-in user)"
        else:
            message = "Face matches reference" if best_match else "Face does not match reference"
        
        # Log verification attempt
        log_entry = {
            "timestamp": datetime.now().isoformat(),
            "user_id": user_id,
            "match": bool(best_match),
            "distance": float(best_distance),
            "threshold": 0.4,
            "faces_detected": num_faces,
            "faces_results": faces_results
        }
        
        # Save to log file
        log_file = f"{LOG_DIR}/verification_log_{datetime.now().strftime('%Y%m%d')}.json"
        try:
            with open(log_file, "a") as f:
                f.write(json.dumps(log_entry) + "\n")
        except Exception as log_error:
            print(f"Failed to write log: {log_error}")
        
        return JSONResponse(content={
            "success": True,
            "match": bool(best_match),
            "distance": float(round(best_distance, 4)),
            "message": message,
            "faces_detected": num_faces,
            "faces_results": faces_results,
            "timestamp": datetime.now().isoformat()
        })
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error verifying face: {str(e)}")


@app.post("/quick-verify")
async def quick_verify(file: UploadFile = File(...)):
    """
    Quick verify - Test faces against ALL stored embeddings.
    No user_id needed - automatically identifies all registered users.
    
    Args:
        file: Image file containing face(s) to verify
        
    Returns:
        faces_detected: Number of faces found
        identified_faces: Number of faces matched to registered users
        unknown_faces: Number of unidentified faces
        face_matches: List of matches with user_id for each face
    """
    try:
        # Read image bytes
        image_bytes = await file.read()
        
        # Get all embeddings from uploaded image
        embeddings_list = face_utils.get_all_embeddings_from_bytes(image_bytes)
        
        if not embeddings_list or len(embeddings_list) == 0:
            raise HTTPException(status_code=400, detail="No faces detected in image")
        
        # Load all stored embeddings
        stored_dir = "stored_embeddings"
        if not os.path.exists(stored_dir):
            raise HTTPException(status_code=400, detail="No stored embeddings found. Please register users first.")
        
        stored_embeddings = {}
        for filename in os.listdir(stored_dir):
            if filename.endswith('.npy'):
                user_id = filename.replace('.npy', '')
                try:
                    embedding = np.load(os.path.join(stored_dir, filename))
                    stored_embeddings[user_id] = embedding
                except Exception as e:
                    print(f"Error loading {filename}: {e}")
                    continue
        
        if len(stored_embeddings) == 0:
            raise HTTPException(status_code=400, detail="No valid stored embeddings found")
        
        # Match each face against all stored users
        face_matches = []
        identified_count = 0
        threshold = 0.4
        
        for idx, test_embedding in enumerate(embeddings_list):
            best_match = False
            best_distance = float('inf')
            best_user = 'unknown'
            
            # Compare against all stored embeddings
            for user_id, stored_embedding in stored_embeddings.items():
                distance, is_match = face_utils.compare_embeddings(stored_embedding, test_embedding)
                if distance < best_distance:
                    best_distance = distance
                    best_user = user_id
                    best_match = is_match
            
            if best_match:
                identified_count += 1
                face_matches.append({
                    "face_id": idx + 1,
                    "user_id": best_user,
                    "distance": float(best_distance),
                    "identified": True
                })
            else:
                face_matches.append({
                    "face_id": idx + 1,
                    "user_id": "unknown",
                    "distance": float(best_distance),
                    "identified": False
                })
        
        faces_detected = len(embeddings_list)
        unknown_faces = faces_detected - identified_count
        
        # Create message
        if identified_count > 0:
            identified_users = list(set([f["user_id"] for f in face_matches if f["identified"]]))
            message = f"Identified {identified_count} face(s): {', '.join(identified_users)}"
        else:
            message = "No registered users identified in photo"
        
        result = {
            "success": True,
            "faces_detected": faces_detected,
            "identified_faces": identified_count,
            "unknown_faces": unknown_faces,
            "face_matches": face_matches,
            "message": message,
            "registered_users_count": len(stored_embeddings)
        }
        
        # Log the result
        log_entry = {
            "timestamp": datetime.now().isoformat(),
            "type": "quick_verify",
            "faces_detected": faces_detected,
            "identified": identified_count,
            "unknown": unknown_faces,
            "matches": face_matches
        }
        
        log_file = f"{LOG_DIR}/verification_log_{datetime.now().strftime('%Y%m%d')}.json"
        with open(log_file, "a") as f:
            f.write(json.dumps(log_entry) + "\n")
        
        return JSONResponse(content=result)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Verification error: {str(e)}")


@app.get("/logs/{date}")
async def get_logs(date: str):
    """
    Retrieve verification logs for a specific date.
    
    Args:
        date: Date in YYYYMMDD format
        
    Returns:
        List of verification log entries
    """
    try:
        log_file = f"{LOG_DIR}/verification_log_{date}.json"
        
        if not os.path.exists(log_file):
            return JSONResponse(content={
                "success": True,
                "logs": [],
                "message": f"No logs found for date: {date}"
            })
        
        logs = []
        with open(log_file, "r") as f:
            for line in f:
                try:
                    logs.append(json.loads(line.strip()))
                except json.JSONDecodeError:
                    continue
        
        return JSONResponse(content={
            "success": True,
            "count": len(logs),
            "logs": logs
        })
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reading logs: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002, reload=True)
