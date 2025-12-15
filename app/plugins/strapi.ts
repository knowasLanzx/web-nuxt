export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()

  const strapi = $fetch.create({
    baseURL: `${config.public.strapiUrl}/api`,
  })

  return {
    provide: {
      strapi,
    },
  }
})
