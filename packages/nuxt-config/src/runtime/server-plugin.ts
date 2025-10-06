import { PostHog } from 'posthog-node'
import { uuidv7 } from '@posthog/core/vendor/uuidv7'

export default defineNitroPlugin((nitroApp) => {
  console.log('Initializing posthog plugin...')

  const runtimeConfig = useRuntimeConfig()
  const host = runtimeConfig.public.posthogHost as string
  const apiKey = runtimeConfig.public.posthogPublicKey as string
  const exceptionAutoCaptureEnabled = (runtimeConfig.public.exceptionAutoCaptureEnabled as boolean) || false

  const client = new PostHog(apiKey, {
    host: host,
  })

  nitroApp.hooks.hook('error', async (error, { event }) => {
    if (!exceptionAutoCaptureEnabled) {
      console.log('Exception auto capture is disabled')
      return
    }

    console.log('Capturing error...')
    console.log(error)
    client.captureException(error, uuidv7(), {
      $process_person_profile: false,
      path: event?.path,
      method: event?.method,
    })
  })
})
