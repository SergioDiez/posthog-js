import { defineNuxtModule, addPlugin, createResolver, addServerPlugin } from '@nuxt/kit'
import { execSync } from 'node:child_process'
import type { PostHogConfig } from 'posthog-js'
import type { PostHogOptions } from 'posthog-node'

export interface ModuleOptions {
  host: string
  publicApiKey: string
  nuxt: {
    exceptionAutoCaptureEnabled?: boolean
    configOverride?: Partial<PostHogConfig>
  }
  nitro: {
    exceptionAutoCaptureEnabled?: boolean
    configOverride?: PostHogOptions
  }
  sourceMaps:
    | {
        enabled: false
        privateApiKey?: string
        envId?: string
        version?: string
        project?: string
      }
    | {
        enabled: true
        privateApiKey: string
        envId: string
        version?: string
        project?: string
      }
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@posthog/nuxt',
    configKey: 'posthog',
    compatibility: {
      nuxt: '>=3.7.0',
    },
  },
  defaults: () => ({
    host: 'https://us.i.posthog.com',
    nuxt: {
      exceptionAutoCaptureEnabled: false,
      configOverride: {},
    },
    nitro: {
      exceptionAutoCaptureEnabled: false,
      configOverride: {},
    },
  }),
  setup(options, nuxt) {
    const resolver = createResolver(import.meta.url)
    addPlugin(resolver.resolve('./runtime/vue-plugin'))
    addServerPlugin(resolver.resolve('./runtime/nitro-plugin'))

    // general
    nuxt.options.runtimeConfig.public.posthogPublicKey =
      nuxt.options.runtimeConfig.public.posthogPublicKey || options.publicApiKey
    nuxt.options.runtimeConfig.public.posthogHost = nuxt.options.runtimeConfig.public.posthogHost || options.host

    // nuxt specific
    nuxt.options.runtimeConfig.public.nuxtExceptionAutoCaptureEnabled =
      nuxt.options.runtimeConfig.public.nuxtExceptionAutoCaptureEnabled || options.nuxt.exceptionAutoCaptureEnabled
    nuxt.options.runtimeConfig.public.nuxtPosthogClientConfigOverride =
      nuxt.options.runtimeConfig.public.nuxtPosthogClientConfigOverride || options.nuxt.configOverride

    // nitro specific
    nuxt.options.runtimeConfig.public.nitroExceptionAutoCaptureEnabled =
      nuxt.options.runtimeConfig.public.nitroExceptionAutoCaptureEnabled || options.nitro.exceptionAutoCaptureEnabled
    nuxt.options.runtimeConfig.public.nitroPosthogClientConfigOverride =
      nuxt.options.runtimeConfig.public.nitroPosthogClientConfigOverride || options.nitro.configOverride

    if (!options.sourceMaps.enabled) {
      return
    }

    nuxt.hooks.hook('nitro:build:public-assets', async () => {
      execSync('posthog-cli sourcemap inject --directory .output/public')
    })

    nuxt.hooks.hook('close', async () => {
      execSync('posthog-cli sourcemap inject --directory .output/server/chunks')

      const publicUploadCmd = [
        `POSTHOG_CLI_ENV_ID=${options.sourceMaps.envId}`,
        `POSTHOG_CLI_TOKEN=${options.sourceMaps.privateApiKey}`,
        `posthog-cli --host ${options.host} sourcemap upload --directory .output/public`,
        options.sourceMaps.version ? `--version ${options.sourceMaps.version}` : '',
        options.sourceMaps.project ? `--project ${options.sourceMaps.project}` : '',
      ]
        .filter(Boolean)
        .join(' ')

      try {
        execSync(publicUploadCmd)
      } catch (error) {
        console.error('PostHog sourcemap upload failed:', error)
      }

      const serverUploadCmd = [
        `POSTHOG_CLI_ENV_ID=${options.sourceMaps.envId}`,
        `POSTHOG_CLI_TOKEN=${options.sourceMaps.privateApiKey}`,
        `posthog-cli --host ${options.host} sourcemap upload --directory .output/server/chunks`,
        options.sourceMaps.version ? `--version ${options.sourceMaps.version}` : '',
        options.sourceMaps.project ? `--project ${options.sourceMaps.project}` : '',
      ]
        .filter(Boolean)
        .join(' ')

      try {
        execSync(serverUploadCmd)
      } catch (error) {
        console.error('PostHog sourcemap upload failed:', error)
      }
    })
  },
})
