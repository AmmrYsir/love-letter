import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';

export const MusicPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const schedulerIntervalRef = useRef<number | null>(null);
  const currentChordIdxRef = useRef(0);
  const beatCountRef = useRef(0);

  // Gentle romantic chord progressions (Frequencies in Hz)
  // Chord progression: Cmaj9 -> Fmaj9 -> Am9 -> G6
  const chords = [
    [130.81, 196.00, 261.63, 329.63, 392.00, 493.88, 587.33], // Cmaj9
    [174.61, 261.63, 349.23, 440.00, 523.25, 659.25, 783.99], // Fmaj9
    [110.00, 164.81, 220.00, 261.63, 329.63, 392.00, 493.88], // Am9
    [98.00,  146.83, 196.00, 246.94, 293.66, 392.00, 493.88], // G6
  ];

  // Synthesize a soft bell/celeste note
  const playNote = (frequency: number, time: number) => {
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle'; // Warm, hollow wooden/chime quality
    osc.frequency.setValueAtTime(frequency, time);

    // Warm lowpass filter to make it sound soft and cozy
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, time);

    // Envelope: Soft attack, slow decay
    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(0.1, time + 0.06); 
    gainNode.gain.exponentialRampToValueAtTime(0.001, time + 2.5);

    // Delay/Reverb Effect for ambient spatial depth
    const delayNode = ctx.createDelay();
    delayNode.delayTime.setValueAtTime(0.45, time);
    
    const feedbackNode = ctx.createGain();
    feedbackNode.gain.setValueAtTime(0.35, time); // Echo feedback strength

    // Route connections
    osc.connect(filter);
    filter.connect(gainNode);
    
    // Direct dry signal
    gainNode.connect(ctx.destination);
    
    // Wet delay signal
    gainNode.connect(delayNode);
    delayNode.connect(feedbackNode);
    feedbackNode.connect(ctx.destination);
    feedbackNode.connect(delayNode); // feedback loop

    // Start/Stop oscillators
    osc.start(time);
    osc.stop(time + 2.8);
  };

  const startScheduler = () => {
    if (!audioCtxRef.current) return;

    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }

    let nextNoteTime = audioCtxRef.current.currentTime;

    schedulerIntervalRef.current = window.setInterval(() => {
      if (!audioCtxRef.current) return;

      const currentTime = audioCtxRef.current.currentTime;
      
      // Lookahead scheduling (200ms window)
      while (nextNoteTime < currentTime + 0.2) {
        // Change chord every 12 beats
        if (beatCountRef.current % 12 === 0 && beatCountRef.current !== 0) {
          currentChordIdxRef.current = (currentChordIdxRef.current + 1) % chords.length;
        }

        const chord = chords[currentChordIdxRef.current];

        // Beat-based arpeggiation logic
        if (beatCountRef.current % 6 === 0) {
          // Play low root note for foundation
          playNote(chord[0], nextNoteTime);
          // Play a beautiful high chord note together
          playNote(chord[Math.floor(Math.random() * 3) + 3], nextNoteTime);
        } else if (beatCountRef.current % 2 === 0) {
          // Play middle harmony note
          playNote(chord[Math.floor(Math.random() * 3) + 2], nextNoteTime);
        } else {
          // Occasional soft melodic sprinkle
          if (Math.random() > 0.45) {
            playNote(chord[Math.floor(Math.random() * 2) + 5], nextNoteTime);
          }
        }

        nextNoteTime += 0.6; // 600ms per beat (~100 BPM)
        beatCountRef.current += 1;
      }
    }, 100);
  };

  const stopScheduler = () => {
    if (schedulerIntervalRef.current) {
      clearInterval(schedulerIntervalRef.current);
      schedulerIntervalRef.current = null;
    }
  };

  const togglePlayback = () => {
    if (!isPlaying) {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      startScheduler();
      setIsPlaying(true);
    } else {
      stopScheduler();
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    return () => {
      stopScheduler();
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  return (
    <div className="music-player-container">
      <button 
        onClick={togglePlayback} 
        className={`music-toggle-btn ${isPlaying ? 'is-playing' : ''}`}
        aria-label="Toggle ambient background music"
        title="Play romantic music box ambient music"
      >
        {isPlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}
        <Music size={12} className="spinning-music-icon" />
        <span className="btn-text">{isPlaying ? "Mute Music" : "Play Music Box"}</span>
      </button>

      {isPlaying && (
        <div className="sound-visualizer">
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </div>
      )}
    </div>
  );
};
