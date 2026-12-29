# Storefront and administration panel

The React front end of the [Videogame Store](../README.md), built with Vite and Tailwind CSS.

```sh
npm ci
npm run dev      # http://localhost:5173, needs the API on port 4000
npm run build    # production build into dist/
npm run lint
```

| Path | Content |
| --- | --- |
| `src/pages/tienda` | Shop |
| `src/pages/crud` | Administration panel, loaded on demand |
| `src/context` | State and API calls per area |
| `src/textos` | German and English wording; the Spanish text is the key |

Setup, demo mode and hosting are described in the [main README](../README.md).
