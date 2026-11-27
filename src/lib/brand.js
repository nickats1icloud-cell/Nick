/** AtsiWorks brand constants, in one place. */
export const BRAND = 'AtsiWorks'
export const BRAND_JP = 'アツィワークス'
export const INSTAGRAM_HANDLE = '@atsiworks'
export const INSTAGRAM_URL = 'https://www.instagram.com/atsiworks/'

/** Social profiles, in the order they appear on the site. */
export const SOCIALS = [
  { id: 'instagram', label: 'Instagram', handle: '@atsiworks', url: INSTAGRAM_URL },
  { id: 'tiktok', label: 'TikTok', handle: '@atsiworks', url: 'https://www.tiktok.com/@atsiworks' },
  { id: 'facebook', label: 'Facebook', handle: 'AtsiWorks', url: 'https://www.facebook.com/AtsiWorks/' },
]

/** Path to a file in `public/brand/`, with the right GitHub Pages base. */
export const brandAsset = (file) => `${import.meta.env.BASE_URL}brand/${file}`
