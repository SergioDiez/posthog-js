import { PostHog } from 'posthog-node'
import { uuidv7 } from '@posthog/core/vendor/uuidv7'

export default defineNitroPlugin((nitroApp) => {
  const runtimeConfig = useRuntimeConfig()
  const host = runtimeConfig.public.posthogHost as string
  const apiKey = runtimeConfig.public.posthogPublicKey as string
  const exceptionAutoCaptureEnabled = (runtimeConfig.public.nitroExceptionAutoCaptureEnabled as boolean) || false
  const configOverride = runtimeConfig.public.nitroPosthogClientConfigOverride as Record<string, any>

  const client = new PostHog(apiKey, {
    host: host,
    ...configOverride,
  })

  nitroApp.hooks.hook('error', async (error, { event }) => {
    if (!exceptionAutoCaptureEnabled) {
      return
    }

    client.captureException(error, uuidv7(), {
      $process_person_profile: false,
      path: event?.path,
      method: event?.method,
    })
  })
})
