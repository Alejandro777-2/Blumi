// Shared by responsive.spec.ts and the report teardown (a spec file cannot be imported from outside Playwright).
export const VIEWPORTS = [
  [320, 568], [360, 640], [375, 667], [390, 844], [412, 915], [430, 932],
  [768, 1024], [1024, 768], [1366, 768], [1920, 1080], [844, 390],
] as const
export const SCREENS = ['home', 'streak', 'progress', 'weekDone', 'broken', 'rewards', 'level', 'howItWorks', 'celebration'] as const
