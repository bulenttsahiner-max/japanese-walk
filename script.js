class JapaneseWalkTimer {
    constructor() {
        this.totalLaps = 5;
        this.slowWalkDuration = 3 * 60; // 3 minutes in seconds (default)
        this.fastWalkDuration = 3 * 60; // 3 minutes in seconds (default)
        this.lapDuration = this.slowWalkDuration + this.fastWalkDuration; // 6 minutes per lap
        
        this.currentLap = 1;
        this.currentPhase = 'ready'; // 'ready', 'slow', 'fast', 'completed'
        this.currentTime = 0; // Current phase time in seconds
        this.lapTime = 0; // Current lap time in seconds
        this.totalTime = 0; // Total elapsed time in seconds
        
        this.isRunning = false;
        this.isPaused = false;
        this.interval = null;

        // Audio / Voice
        this.voiceEnabled = true;
        this.audioInitialized = false;
        this.audioCtx = null;
        this.voicesReady = false;
        
        this.initializeElements();
        this.bindEvents();
        this.updateDisplay();

        // Prepare speech voices in advance when available
        if ('speechSynthesis' in window) {
            window.speechSynthesis.onvoiceschanged = () => {
                // Cache that voices are available
                this.voicesReady = true;
            };
            // Trigger population in some browsers
            window.speechSynthesis.getVoices();
        }
    }
    
    initializeElements() {
        this.startBtn = document.getElementById('startBtn');
        this.endBtn = document.getElementById('endBtn');
        this.currentTimer = document.getElementById('currentTimer');
        this.timerDisplay = document.querySelector('.timer-display');
        this.lapNumber = document.getElementById('lapNumber');
        this.lapTimer = document.getElementById('lapTimer');
        this.totalTimer = document.getElementById('totalTimer');
        this.phaseIndicator = document.getElementById('phaseIndicator');
        this.progressFill = document.getElementById('progressFill');
        // Sound controls (optional elements)
        this.muteToggle = document.getElementById('muteToggle');
        // Interval selector (optional)
        this.intervalSelect = document.getElementById('intervalSelect');
        // Segmented interval control (optional)
        this.intervalSegmented = document.getElementById('intervalSegmented');
    }
    
    bindEvents() {
        this.startBtn.addEventListener('click', () => this.toggleTimer());
        this.endBtn.addEventListener('click', () => this.endWorkout());
        if (this.muteToggle) {
            this.muteToggle.addEventListener('change', (e) => {
                this.voiceEnabled = !e.target.checked;
            });
        }
        if (this.intervalSelect) {
            this.intervalSelect.addEventListener('change', (e) => {
                const secs = parseInt(e.target.value, 10);
                this.updateIntervalDuration(secs);
            });
        }
        if (this.intervalSegmented) {
            this.intervalSegmented.addEventListener('click', (e) => {
                const btn = e.target.closest('.segment');
                if (!btn) return;
                const secs = parseInt(btn.dataset.secs, 10);
                // toggle active state
                this.intervalSegmented.querySelectorAll('.segment').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.updateIntervalDuration(secs);
            });
        }
    }
    
    toggleTimer() {
        if (!this.isRunning && !this.isPaused) {
            this.startWorkout();
        } else if (this.isRunning) {
            this.pauseWorkout();
        } else if (this.isPaused) {
            this.resumeWorkout();
        }
    }
    
    startWorkout() {
        this.isRunning = true;
        this.isPaused = false;
        this.currentPhase = 'slow';
        this.startBtn.textContent = 'PAUSE';
        this.startBtn.classList.remove('start-btn');
        this.startBtn.classList.add('pause-btn');
        this.phaseIndicator.textContent = 'SLOW WALK';
        this.phaseIndicator.className = 'phase-indicator slow-walk';
        this.setPhaseStyles();
        // Initialize audio on first user gesture (important for iOS)
        this.initAudio();
        this.speak('Hi Bulent. Start slow walk');

        this.interval = setInterval(() => this.tick(), 1000);
    }
    
    pauseWorkout() {
        this.isRunning = false;
        this.isPaused = true;
        this.startBtn.textContent = 'RESUME';
        clearInterval(this.interval);
        this.speak('Paused');
    }
    
    resumeWorkout() {
        this.isRunning = true;
        this.isPaused = false;
        this.startBtn.textContent = 'PAUSE';
        this.interval = setInterval(() => this.tick(), 1000);
        this.speak('Resumed');
    }
    
    endWorkout() {
        this.isRunning = false;
        this.isPaused = false;
        this.currentPhase = 'completed';
        this.startBtn.textContent = 'START';
        this.startBtn.classList.remove('pause-btn');
        this.startBtn.classList.add('start-btn');
        this.phaseIndicator.textContent = 'Workout Ended';
        this.phaseIndicator.className = 'phase-indicator';
        
        clearInterval(this.interval);
        this.reset();
    }
    
    reset() {
        this.currentLap = 1;
        this.currentPhase = 'ready';
        this.currentTime = 0;
        this.lapTime = 0;
        this.totalTime = 0;
        this.updateDisplay();
        this.phaseIndicator.textContent = 'Ready to Start';
        this.phaseIndicator.className = 'phase-indicator';
        this.setPhaseStyles();
    }
    
    tick() {
        this.currentTime++;
        this.lapTime++;
        this.totalTime++;
        
        // Check if current phase is complete
        if (this.currentPhase === 'slow' && this.currentTime >= this.slowWalkDuration) {
            this.switchToFastWalk();
        } else if (this.currentPhase === 'fast' && this.currentTime >= this.fastWalkDuration) {
            this.completeLap();
        }
        
        this.updateDisplay();
    }
    
    switchToFastWalk() {
        this.currentPhase = 'fast';
        this.currentTime = 0;
        this.phaseIndicator.textContent = 'FAST WALK';
        this.phaseIndicator.className = 'phase-indicator fast-walk';
        this.speak('Switch to fast walk');
        this.setPhaseStyles();
    }
    
    completeLap() {
        this.currentLap++;
        this.currentTime = 0;
        this.lapTime = 0;
        
        if (this.currentLap > this.totalLaps) {
            this.completeWorkout();
        } else {
            this.currentPhase = 'slow';
            this.phaseIndicator.textContent = 'SLOW WALK';
            this.phaseIndicator.className = 'phase-indicator slow-walk';
            this.speak(`Lap ${this.currentLap - 1} complete. Start slow walk, lap ${this.currentLap}`);
            this.setPhaseStyles();
        }
    }
    
    completeWorkout() {
        this.isRunning = false;
        this.currentPhase = 'completed';
        this.startBtn.textContent = 'START';
        this.startBtn.classList.remove('pause-btn');
        this.startBtn.classList.add('start-btn');
        this.phaseIndicator.textContent = 'Workout Complete!';
        this.phaseIndicator.className = 'phase-indicator';
        
        clearInterval(this.interval);
        
        // Show completion message
        setTimeout(() => {
            alert('Congratulations! You have completed your Japanese Walk workout!');
            this.reset();
        }, 1000);

        this.speak('Workout complete. Great job!');
    }
    
    updateDisplay() {
        // Update current timer (phase timer)
        this.currentTimer.textContent = this.formatTime(this.currentTime);
        
        // Update lap number and lap timer
        this.lapNumber.textContent = this.currentLap;
        this.lapTimer.textContent = this.formatTime(this.lapTime, true);
        
        // Update total timer
        this.totalTimer.textContent = this.formatTime(this.totalTime, true, true);
        
        // Update progress bar
        this.updateProgressBar();
    }
    
    updateProgressBar() {
        let progress = 0;
        
        if (this.currentPhase === 'slow') {
            progress = (this.currentTime / this.slowWalkDuration) * 50; // First half of the lap
        } else if (this.currentPhase === 'fast') {
            progress = 50 + (this.currentTime / this.fastWalkDuration) * 50; // Second half of the lap
        }
        
        // Add progress from completed laps
        const completedLaps = this.currentLap - 1;
        const totalProgress = (completedLaps / this.totalLaps) * 100 + (progress / this.totalLaps);
        
        this.progressFill.style.width = `${Math.min(totalProgress, 100)}%`;
    }

    // Apply phase styles to the big timer background
    setPhaseStyles() {
        if (!this.timerDisplay) return;
        this.timerDisplay.classList.remove('slow-phase', 'fast-phase');
        if (this.currentPhase === 'slow') {
            this.timerDisplay.classList.add('slow-phase');
        } else if (this.currentPhase === 'fast') {
            this.timerDisplay.classList.add('fast-phase');
        }
    }

    // Update slow/fast durations from selector and announce
    updateIntervalDuration(seconds) {
        // Avoid invalid values
        const secs = Math.max(10, Number(seconds) || 60);
        this.slowWalkDuration = secs;
        this.fastWalkDuration = secs;
        this.lapDuration = this.slowWalkDuration + this.fastWalkDuration;

        // Reset phase timers to align to the new interval length
        this.currentTime = 0;
        this.lapTime = 0;
        this.updateDisplay();

        const label = secs === 30 ? '30 seconds' : secs === 60 ? '1 minute' : secs === 180 ? '3 minutes' : `${Math.round(secs)} seconds`;
        this.speak(`Interval set to ${label}`);
    }
    
    // Initialize audio context to allow beeps and prepare speech
    initAudio() {
        if (this.audioInitialized) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.audioCtx = new AudioContext();
                // create a silent buffer to unlock audio on some browsers
                const buffer = this.audioCtx.createBuffer(1, 1, 22050);
                const source = this.audioCtx.createBufferSource();
                source.buffer = buffer;
                source.connect(this.audioCtx.destination);
                if (source.start) source.start(0); else if (source.noteOn) source.noteOn(0);
                if (this.audioCtx.state === 'suspended' && this.audioCtx.resume) {
                    this.audioCtx.resume();
                }
                console.log('[Audio] initialized; state=', this.audioCtx.state);
            }
        } catch (e) {
            console.warn('Audio init failed', e);
        }
        this.audioInitialized = true;
    }

    // Speak helper using Web Speech API with a short beep to ensure feedback
    speak(text) {
        if (!this.voiceEnabled) return;
        // Always play a short beep so the user hears something even if TTS is blocked
        this.beep(120, 880);
        if ('speechSynthesis' in window) {
            try {
                window.speechSynthesis.cancel();
                const utter = new SpeechSynthesisUtterance(text);
                let voices = window.speechSynthesis.getVoices();
                if (!voices || voices.length === 0) {
                    // voices may be async-loaded; retry shortly
                    setTimeout(() => this.speak(text), 250);
                    return;
                }
                const enVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en'));
                if (enVoice) utter.voice = enVoice;
                utter.rate = 1.0;
                utter.pitch = 1.0;
                window.speechSynthesis.speak(utter);
                return;
            } catch (e) {
                console.warn('speechSynthesis failed, falling back to beep', e);
            }
        }
        // If speech not available, rely on beep (already played above)
    }

    // Simple short beep sound
    beep(durationMs = 300, frequency = 880) {
        try {
            if (!this.audioCtx) {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                if (AudioContext) this.audioCtx = new AudioContext();
            }
            if (!this.audioCtx) return;
            const ctx = this.audioCtx;
            if (ctx.state === 'suspended' && ctx.resume) {
                ctx.resume();
            }
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.type = 'sine';
            o.frequency.value = frequency;
            o.connect(g);
            g.connect(ctx.destination);
            g.gain.setValueAtTime(0.0001, ctx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
            o.start();
            o.stop(ctx.currentTime + durationMs / 1000);
            console.log('[Beep] played', {durationMs, frequency});
        } catch (e) {
            console.warn('Beep failed', e);
        }
    }

    formatTime(seconds, showMinutes = false, showHours = false) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        
        if (showHours) {
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        } else if (showMinutes) {
            return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        } else {
            return `${minutes}:${secs.toString().padStart(2, '0')}`;
        }
    }
}

// Initialize the timer when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new JapaneseWalkTimer();
});

// Add some additional CSS for the pause button
const style = document.createElement('style');
style.textContent = `
    .pause-btn {
        background-color: #ff9900 !important;
        color: #000 !important;
    }
    
    .pause-btn:hover {
        background-color: #ff7700 !important;
    }
`;
document.head.appendChild(style);
