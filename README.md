# Solar System Tutor

A small learning app about the Sun and the eight planets. An interactive diagram of the solar system sits on the left. On the right, a short scripted lesson is followed by a tutor (Claude Sonnet) that answers questions and controls the diagram, and then by a quiz that adapts to what the learner got wrong.

## Running it

You need Node.js 26 and pnpm.

```sh
nvm use                 # .nvmrc pins Node 26
pnpm install
cp packages/server/.env.example packages/server/.env   # then add your ANTHROPIC_API_KEY
pnpm dev                # http://localhost:5173
```

Without an API key the lesson and quiz work as normal; only the tutor's answers are unavailable, and the app says so when asked.

| Command                      | What it does                                                             |
| ---------------------------- | ------------------------------------------------------------------------ |
| `pnpm dev`                   | Web app on :5173 (Vite) and API on :8787, with `/api` proxied            |
| `pnpm start`                 | Builds the web app, then serves it and the API from one process on :8787 |
| `pnpm test`                  | Runs the Vitest suite                                                    |
| `pnpm typecheck`             | Type-checks every package                                                |
| `pnpm check` / `pnpm format` | Lints and formats with Biome (check only / fix)                          |

## Deployment

The app is hosted on Netlify at https://solar-system-tutor.netlify.app. The web app is served as static files, and the API runs as a Netlify Function (`packages/server/functions/api.ts`) that wraps the same Hono app used locally. `packages/web/netlify.toml` describes the build.

Every push and pull request is linted, type-checked and tested by GitHub Actions (`.github/workflows/ci.yml`). A push to `main` that passes is then built and deployed to Netlify.

The deployment needs three things set outside the repository:

| Where                        | Name                 | What it is                                                                                        |
| ---------------------------- | -------------------- | ------------------------------------------------------------------------------------------------- |
| GitHub repository secret     | `NETLIFY_AUTH_TOKEN` | A Netlify personal access token, used by the deploy job                                           |
| GitHub repository variable   | `NETLIFY_SITE_ID`    | The Netlify project's ID                                                                          |
| Netlify environment variable | `ANTHROPIC_API_KEY`  | The key the hosted tutor uses. Without it the site works and the tutor reports itself unavailable |

The hosted `/api/chat` endpoint is public and has no rate limiting, so anyone who finds it can use the key's credit. Set a spend limit on the key in the Anthropic Console.

## How it fits together

```
packages/
  shared/   Planet data, topics, view commands, the tutor's tools and the chat wire format
  server/   Hono proxy to the Anthropic API, and the tutor's system prompt
  web/      React app: the diagram, the lesson, the tutor chat and the quiz
```

`shared` is imported as TypeScript source by both other packages, so there is no build step between them. The server runs directly on Node's built-in type stripping.

Inside `packages/web/src`, code is grouped by kind:

| Folder        | Contents                                                                                   |
| ------------- | ------------------------------------------------------------------------------------------ |
| `components/` | React components, one per file, grouped by area (`solar-system`, `chat`, `quiz`)           |
| `hooks/`      | React hooks, such as the diagram's frame loop and pan/zoom handling                        |
| `store/`      | One Zustand store built from four slices: `view`, `session`, `quiz`, `progress`            |
| `utils/`      | Pure functions with no React: layout and camera maths, quiz selection and scoring, parsers |
| `content/`    | Static content: lesson steps, the question bank, labels and colours                        |
| `api/`        | The client for the server's chat endpoint                                                  |

### The diagram

The diagram is SVG with three views: stylised orbits, a size line-up drawn to scale, and a strip with distances to scale. All the positioning is pure maths in `utils/viz/`. A single frame loop (`hooks/useScene.ts`) eases whatever is on screen towards whatever the store's view state asks for, so a change of view, a new sort order and a camera move are all animated by one mechanism.

Everything that changes the view goes through named actions on the store's view slice. Changes that arrive as data, from a lesson step or from one of the tutor's tool calls, are expressed as view commands (`shared/src/view.ts`) and run by `store/viewCommands.ts`, which calls those same actions.

### The tutor

The browser owns the conversation and sends all of it with each question; the server keeps no state. The server adds the system prompt and tool definitions, calls `claude-sonnet-5-5`, and streams the reply back as server-sent events.

The tutor has five tools (`shared/src/tutorTools.ts`), all of which control the diagram. They run in the browser: the server passes each call through, the browser validates it, applies it and reports the new state of the diagram, and the tutor continues its reply.

The system prompt (`server/src/systemPrompt.ts`) keeps the tutor to the solar system, asks for short plain answers, and includes reference data generated from the same planet data the diagram uses, so that the tutor, the lesson and the quiz agree. It contains nothing that varies between requests, which lets it be cached. What does vary, the lesson step and what the diagram shows, travels in the conversation.

### The quiz

The question bank (`content/questionBank.ts`) holds 36 multiple-choice questions, six on each of six topics, every one answerable from the lesson text. No model is involved in setting or marking them.

- The first quiz asks one question per topic.
- Later quizzes ask two questions on each of the two weakest topics and one on each of two others. Within a topic, questions the learner has not seen come first, then ones they last got wrong.
- Mastery of a topic is the share of right answers among the last four on it, so it moves visibly between attempts.
- The results show the score against the previous attempt, a chart of scores so far, mastery by topic with the change, and the topics to brush up on. "Review this" asks the tutor to explain a missed topic in a different way from the lesson.

A quiz replaces the lesson in the right-hand pane and locks the diagram, hiding the planets' names, so that answers cannot be looked up.

Lesson completion and quiz attempts are saved in the browser's `localStorage`. "Start over" clears them.

## Decisions and trade-offs

- **Scripted lesson, model-led questions.** The lesson is hand-written so that it is the same every time and the quiz can be grounded in it. The model is used where it adds something a script cannot: answering what the learner actually asks, and re-explaining what they got wrong.
- **Tools run in the browser.** The diagram's state lives in the browser, so that is where tool calls are applied. This keeps the server a thin, stateless proxy that holds only the API key, prompt and tool definitions.
- **The conversation is only ever appended to.** Sonnet 5.5's replies contain reasoning blocks that must be sent back unchanged, so old turns are never trimmed. A very long conversation is restarted cleanly instead.
- **Quiz logic is deterministic.** Selection, scoring and mastery are pure functions with an injectable random source, which makes "the next quiz targets what you got wrong" something the tests can assert.
- **Kilometres, not astronomical units.** Distances are given in millions and billions of kilometres, with comparisons to Earth for scale.
- **Three honest views rather than one misleading one.** Sizes and distances cannot both be to scale on one screen, so each view states what is and is not to scale.

## Testing

`pnpm test` covers the parts with logic worth protecting:

- the diagram's layout, camera and animation maths, and the store's view actions;
- quiz selection and tailoring, mastery, attempt summaries, and the integrity of the question bank;
- the lesson, tutor loop, quiz and saved progress, driven through the store with a scripted tutor and in-memory storage;
- the server route, against a fake Anthropic client: validation, what is sent to the model, the event stream, and error handling.

There are no component-rendering tests. The interface was checked by hand and with scripted browser runs during development.

## Known limitations

- Moon counts are confirmed figures as of 2025 and will date; quiz questions avoid exact counts for that reason.
- On a phone-sized screen in the size line-up, the names of the four small planets overlap, because the planets themselves are only a few pixels apart at true scale.
- The tutor's replies often run longer than the two to four sentences its prompt asks for.
- Only completed quiz attempts are saved. A quiz abandoned part-way, and the tutor conversation, do not survive a reload.
- There is one learner per browser: no accounts, and nothing is stored on the server.
