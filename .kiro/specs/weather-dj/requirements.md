# Requirements — Weather DJ

Weather DJ is a browser-only app that turns live weather data into generative music. All requirements below are written in EARS (Easy Approach to Requirements Syntax) format.

### Requirement 1
**User Story:** As a user, I want to search for any city by name, so that I can get real weather for the place I care about.

#### Acceptance Criteria
1. WHEN the user types a city name and submits THEN the system SHALL call the Open-Meteo geocoding API and display the top match's name and country.
2. WHEN the page renders THEN the system SHALL show preset chips for Jakarta, Tokyo, London, Reykjavik, Dubai, and Sydney that trigger a search on click.
3. WHEN the page is opened with a `?city=` URL parameter THEN the system SHALL load weather for that city automatically without further user input.

### Requirement 2
**User Story:** As a user, I want to see a live weather card for my chosen city, so that I know the current conditions driving the music.

#### Acceptance Criteria
1. WHEN weather data is fetched THEN the system SHALL display temperature in °C, condition text, wind speed in km/h, and humidity percentage sourced from the Open-Meteo forecast endpoint using `current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`.
2. WHEN weather data is displayed THEN the system SHALL show a LIVE label and the timestamp of the most recent fetch.

### Requirement 3
**User Story:** As a user, I want to see which music genre my weather maps to, so that I understand the connection between conditions and the sound.

#### Acceptance Criteria
1. WHEN a weather code is received THEN the system SHALL map it to a genre and BPM according to this table: WMO 0 → Synthwave 112 BPM; 1–2 → Chillhop 84 BPM; 3 → Ambient 70 BPM; 45/48 → Drone 60 BPM; 51–57/61–67/80–82 → Lo-fi 76 BPM; 71–77/85–86 → Ambient Piano 66 BPM; 95–99 → Drum & Bass 174 BPM.
2. WHEN the genre is determined THEN the system SHALL display the mapped genre name and BPM visibly in the UI.

### Requirement 4
**User Story:** As a user, I want to play synthesized music that matches the weather, so that I experience the weather as sound without any downloads or external files.

#### Acceptance Criteria
1. WHEN the user presses the Play button THEN the system SHALL start audio using the WebAudio API with no external audio files or samples.
2. WHEN a genre is active THEN the system SHALL produce a tempo-correct beat with a minor-scale 4-chord progression, a bassline, and synthesized kick, snare, and hi-hat sounds.
3. WHEN audio is playing THEN the system SHALL provide Play/Pause control, a volume slider, and a mute toggle.
4. WHEN the page loads THEN the system SHALL NOT start audio until the user explicitly presses Play, satisfying browser autoplay policy.

### Requirement 5
**User Story:** As a user, I want the music to reflect fine-grained weather values, so that two cities with the same condition still sound subtly different.

#### Acceptance Criteria
1. WHEN temperature data is available THEN the system SHALL nudge the playback tempo by up to ±6 BPM relative to the genre's base BPM.
2. WHEN wind speed data is available THEN the system SHALL map wind speed to the filter cutoff frequency of the synthesizer.
3. WHEN the user selects a different genre from the manual override dropdown THEN the system SHALL switch the audio engine to that genre while the canvas sky continues to reflect the real weather condition.


### Requirement 6

**User Story:** As a user, I want a full-screen animated sky behind the UI, so that the visual atmosphere matches the real weather condition at a glance.


#### Acceptance Criteria

1. WHEN a weather condition is received THEN the system SHALL render a matching particle system on a full-screen canvas using requestAnimationFrame continuously.

2. WHEN a thunderstorm condition is active THEN the system SHALL accompany lightning flashes with a thunder rumble produced by filtered noise through the WebAudio engine.

3. WHEN the city local time indicates night THEN the system SHALL apply a dark tint to the sky canvas, and WHEN it indicates day THEN the system SHALL apply a lighter tint, so the sky never renders as a static image.


### Requirement 7
**User Story:** As a user, I want a frequency visualizer that pulses with the music, so that I can see the audio as well as hear it.


#### Acceptance Criteria
1. WHEN music is playing THEN the system SHALL read frequency data from an AnalyserNode and render pulsing bars along the bottom of the screen in sync with the audio.
2. WHEN music is stopped THEN the system SHALL hide or flatten the visualizer bars.


### Requirement 8
**User Story:** As a user, I want a Now Playing card that summarizes what is currently active, so that I can confirm at a glance what city, weather, and music the app is generating.

#### Acceptance Criteria
1. WHEN weather data is fetched and a genre is determined THEN the system SHALL display a Now Playing card showing the city name, temperature in °C, condition text, genre name, and BPM.
2. WHEN the Now Playing card is visible THEN the system SHALL include a note stating that audio is generated live with no samples.

### Requirement 9
**User Story:** As a user, I want clear feedback when the weather service is unavailable or my city search fails, so that I understand what went wrong and can try again without the app breaking.

#### Acceptance Criteria
1. WHEN the Open-Meteo geocoding or forecast API returns an error or no results THEN the system SHALL display a visible error card describing the problem and offering a retry button.
2. WHEN an API error occurs THEN the system SHALL NOT crash or freeze the sky canvas animation.

### Requirement 10
**User Story:** As a user, I want the app to be visually polished, accessible, and usable on any screen size, so that it works well on a phone or large monitor and with a mouse or keyboard.

#### Acceptance Criteria
1. WHEN the app renders THEN the system SHALL apply a dark theme with a neon gradient sky, glassmorphism cards with backdrop-filter blur and semi-transparent backgrounds, and large display typography for temperature and genre name.
2. WHEN the viewport is 560 px wide or below THEN the system SHALL reflow the layout and keep all interactive targets at least 44 px in both dimensions.
3. WHEN the app loads THEN the system SHALL use system fonts only, making no requests to Google Fonts, any CDN, or any external font source, so the app works fully offline.
4. WHEN the keyboard focus is on the page THEN the system SHALL allow the user to toggle Play/Pause by pressing the Space key, and all buttons SHALL carry accessible labels readable by assistive technology.
