# Talk & Play

A picture-based communication and play app for young children, built with Expo and React Native. Android is the
configured target. Everything is stored on the device.

## Getting started

```sh
npm install
npx @expo/agent-cli dev --android
```

## Checks

```sh
npm test
npm run typecheck
npm run lint
```

## Layout

| Folder | Contents |
| --- | --- |
| `src/app` | Screens and navigators (Expo Router). Only routes belong here. |
| `src/components` | Shared UI: `Screen`, `ScreenHeader`, `CardGrid`, `StatusView` and others |
| `src/hooks` | Shared behavior such as stars, timeouts and tap animations |
| `src/db` | SQLite storage, media files and backup |
| `src/services` | Speech and sound |
| `src/__tests__` | Jest tests |

## Conventions

- Start screens with `Screen` and `ScreenHeader`, and take shared colors and spacing from `src/theme.ts`.
- To change the database schema, append an entry to `MIGRATIONS` in `src/db/db.ts`. Never edit a released one.
- Use `writeTransaction` for writes that span several statements after startup.
