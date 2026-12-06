# ShromikShield: Round 1 static frontend mockup (Team Terminal X)
Every Voice. Every Hazard. Every Life. Track: Industry and Enterprise Automation. SDG 8, Target 8.8.

## What this is
A static React + Vite + Tailwind CSS prototype. **No backend, API, database, server authentication or AI model.** Sign-in and role restrictions are a frontend demonstration.
Matching is scripted, audio is recorded locally with MediaRecorder (never uploaded) while transcription is simulated, scores are a transparent arithmetic formula on sample data,
and recurrence is a same-area, same-machine grouping of sample records. Demo state stays in the browser.

## Core flow
SafeVoice → HazardLink AI → RiskPulse → HazardMap → RecurrenceGuard → ShieldVerify

## Run
    npm install
    npm run dev

## Deploy
Vercel: framework Vite, build `npm run build`, output `dist`.

## Disclosure (rulebook 7.2)
- AI tools: Claude was used to help write code, interface text and sample data.
- Open source: React, Vite, Tailwind CSS, @fontsource (Hind Siliguri, Anek Bangla).
- External APIs: none.

## License
MIT
