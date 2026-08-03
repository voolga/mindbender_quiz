# Mindbender Quiz

An accessible, responsive trivia game built with React, TypeScript, and Vite. Questions come from the [Open Trivia Database](https://opentdb.com/), and aggregate results are stored locally in the browser.

## Features

- Configurable question count, difficulty, question type, and answer timer
- Multiple-choice and true/false quizzes
- Timeout and request-error handling
- Correct-answer feedback and progress tracking
- Persistent local statistics with safe validation and reset
- Keyboard focus styles, semantic controls, and reduced-motion support
- Strict TypeScript and ESLint configuration

## Development

```sh
npm install
npm run dev
```

Useful commands:

```sh
npm run lint
npm run build
npm run check
npm run preview
```

The production build is generated in `dist/`. The Vite base path is configured for deployment at `/mindbender_quiz/`.

## Project structure

```text
src/
  api.ts       Open Trivia DB client and response normalization
  storage.ts   Validated local statistics persistence
  types.ts     Shared domain types
  App.tsx      Application state and screens
  main.tsx     React entry point
  styles.css   Responsive application styles
```
