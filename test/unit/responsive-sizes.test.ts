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

  it('should use w-descriptor for mixed vw and px sizes (existing behavior)', () => {
    const result = $img.getSizes('/image.png', {
      sizes: 'xs:100vw md:300px lg:400px',
      modifiers: { width: 1000, height: 500 }
    })
    
    console.log('Mixed units result:', result)
    
    // Should use w-descriptor for mixed units (original behavior)
    expect(result.srcset).toMatch(/w/)
    expect(result.srcset).not.toMatch(/ \d+x/)  // No x-descriptor suffix like " 1x"
    // Should contain both computed viewport widths and pixel widths
    expect(result.srcset).toMatch(/300w/)
    expect(result.srcset).toMatch(/400w/)
  })

  it('should handle % units as responsive', () => {
    const result = $img.getSizes('/image.png', {
      sizes: '50%',
      modifiers: {}
    })
    
    console.log('Percentage result:', result)
    
    // Should use responsive mode with width candidates
    expect(result.srcset).not.toMatch(/\b[12]w\b/)
    expect(result.srcset).toMatch(/320w.*640w/)
  })

  it('should handle vmin/vmax units as responsive', () => {
    const result = $img.getSizes('/image.png', {
      sizes: '50vmin',
      modifiers: {}
    })
    
    console.log('vmin result:', result)
    
    // Should use responsive mode with width candidates
    expect(result.srcset).not.toMatch(/\b[12]w\b/)
    expect(result.srcset).toMatch(/320w.*640w/)
  })

  it('should respect custom widths if provided', () => {
    // Mock custom widths
    const customMockProvider = defineProvider({
      getImage: (src: string, { modifiers }: any) => {
        const params = []
        if (modifiers?.width) {
          const height = modifiers.height || modifiers.width
          params.push(`s_${modifiers.width}x${height}`)
        }
        return { url: `/_ipx/${params.join('&')}${src}` }
      }
    })

    const customImg = createImage({
      runtimeConfig: {} as any,
      provider: 'ipx',
      providers: {
        ipx: {
          setup: customMockProvider,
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
      },
      // Mock custom widths
      ...(({ widths: [400, 800, 1200] }) as any)
    })

    const result = customImg.getSizes('/image.png', {
      sizes: '100vw',
      modifiers: {}
    })
    
    console.log('Custom widths result:', result)
    
    // Should use the custom widths instead of defaults
    expect(result.srcset).toMatch(/400w.*800w.*1200w/)
    expect(result.srcset).not.toMatch(/320w/)
  })

  it('should enforce minimum width', () => {
    const customMockProvider = defineProvider({
      getImage: (src: string, { modifiers }: any) => {
        const params = []
        if (modifiers?.width) {
          const height = modifiers.height || modifiers.width
          params.push(`s_${modifiers.width}x${height}`)
        }
        return { url: `/_ipx/${params.join('&')}${src}` }
      }
    })

    const customImg = createImage({
      runtimeConfig: {} as any,
      provider: 'ipx',
      providers: {
        ipx: {
          setup: customMockProvider,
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
        xs: 100, // Below default minimum of 320
        sm: 640,
      },
      nuxt: {
        baseURL: '/'
      }
    })

    const result = customImg.getSizes('/image.png', {
      sizes: '100vw',
      modifiers: {}
    })
    
    console.log('Minimum width result:', result)
    
    // Should not include widths below 320px
    expect(result.srcset).not.toMatch(/100w/)
    expect(result.srcset).toMatch(/640w/)
  })
})