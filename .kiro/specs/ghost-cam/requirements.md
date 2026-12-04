# Requirements Document

## Introduction
Ghost Cam resurrects the instant film camera as a haunted web app. The user takes a webcam photo, it slowly develops like instant film, and a ghost appears in the background. Static site, plain HTML/CSS/JS, hosted on GitHub Pages.

## Requirements

### Requirement 1: Landing screen
**User Story:** As a visitor, I want a moody landing screen, so that I understand what Ghost Cam is and can start it.

#### Acceptance Criteria
1. WHEN the page loads THEN the system SHALL show the title "GHOST CAM", the tagline "Some photos develop more than you expect." and a "Turn on camera" button.
2. WHEN the user clicks "Turn on camera" THEN the system SHALL request webcam access with getUserMedia.

### Requirement 2: Live camera
**User Story:** As a user, I want to see my live webcam inside a retro camera frame, so that I can frame my photo.

#### Acceptance Criteria
1. WHEN camera access is granted THEN the system SHALL show a mirrored live preview inside a retro instant-camera styled frame with a round shutter button.
2. IF camera access is denied or no camera exists THEN the system SHALL show a friendly error screen with a "Try again" button.

### Requirement 3: Taking a photo
**User Story:** As a user, I want a satisfying shutter moment, so that it feels like a real instant camera.

#### Acceptance Criteria
1. WHEN the user clicks the shutter THEN the system SHALL capture the current frame to a canvas.
2. WHEN a photo is taken THEN the system SHALL show a white flash and play a click sound generated with the Web Audio API.

### Requirement 4: Developing like instant film
**User Story:** As a user, I want the photo to develop slowly, so that it feels like real instant film.

#### Acceptance Criteria
1. WHEN a photo is captured THEN the system SHALL slide out a print with a thick-bottom white instant-film border.
2. WHILE developing THEN the image SHALL fade from milky white to full colour over about 6 seconds, shifting from washed-out to warm vintage tones.
3. WHEN developing finishes THEN the photo SHALL have a warm tint, vignette and film grain.

### Requirement 5: The ghost
**User Story:** As a user, I want a ghost to appear in my photo, so that I get a spooky surprise.

#### Acceptance Criteria
1. WHEN developing reaches its final seconds THEN a semi-transparent ghost SHALL fade into the background of the photo.
2. The system SHALL draw ghosts procedurally on canvas with no external images.
3. The system SHALL support at least 3 ghost types (floating sheet ghost, shadow figure, pale face) with random type, position, size and opacity each time.

### Requirement 6: Caption, download and retake
**User Story:** As a user, I want to keep and share my haunted photo.

#### Acceptance Criteria
1. WHEN developing finishes THEN the system SHALL write a handwritten caption (Google Font "Caveat") with today's date and a random creepy line under the photo.
2. WHEN the user clicks "Download photo" THEN the system SHALL save a PNG of the full print including frame and caption.
3. WHEN the user clicks "Take another" THEN the system SHALL return to the live camera.

### Requirement 7: Gallery
**User Story:** As a user, I want to see my recent haunted photos.

#### Acceptance Criteria
1. WHEN a photo finishes developing THEN the system SHALL save it to localStorage, keeping the last 6.
2. The system SHALL show the saved photos as a small strip of prints on the page.
