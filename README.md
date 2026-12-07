# The Diome

The Diome helps households decide what to do with everyday waste. Describe an item, get disposal guidance, and revisit your previous classifications through the dashboard.

![The Diome waste scanner](screenshots/img3.jpeg)

[Try the free Render demo](https://alanjoyes-the-diome.onrender.com/)

## Try it locally

Requires Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000, choose **Start browser demo**, open **Scanner**, and enter `banana peel`. The built-in text rules also cover plastic bottles, batteries, paper, metal cans, and wrappers. Demo history stays in your browser. From **History**, filter your scans and download the filtered records as CSV. Photos require the optional Gemini integration.

## Architecture

- React, Vite, and a service worker provide the installable web interface.
- Express serves the production build and an optional classification endpoint. Build and run with `npm run build && npm start`, then check `GET /api/health`.
- To enable remote classification in a local or trusted environment, set `VITE_ENABLE_REMOTE_CLASSIFICATION=true` before building and set `GEMINI_API_KEY` on the server. The key stays server-side. `GEMINI_MODEL` optionally overrides the model. The endpoint has no user authentication, so leave remote classification disabled on public deployments.
- Firebase Auth and Firestore are optional. See [.env.example](.env.example) for client settings.

Disposal rules vary by municipality. Treat the map and CO₂ values as illustrative and check local guidance for hazardous waste.

**Contributors** · [Alan Joyes](https://github.com/alanjoyes7) and Adwaith P. S.

The hosted demo links to optional accounts. See the [portfolio account setup](https://github.com/alanjoyes7/alanjoyes7#optional-portfolio-accounts) to activate email/password authentication with Firebase Spark. The public demo remains available and does not share or sync its sample data with the account page.
