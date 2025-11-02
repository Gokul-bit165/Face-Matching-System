import numpy as np
import cv2
import insightface
from insightface.app import FaceAnalysis
from typing import Optional, Tuple
import os

# Initialize the face analysis model with GPU support
# Try GPU first, fall back to CPU if GPU not available
try:
    app = FaceAnalysis(name='buffalo_l', providers=['CUDAExecutionProvider', 'CPUExecutionProvider'])
    print("✅ Using GPU (CUDA) for face recognition")
except Exception as e:
    print(f"⚠️ GPU not available, using CPU: {e}")
    app = FaceAnalysis(name='buffalo_l', providers=['CPUExecutionProvider'])
    print("✅ Using CPU for face recognition")

app.prepare(ctx_id=0, det_size=(640, 640))

def get_embedding_from_bytes(image_bytes: bytes) -> Optional[np.ndarray]:
    """
    Extract face embedding from image bytes.
    
    Args:
        image_bytes: Raw image bytes
        
    Returns:
        Face embedding as numpy array or None if no face detected
    """
    try:
        # Convert bytes to numpy array
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            print("Failed to decode image")
            return None
        
        # Detect faces and get embeddings
        faces = app.get(img)
        
        if len(faces) == 0:
            print("No face detected in image")
            return None
        
        # Return embedding of the first detected face
        return faces[0].embedding
    
    except Exception as e:
        print(f"Error in get_embedding_from_bytes: {str(e)}")
        return None


def get_all_embeddings_from_bytes(image_bytes: bytes) -> list:
    """
    Extract all face embeddings from image bytes (supports multiple faces).
    
    Args:
        image_bytes: Raw image bytes
        
    Returns:
        List of face embeddings or empty list if no faces detected
    """
    try:
        # Convert bytes to numpy array
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            print("Failed to decode image")
            return []
        
        # Detect all faces and get embeddings
        faces = app.get(img)
        
        if len(faces) == 0:
            print("No faces detected in image")
            return []
        
        print(f"Detected {len(faces)} face(s) in image")
        
        # Return embeddings of all detected faces
        return [face.embedding for face in faces]
    
    except Exception as e:
        print(f"Error in get_all_embeddings_from_bytes: {str(e)}")
        return []


def compare_embeddings(embedding1: np.ndarray, embedding2: np.ndarray) -> Tuple[float, bool]:
    """
    Compare two face embeddings using cosine similarity.
    
    Args:
        embedding1: First face embedding
        embedding2: Second face embedding
        
    Returns:
        Tuple of (distance, is_match)
        - distance: Cosine distance between embeddings (0 = identical, 2 = opposite)
        - is_match: True if distance is below threshold
    """
    try:
        # Normalize embeddings
        embedding1_norm = embedding1 / np.linalg.norm(embedding1)
        embedding2_norm = embedding2 / np.linalg.norm(embedding2)
        
        # Calculate cosine similarity
        cosine_similarity = np.dot(embedding1_norm, embedding2_norm)
        
        # Convert to distance (1 - similarity gives distance between 0 and 2)
        distance = 1.0 - cosine_similarity
        
        # Threshold for matching (lower = stricter)
        # Typical threshold: 0.3-0.6 (lower means more similar required)
        threshold = 0.4
        is_match = distance < threshold
        
        return float(distance), is_match
    
    except Exception as e:
        print(f"Error in compare_embeddings: {str(e)}")
        return 999.0, False


def save_embedding(embedding: np.ndarray, user_id: str = "ref") -> bool:
    """
    Save embedding to file.
    
    Args:
        embedding: Face embedding to save
        user_id: User identifier (default: "ref")
        
    Returns:
        True if successful, False otherwise
    """
    try:
        os.makedirs("stored_embeddings", exist_ok=True)
        filepath = f"stored_embeddings/{user_id}.npy"
        np.save(filepath, embedding)
        print(f"Embedding saved to {filepath}")
        return True
    except Exception as e:
        print(f"Error saving embedding: {str(e)}")
        return False


def load_embedding(user_id: str = "ref") -> Optional[np.ndarray]:
    """
    Load embedding from file.
    
    Args:
        user_id: User identifier (default: "ref")
        
    Returns:
        Face embedding or None if not found
    """
    try:
        filepath = f"stored_embeddings/{user_id}.npy"
        if not os.path.exists(filepath):
            print(f"Embedding file not found: {filepath}")
            return None
        
        embedding = np.load(filepath)
        print(f"Embedding loaded from {filepath}")
        return embedding
    except Exception as e:
        print(f"Error loading embedding: {str(e)}")
        return None
