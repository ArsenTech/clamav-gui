import * as path from 'node:path';
import { defineConfig } from '@rspress/core';

export default defineConfig({
  root: path.join(__dirname, 'docs'),
  base: "/clamav-gui/",
  title: 'ClamAV GUI',
  description: 'A documentation site of ArsenTech\'s ClamAV GUI',
  lang: 'en',
  icon: '/logo-icon.webp',
  logo: {
    light: '/logo-light.webp',
    dark: '/logo-dark-logo.webp',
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
  },
});
