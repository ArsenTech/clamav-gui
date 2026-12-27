import * as path from 'node:path';
import { defineConfig } from '@rspress/core';

export default defineConfig({
  root: path.join(__dirname, 'docs'),
  base: "/clamav-gui/",
  title: 'ClamAV GUI',
  description: 'A documentation site of ArsenTech\'s ClamAV GUI',
  lang: 'en',
  icon: '/logo-icon.png',
  logo: {
    light: '/logo-light.png',
    dark: '/logo-dark.png',
  },
  locales: [
    {
      lang: 'en',
      label: 'English',
      title: 'ClamAV GUI',
      description: 'A documentation site of ArsenTech\'s ClamAV GUI',
    },
  ],
  themeConfig: {
    lastUpdated: true,
    socialLinks: [
      {
        icon: 'github',
        mode: 'github-stars',
        content: 'https://github.com/ArsenTech/clamav-gui',
      },
      {
        icon: "youtube",
        mode: "link",
        content: "https://www.youtube.com/@ArsenTech"
      },
    ],
    footer: {
      message: `© ${new Date().getFullYear()} <a href="https://github.com/ArsenTech" target="_blank" rel="noopener nofollow noreferrer">ArsenTech</a>`,
    },
  },
});
