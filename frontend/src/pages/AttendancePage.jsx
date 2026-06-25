import React, { useState, useRef, useEffect } from 'react';
import { api } from '../utils/api';
import { uploadToImageKit, capturePhotoFromVideo } from '../utils/imagekit';
import { Camera, MapPin, Coffee, LogOut, Video, VideoOff } from 'lucide-react';

export default function AttendancePage() {
  const [loading, setLoading]       = useState(false);
  const [message, setMessage]       = useState('');
  const [messageType, setMessageType] = useState('info');
  const [stream, setStream]         = useState(null);
  const [captured, setCaptured]     = useState(null); // preview dataURL
  const [todayStatus, setTodayStatus] = useState(null);
  const videoRef = useRef(null);

  const showMessage = (text, type = 'info') => {
    setMessage(text);
    setMessageType(type);
  };

  // Load today's attendance status
  useEffect(() => {
    api.getTodayAttendance()
      .then(res => setTodayStatus(res.attendance))
      .catch(() => {});
  }, []);

  // Attach stream to video element when available
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      setStream(s);
      setCaptured(null);
    } catch (e) {
      showMessage('Camera access denied. Please allow camera permissions.', 'error');
    }
  };

  const stopCamera = () => {
    stream?.getTracks().forEach(t => t.stop());
    setStream(null);
  };

  const capturePhoto = async () => {
    if (!videoRef.current) return null;
    const blob = await capturePhotoFromVideo(videoRef.current);
    // Show preview
    const url = URL.createObjectURL(blob);
    setCaptured(url);
    stopCamera();
    return blob;
  };

  const getGPS = () => new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => reject(new Error('Location access denied. Please allow GPS.'))
    );
  });

  const handleCheckIn = async () => {
    setLoading(true);
    showMessage('Capturing photo...', 'info');
    try {
      const blob = await capturePhoto();
      showMessage('Getting GPS location...', 'info');
      const { lat, lng } = await getGPS();
      showMessage('Uploading photo...', 'info');
      const photo_url = await uploadToImageKit(blob, `checkin_${Date.now()}.jpg`, '/attendance');
      showMessage('Checking in...', 'info');
      await api.checkIn(lat, lng, photo_url);
      const res = await api.getTodayAttendance();
      setTodayStatus(res.attendance);
      showMessage('✅ Checked in successfully!', 'success');
    } catch (e) {
      showMessage(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setLoading(true);
    showMessage('Capturing photo...', 'info');
    try {
      const blob = await capturePhoto();
      showMessage('Getting GPS...', 'info');
      const { lat, lng } = await getGPS();
      showMessage('Uploading photo...', 'info');
      const photo_url = await uploadToImageKit(blob, `checkout_${Date.now()}.jpg`, '/attendance');
      showMessage('Checking out...', 'info');
      await api.checkOut(lat, lng, photo_url);
      const res = await api.getTodayAttendance();
      setTodayStatus(res.attendance);
      showMessage('✅ Checked out successfully!', 'success');
    } catch (e) {
      showMessage(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBreakStart = async () => {
    setLoading(true);
    try {
      await api.startBreak();
      showMessage('☕ Break started. Enjoy!', 'success');
    } catch (e) { showMessage(e.message, 'error'); }
    finally { setLoading(false); }
  };

  const handleBreakEnd = async () => {
    setLoading(true);
    try {
      await api.endBreak();
      showMessage('✅ Break ended. Welcome back!', 'success');
    } catch (e) { showMessage(e.message, 'error'); }
    finally { setLoading(false); }
  };

  const msgColors = {
    info:    { bg: 'rgba(99, 102, 241, 0.15)', border: 'rgba(99, 102, 241, 0.3)', color: '#a5b4fc' },
    success: { bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.3)', color: '#6ee7b7' },
    error:   { bg: 'rgba(239, 68, 68, 0.15)',  border: 'rgba(239, 68, 68, 0.3)',  color: '#fca5a5' },
  };

  return (
    <div>
      <div className="page-header">
        <h1>Attendance</h1>
        <p>Check in, check out, and manage your breaks for today.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'start' }}>

        {/* Camera Panel */}
        <div style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-xl)', padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>📸 Camera</h3>

          {/* Video / Preview */}
          <div style={{ background: 'rgba(0,0,0,0.4)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', position: 'relative' }}>
            {stream ? (
              <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : captured ? (
              <img src={captured} alt="captured" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
                <Camera size={48} style={{ marginBottom: '0.5rem' }} />
                <p style={{ fontSize: '0.85rem' }}>Camera not active</p>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {!stream ? (
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={startCamera} disabled={loading}>
                <Video size={16} /> Start Camera
              </button>
            ) : (
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={stopCamera}>
                <VideoOff size={16} /> Stop Camera
              </button>
            )}
          </div>
          {stream && <p style={{ color: 'var(--color-text-subtle)', fontSize: '0.8rem', marginTop: '0.75rem', textAlign: 'center' }}>Camera is active. Check in/out will auto-capture your photo.</p>}
          {captured && !stream && <p style={{ color: '#6ee7b7', fontSize: '0.8rem', marginTop: '0.75rem', textAlign: 'center' }}>✅ Photo captured and ready to upload.</p>}
        </div>

        {/* Action Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Today's Status */}
          {todayStatus && (
            <div style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-xl)', padding: '1.25rem' }}>
              <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>📋 Today's Status</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                <div>Check-in: <span style={{ color: 'var(--color-text)' }}>{todayStatus.check_in_time ? new Date(todayStatus.check_in_time).toLocaleTimeString() : '—'}</span></div>
                <div>Check-out: <span style={{ color: 'var(--color-text)' }}>{todayStatus.check_out_time ? new Date(todayStatus.check_out_time).toLocaleTimeString() : '—'}</span></div>
                <div>Status: <span className={`badge ${todayStatus.status === 'present' ? 'badge-success' : 'badge-warning'}`}>{todayStatus.status || 'absent'}</span></div>
              </div>
            </div>
          )}

          {/* Status Message */}
          {message && (
            <div style={{ padding: '0.875rem 1rem', background: msgColors[messageType]?.bg, border: `1px solid ${msgColors[messageType]?.border}`, borderRadius: 'var(--radius-md)', color: msgColors[messageType]?.color, fontSize: '0.875rem', fontWeight: 500 }}>
              {message}
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={handleCheckIn} disabled={loading || !stream} className="btn btn-primary" style={{ flex: 1 }}>
                <MapPin size={18} /> Check In
              </button>
              <button onClick={handleCheckOut} disabled={loading || !stream} className="btn btn-ghost" style={{ flex: 1 }}>
                <LogOut size={18} /> Check Out
              </button>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={handleBreakStart} disabled={loading} className="btn btn-warning" style={{ flex: 1 }}>
                <Coffee size={18} /> Start Break
              </button>
              <button onClick={handleBreakEnd} disabled={loading} className="btn btn-success" style={{ flex: 1 }}>
                ✅ End Break
              </button>
            </div>
          </div>

          {(!stream) && (
            <p style={{ color: 'var(--color-text-subtle)', fontSize: '0.8rem', textAlign: 'center' }}>
              ⚠️ Start the camera first before checking in or out.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
