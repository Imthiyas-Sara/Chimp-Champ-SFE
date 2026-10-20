# 🍌 ChimChamp — Banana Collection Game

**ChimChamp** is an interactive game application where players complete missions, collect bananas, earn scores, and progress through monkey-themed achievement badges. 
The game offers three difficulty levels, user accounts, progress tracking, and leaderboards to create an engaging gaming experience.

---

## 1. Project Overview

**Project Name:** Chimp Champ  
**Project Type:** Interactive Game Application  
**Frontend:** React.js  
**Backend:** Node.js and Express.js  
**Database:** MongoDB  
**Design Tool:** Figma  

### Project Goal

The primary goal of Chimp Champ is to develop an engaging banana-collection game that demonstrates four key software development concepts:

1. **Version Control** — Managing source code and tracking changes using Git and GitHub.
2. **Virtual Identity** — Identifying and maintaining user identity through authentication and session management.
3. **Interoperability** — Integrating external APIs, including the Banana API and a planned Sound API.
4. **Event-Driven Programming** — Responding to user interactions through event handlers, listeners, and application events.

### 2. Proposed Technology Stack

| Technology | Purpose |
|---|---|
| MongoDB | Store user profiles, scores, and game progress |
| Express.js | Build backend API endpoints |
| React.js | Develop the user interface |
| Node.js | Run the backend server |
| Git | Track source code changes |
| GitHub | Host the repository and manage collaboration |
| Figma | Design and prototype the game interface |
| Banana API | Core external API integration |
| Sound API | Planned background music integration |


## 3. Designing Phase

### 3.1 UI/UX Design

The Chimp Champ interface has been designed using **Figma**, a web-based interface design and prototyping tool.

The design phase covers the screens and interactions required for the complete game journey.

### 3.2 Planned Screen Designs

1. **Intro Screen** — Presents the game introduction video with an option to skip.
2. **Loading Screen** — Displays while the application prepares the next screen or loads game resources.
3. **Login Screen** — Allows existing users to access their accounts.
4. **Registration Screen** — Allows new users to create accounts.
5. **Game Selection Screen** — Displays Easy, Medium, and Hard difficulty options.
6. **Gameplay Screen** — Displays missions, banana collection, scores, timers, and remaining hearts.
7. **Results Screen** — Shows the player's score and game outcome.
8. **Achievement Screen** — Displays the player's current monkey badge and progression.
9. **Leaderboard Screen** — Displays global rankings and personal best scores for each difficulty.
10. **Game Guide Screen** — Explains the controls, objectives, rules, and scoring system.
11. **Sound Controls** — Provides options to play or pause background music.

### 3.3 Figma Design Deliverable

The Figma design is the visual reference for implementing the React frontend.

**Figma Design:** [https://www.figma.com/design/fQAc2E48F3WvY0Nlbp6mCh/Chimp-Champ?node-id=0-1&t=CGkoIdJQaojIDxq8-1]

The design will be implemented in stages, with the UI components organized into reusable React components.

## 4. Game Features

### 4.1 Introduction and Authentication

Players can watch the introductory video or skip directly to the next screen. After the loading screen, users can register or log in before accessing the game.

### 4.2 Difficulty Levels

| Difficulty | Time Limit | Hearts | Missions |
|---|---|---|---|
| Easy | No time limit | 5 | 5 |
| Medium | 30 seconds | 3 | 5 |
| Hard | 10 seconds | 2 | 5 |

*These are the initial planned game settings and may be adjusted during testing.*

### 4.3 Banana Collection and Scoring

Players collect bananas and complete missions to earn points. The game records the score and displays the outcome when a game session ends.

The Banana API will provide the core external API integration, subject to the API's actual capabilities and documentation.

### 4.4 Achievement and Badge Progression

Players progress through four achievement stages according to their accumulated scores.

1. 🐒 **Baby Monkey** — Initial achievement stage. 0 - 1000 points
2. 🧭 **Explorer Monkey** — Progresses as the player earns more points. 1001 - 5000 points
3. ⚔️ **Warrior Monkey** — Rewards further progression. 5001 - 10000 points
4. 👑 **King** — Final achievement stage. above 10000 points


### 4.5 Leaderboard

The leaderboard will provide two views:

- **Global Ranking:** Compare scores with other players.
- **My Best Scores:** View personal best scores for Easy, Medium, and Hard.

### 4.6 New Player Guide

A guide will introduce new players to the objective, controls, difficulty levels, missions, scoring, hearts, and badge progression.

### 4.7 Background Music

A planned Sound API integration will support background music, including play and pause controls. Music playback should be managed through application state and appropriate browser audio events.


## 5. Core Technical Concepts

### 5.1 Version Control

Git and GitHub will manage the application's source code and development history.

Planned practices include:

- Feature-based branches.
- Meaningful commit messages.
- Pull Requests for reviewing changes.
- A stable `main` branch.
- GitHub history to identify commits and contributions.

### 5.2 Virtual Identity and Session Management

ChimChamp will support individual user accounts and authenticated sessions.

The planned authentication workflow includes:

1. User registration and login.
2. Server-side credential verification.
3. Secure session creation after successful authentication.
4. Session validation when accessing protected game features.
5. Session expiration and logout.

Session cookies should use appropriate security settings, including `HttpOnly`, `Secure` in production, and a suitable `SameSite` policy. 
Passwords must be securely hashed rather than stored as plain text.

### 5.3 Interoperability

Interoperability allows ChimChamp to communicate with external services.

**Banana API**
- Serves as the main external API integration.
- Will be used according to the available API endpoints and response formats.
- Requires error handling for unsuccessful requests and unavailable services.

**Sound API — Planned**
- Intended to support background music.
- Will provide play and pause functionality where supported.
- The provider and integration method will be selected during development.

### 5.4 Event-Driven Programming

The application will respond to user actions and relevant system events.

Examples include:

- Clicking the skip-intro button.
- Submitting login and registration forms.
- Selecting a difficulty level.
- Collecting a banana.
- Completing a mission.
- Losing a heart.
- Reaching a time limit.
- Ending a game session.
- Playing or pausing music.
- Loading leaderboard results.

React event handlers, state updates, browser events, and backend request handlers will coordinate these interactions.

---

**Project Status:** Planning and UI/UX design completed; development and API integrations are planned.

**Project Name:** Chimp Champ 🍌
