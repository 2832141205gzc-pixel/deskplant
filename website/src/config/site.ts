export const APP_DOWNLOAD_URL = './downloads/DeskPlant.exe'
export const GUIDE_PDF_URL = './downloads/园丁指南.pdf?v=web-2'
export const CONTACT_EMAIL = '3667825990@qq.com'

export const SITE_CONFIG = {
  appName: 'DeskPlant',
  appDownloadUrl: APP_DOWNLOAD_URL,
  appFileName: 'DeskPlant.exe',
  guidePdfUrl: GUIDE_PDF_URL,
  guideFileName: '园丁指南.pdf',
  contactEmail: CONTACT_EMAIL,
  contactMailto: `mailto:${CONTACT_EMAIL}`,
  supportedOs: 'Windows 10 / 11',
} as const
