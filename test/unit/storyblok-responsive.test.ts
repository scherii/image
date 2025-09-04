import { describe, it, expect, beforeEach } from 'vitest'
import { createImage } from '../../src/runtime/image'
import storyblokProvider from '../../src/runtime/providers/storyblok'

describe('Storyblok provider responsive sizes fix', () => {
  let $img: any

  beforeEach(() => {
    $img = createImage({
      runtimeConfig: {} as any,
      provider: 'storyblok',
      providers: {
        storyblok: {
          setup: storyblokProvider,
          defaults: {}
        }
      } as any,
      presets: {},
      alias: {},
      domains: [],
      densities: [1, 2],
      format: [],
      quality: 80,
      screens: {
        xs: 320,
        sm: 640,
        md: 768,
        lg: 1024,
        xl: 1280,
        '2xl': 1536
      },
      nuxt: {
        baseURL: '/'
      }
    })
  })

  it('should not generate 1w/2w with Storyblok provider when using 100vw', () => {
    const result = $img.getSizes('https://a.storyblok.com/f/12345/image.jpg', {
      sizes: '100vw',
      modifiers: {}
    })
    
    // Should NOT contain 1w or 2w entries
    expect(result.srcset).not.toMatch(/\b[12]w\b/)
    expect(result.srcset).toMatch(/320w.*640w.*768w/)
  })

  it('should use x-descriptor with Storyblok when width is set', () => {
    const result = $img.getSizes('https://a.storyblok.com/f/12345/image.jpg', {
      modifiers: { width: 400, height: 300 },
      densities: '1x 2x'
    })
    
    // Should use x-descriptor, not w-descriptor
    expect(result.srcset).toMatch(/ 1x,.*2x/)
    expect(result.sizes).toBeUndefined()
  })
})