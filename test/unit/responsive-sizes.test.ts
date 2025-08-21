import { describe, it, expect, beforeEach } from 'vitest'
import { createImage } from '../../src/runtime/image'
import { defineProvider } from '../../src/runtime/utils/provider'

describe('Responsive sizes fix', () => {
  let $img: any

  beforeEach(() => {
    const mockProvider = defineProvider({
      getImage: (src: string, { modifiers }: any) => {
        const params = []
        if (modifiers?.width) {
          const height = modifiers.height || modifiers.width
          params.push(`s_${modifiers.width}x${height}`)
        }
        return { url: `/_ipx/${params.join('&')}${src}` }
      }
    })

    $img = createImage({
      runtimeConfig: {} as any,
      provider: 'ipx',
      providers: {
        ipx: {
          setup: mockProvider,
          defaults: {}
        }
      },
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

  it('reproduces 1w/2w issue with 100vw sizes', () => {
    const result = $img.getSizes('/image.png', {
      sizes: '100vw',
      modifiers: {}
    })
    
    console.log('Current result:', result)
    
    // This should NOT contain 1w or 2w entries
    expect(result.srcset).not.toMatch(/\b[12]w\b/)
  })

  it('reproduces issue with vw sizes without base width', () => {
    const result = $img.getSizes('/image.png', {
      sizes: 'sm:100vw md:50vw',
      modifiers: {}
    })
    
    console.log('Current result with sm/md vw:', result)
    
    // This should NOT contain 1w or 2w entries
    expect(result.srcset).not.toMatch(/\b[12]w\b/)
  })

  it('should use x-descriptor when width is set and no sizes', () => {
    const result = $img.getSizes('/image.png', {
      modifiers: { width: 300 },
      densities: '1x 2x'
    })
    
    console.log('x-descriptor result:', result)
    
    // Should use x-descriptor, not w-descriptor
    expect(result.srcset).toMatch(/1x.*2x/)
    expect(result.srcset).not.toMatch(/w/)
  })
})