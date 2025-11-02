/**
 * Face capture utility for webcam access and frame extraction
 */

/**
 * Initialize webcam and return video stream
 * @param {HTMLVideoElement} videoElement - Video element to attach stream
 * @returns {Promise<MediaStream>} Video stream
 */
export const initWebcam = async (videoElement) => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: 'user'
      },
      audio: false
    });

    if (videoElement) {
      videoElement.srcObject = stream;
    }

    console.log('✅ Webcam initialized successfully');
    return stream;
  } catch (error) {
    console.error('❌ Error accessing webcam:', error);
    throw new Error('Could not access webcam. Please grant camera permissions.');
  }
};

/**
 * Stop webcam stream
 * @param {MediaStream} stream - Video stream to stop
 */
export const stopWebcam = (stream) => {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    console.log('🛑 Webcam stopped');
  }
};

/**
 * Capture current frame from video element as Blob
 * @param {HTMLVideoElement} videoElement - Video element to capture from
 * @returns {Promise<Blob>} Image blob
 */
export const captureFrame = async (videoElement) => {
  return new Promise((resolve, reject) => {
    try {
      if (!videoElement || videoElement.readyState !== videoElement.HAVE_ENOUGH_DATA) {
        reject(new Error('Video not ready'));
        return;
      }

      // Create canvas
      const canvas = document.createElement('canvas');
      canvas.width = videoElement.videoWidth;
      canvas.height = videoElement.videoHeight;

      // Draw video frame to canvas
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

      // Convert canvas to blob
      canvas.toBlob((blob) => {
        if (blob) {
          console.log('📸 Frame captured:', blob.size, 'bytes');
          resolve(blob);
        } else {
          reject(new Error('Failed to create blob from canvas'));
        }
      }, 'image/jpeg', 0.95);

    } catch (error) {
      console.error('❌ Error capturing frame:', error);
      reject(error);
    }
  });
};

/**
 * Capture frame and return as Data URL for preview
 * @param {HTMLVideoElement} videoElement - Video element to capture from
 * @returns {string} Data URL of captured frame
 */
export const captureFrameAsDataURL = (videoElement) => {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL('image/jpeg', 0.95);
  } catch (error) {
    console.error('❌ Error capturing frame as data URL:', error);
    return null;
  }
};

/**
 * Check if browser supports required APIs
 * @returns {boolean} True if supported
 */
export const checkBrowserSupport = () => {
  const hasMediaDevices = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  const hasCanvas = !!document.createElement('canvas').getContext;

  if (!hasMediaDevices) {
    console.error('❌ getUserMedia not supported');
  }
  if (!hasCanvas) {
    console.error('❌ Canvas not supported');
  }

  return hasMediaDevices && hasCanvas;
};
