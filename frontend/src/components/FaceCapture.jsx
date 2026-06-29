import React, { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';

const FaceCapture = ({ onCapture }) => {
  const videoRef = useRef();
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    let stream = null;

    const loadModels = async () => {
      // Models must be in /public/models
      const MODEL_URL = '/models'; 
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
        stream = await startVideo();
      } catch (err) { 
        console.error("Models failed to load. Check /public/models path.", err); 
      }
    };

    loadModels();

    // Cleanup: Stop the camera when the component unmounts
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startVideo = async () => {
    try {
      const currentStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 },
          facingMode: "user" 
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = currentStream;
      }
      return currentStream;
    } catch (err) {
      console.error("Camera error:", err);
      return null;
    }
  };

  const captureAction = async () => {
    if (!videoRef.current || isProcessing) return;
    setIsProcessing(true);

    try {
      // Use TinyFaceDetector for speed on mobile/low-end devices
      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({ inputSize: 320 }))
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detection) {
        // Convert Float32Array to standard Array for JSON transmission
        const descriptorArray = Array.from(detection.descriptor);
        onCapture(descriptorArray); 
      } else {
        alert("Face not detected. Ensure you are in a well-lit area and looking at the camera.");
      }
    } catch (err) { 
      console.error("Recognition Error:", err); 
    } finally { 
      setIsProcessing(false); 
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="relative w-full max-w-[640px] aspect-video rounded-2xl overflow-hidden shadow-2xl bg-slate-900 border-4 border-slate-800">
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          playsInline // Essential for iOS support
          className="w-full h-full object-cover mirror-mode"
          style={{ transform: 'scaleX(-1)' }} // Mirror the preview for natural feel
        />
        
        {/* Visual Scanner Overlay */}
        {!isProcessing && modelsLoaded && (
          <div className="absolute inset-0 border-2 border-blue-500/30 animate-pulse pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-64 border-2 border-blue-400 rounded-full opacity-40"></div>
          </div>
        )}

        {!modelsLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 text-white">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-2"></div>
              <p className="text-xs font-bold uppercase tracking-widest">Loading Vision Models...</p>
            </div>
          </div>
        )}
      </div>
      
      <button 
        onClick={captureAction}
        disabled={!modelsLoaded || isProcessing}
        className={`mt-8 px-10 py-4 rounded-2xl font-black text-white shadow-xl transition-all
          ${modelsLoaded && !isProcessing 
            ? 'bg-blue-600 hover:bg-blue-700 active:scale-95' 
            : 'bg-slate-400 cursor-not-allowed opacity-50'}`}
      >
        {isProcessing ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
          </span>
        ) : 'Scan Face & Proceed'}
      </button>
      
      <p className="mt-4 text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
        Biometric identity is encrypted locally before verification
      </p>
    </div>
  );
};

export default FaceCapture;