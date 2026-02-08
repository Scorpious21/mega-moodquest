# Mega MoodQuest

Mega MoodQuest is a production-ready, privacy-first, and offline-first web application designed to help users track their emotional journey through gamification and insightful analytics.

## Key Features

| Feature | Description |
| :--- | :--- |
| **Privacy-First** | All data is stored locally in your browser using IndexedDB. No servers, no tracking. |
| **Gamification** | Earn XP, level up, maintain streaks, and unlock badges as you log your moods. |
| **Security** | Optional PIN protection using Web Crypto API (SHA-256 hashing). |
| **Analytics** | Visualized mood trends over 7 and 30 days using Chart.js. |
| **PWA** | Fully installable on mobile and desktop with offline support via Service Workers. |

## Tech Stack

- **Frontend**: Vanilla HTML5, CSS3, and JavaScript (ES6+)
- **Storage**: IndexedDB
- **Charts**: Chart.js
- **Animations**: Canvas-confetti
- **Security**: Web Crypto API

## Deployment Guide

### Deploying to Netlify

1. **Push to GitHub**: Ensure all code is pushed to your GitHub repository.
2. **Connect to Netlify**:
   - Log in to [Netlify](https://www.netlify.com/).
   - Select "Add new site" > "Import an existing project".
   - Choose GitHub and select the `mega-moodquest` repository.
3. **Configure Build Settings**:
   - **Build Command**: (Leave empty, as this is a static site)
   - **Publish Directory**: `src` (or the root if you move files)
   - *Note*: Ensure `public` files are accessible or moved to the publish directory.
4. **Environment Variables**: No environment variables are required for this project.

## Development

To run this project locally:

1. Clone the repository: `git clone https://github.com/Scorpious21/mega-moodquest.git`
2. Open `src/index.html` in any modern web browser.
3. For PWA features, serve the project using a local web server (e.g., `npx serve src`).

## Documentation

Detailed documentation can be found in the `docs` folder:
- [Store Schema](docs/store-schema.md)
- [Security Details](docs/security.md)
- [Roadmap](docs/roadmap.md)

## License

This project is licensed under the MIT License.
