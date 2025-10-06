# PostHog Nuxt module

- provides posthog client and auto exception capture for Vue and Nitro,
- handles sourcemap configuration and upload for the PostHog Error Tracking product.

Please see the main [PostHog Error Tracking docs](https://posthog.com/docs/error-tracking).

## Usage

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@posthog/nuxt'], // Add module reference here
  sourcemap: { client: 'hidden' }, // Make sure to set it (otherwise client sourcemaps will not be generated)
  nitro: {
    rollupConfig: {
      output: {
        sourcemapExcludeSources: false, // Make sure to set it (otherwise server sourcemaps will not be generated)
      },
    },
  },
  posthog: {
    host: 'http://localhost:8010', // (optional) Host URL, defaults to https://us.posthog.com
    publicApiKey: 'public api key', // Your public web snippet key. You can find it in settings
    nuxt: {
      exceptionAutoCaptureEnabled: true, // Enables vue runtime plugin which forwards exceptions caught via vue:error hook
      configOverrride?: Partial<PostHogConfig> // (optional) It will be passed to the posthog-js client on init in vue
    },
    nitro: {
      exceptionAutoCaptureEnabled: true, // Enables nuxt runtime plugin which forwards exceptions caught via error hook
      configOverrride?: PostHogOptions // (optional) It will be passed to the posthog-node client on init in nitro
    },
    sourceMaps: {
      enabled: true, // Enables sourcemaps generation and upload
      envId: '2', // (optionalEnvironment ID, see https://app.posthog.com/settings/environment#variables
      project: 'my-application', // (optional) Project name, defaults to repository name
      version: '1.0.0', // (optional) Release version, defaults to current git commit
      privateApiKey: 'private api key', // Your personal API key. You can generate it in settings -> Personal API keys
    },
  },
})
```

## FAQ

```
Q: I see typescript errors in the posthog config after adding this module
A: It is possible that after adding a new module to `modules` typescript will complain about types. Solution is to remove `.nuxt` directory and regenerate it by running `build` command you are using. This will properly regenerate config types.
```

```
Q: I see stack traces but I do not see line context in error tracking tab
A: Double check whether you enabled sourcemaps generation in the nuxt config both for vue and nitro. It is covered in the docs.
```

## Questions?

### [Check out our community page.](https://posthog.com/posts)
