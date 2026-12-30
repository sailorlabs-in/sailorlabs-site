# Step 7: Hero Experience & First 10-Second Hook

## 🎯 Step Objectives
1. Choreograph the first 10 seconds of user interaction (0s blackout -> boat drop -> headline reveal -> mouse wave stirring -> telemetry HUD online).
2. Connect cursor world coordinates to the ocean wave shader and calculate physical boat pitch, roll, and yaw.
3. Design subtle atmospheric ambient soundscapes and tactile UI feedback.

## 🛠️ Specialized AI Tools for this Step
- **ChatGPT**: Scripts the 0s–10s opening emotional choreography, dramatic timing, and headline/subheadline copy.
- **Claude**: Authors the raycasting mathematics, wave normal slope calculations, and inertial yaw lerping equations.
- **ElevenLabs / Audio AI**: Generates subtle, ultra-calm ambient ocean breeze loops and tactile water micro-click sounds.
- **Antigravity**: Builds the HeroSection component, hooks mouse/touch events to the 3D canvas, and verifies fluid 60 FPS response.

## 📥 Inputs Required
- 3D assets and shaders from Step 6.
- Typography and button tokens from Step 5.

## 📤 Expected Outputs
- Hero experience specification (`workflow/07_HERO_EXPERIENCE_PROTOTYPE.md`).
- Live interactive Hero component (`HeroSection.tsx`).
- Ambient audio assets (`ocean_ambient.mp3`, `water_click.mp3`).
- Mouse raycasting and boat buoyancy physics loop.
