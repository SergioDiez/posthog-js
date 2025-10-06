export default defineEventHandler((event) => {
  // This route intentionally throws an error for testing purposes on the Nitro server side
  throw new Error('Test server error from Nitro')
})
