# Japanese Walk Timer App

A web-based timer application for Japanese walking exercises, featuring interval training with alternating slow and fast walking phases.

## Features

- **5 Laps Total**: Complete workout consists of 5 laps
- **Interval Training**: Each lap includes:
  - 3 minutes of slow walking
  - 3 minutes of fast walking
- **Timer Display**: 
  - Current phase timer (counts up during each 3-minute phase)
  - Lap number and lap timer
  - Total workout time
- **Controls**:
  - START button to begin workout
  - PAUSE/RESUME functionality during workout
  - END button to stop workout at any time
- **Visual Indicators**:
  - Color-coded phase indicators (blue for slow walk, red for fast walk)
  - Progress bar showing overall workout completion
  - Yellow interface design matching the original concept

## How to Use

1. **Starting**: Click the "START" button to begin your workout
2. **During Workout**: 
   - The timer will automatically switch between slow and fast walking phases
   - Click "PAUSE" to pause the timer, then "RESUME" to continue
   - Click "END" to stop the workout completely
3. **Completion**: After 5 laps (30 minutes total), you'll receive a completion message

## Timer Display Explanation

- **Large Timer**: Shows current phase time (0:00 to 3:00 for each phase)
- **Lap Info**: Shows current lap number (1-5) and total lap time (00:00 to 06:00)
- **Total Timer**: Shows total workout elapsed time (00:00:00 format)
- **Phase Indicator**: Shows current activity (Slow Walk/Fast Walk)
- **Progress Bar**: Visual representation of overall workout progress

## Technical Details

- Pure HTML, CSS, and JavaScript (no external dependencies)
- Responsive design that works on desktop and mobile
- Local storage not implemented (timer resets on page refresh)

## Files

- `index.html` - Main HTML structure
- `styles.css` - Styling and layout
- `script.js` - Timer logic and functionality
- `README.md` - This documentation

## Running the App

Simply open `index.html` in any modern web browser. No server setup required.

## Workout Schedule

**Total Duration**: 30 minutes (5 laps × 6 minutes each)

**Each Lap**:
1. Slow Walk: 3 minutes
2. Fast Walk: 3 minutes

**Complete Workout**:
- Lap 1: 0:00 - 6:00
- Lap 2: 6:00 - 12:00  
- Lap 3: 12:00 - 18:00
- Lap 4: 18:00 - 24:00
- Lap 5: 24:00 - 30:00
