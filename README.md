# KeyClack

> Every key has a voice.

## Why I built this
I came across a short video of someone typing with a typewriter feel: the clack of the keys, the warm lamp, the words appearing one letter at a time. It made typing look like something you would *want* to do.

So I built KeyClack, a place where practice feels less like homework and more like writing on an old machine. A complete beginner can start by finding F and J, and a fast typist can chase a spot on the leaderboard.

## Features
- Typewriter key, space and line-return sounds
- 11 chapters with an on-screen keyboard and finger hints
- Freestyle passages, leaderboard and Bronze, Silver and Gold medals
- Light and dark themes

## Run it
Needs Node 20.6+ and MongoDB (local, or a free MongoDB Atlas cluster).

Terminal 1:
    cd server
    npm install
    cp .env.example .env    (Windows: copy .env.example .env), then edit it
    npm start

Terminal 2:
    cd client
    npm install
    npm run dev

Open http://localhost:5173

Before putting it online: serve over HTTPS and add rate limiting to login and sign up.
