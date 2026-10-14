# GiroscopePage

Vite + React + TypeScript app with the [Rive](https://rive.app) WebGL2 runtime.

## Scripts

```bash
npm run dev
npm run build
npm run preview
```

## Deploy to Cloudflare

Run `npm run deploy` to build and deploy the site to https://links.aauburn.com.
The Cloudflare account and custom domain are configured in `wrangler.jsonc`.
Sign in with `npx wrangler login` before deploying from a new machine.

## Using your own `.riv` file

1. Put the file in `public/`, e.g. `public/gyro.riv`.
2. Point `useRive` at it:

```tsx
const { RiveComponent } = useRive({
  src: '/gyro.riv',
  stateMachines: 'State Machine 1',
  autoplay: true,
})
```

The canvas sizes itself from `.rive-stage`. Keep that container’s width and height defined or nothing will render.

Docs: [Rive React runtime](https://rive.app/docs/runtimes/react/react)
