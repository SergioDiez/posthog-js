export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('error', async (error, { event }) => {
    console.log('Captured nitro error inside nitro server plugin')
  })
})
