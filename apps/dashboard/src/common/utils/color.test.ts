import { describe, expect, it } from 'vite-plus/test'

import { contrastRatio, mixColor, readableTextOn } from './color'

describe('color utilities', () => {
  it('mixes towards white and black', () => {
    expect(mixColor('#000000', 0.5)).toBe('#808080')
    expect(mixColor('#FFFFFF', -0.2)).toBe('#cccccc')
  })

  it('computes WCAG contrast', () => {
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 0)
  })

  it('picks a readable text colour', () => {
    expect(readableTextOn('#0E6F62')).toBe('#FFFFFF')
    expect(readableTextOn('#E6E8EC')).toBe('#16181D')
  })
})
