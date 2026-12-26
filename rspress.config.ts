import * as path from 'node:path';
import { defineConfig } from '@rspress/core';

export default defineConfig({
  root: path.join(__dirname, 'docs'),
  base: "/clamav-gui/",
  title: 'ClamAV GUI',
  description: 'A multilingual Rspress documentation site.',
  lang: 'en',
  icon: '/rspress-icon.png',
  logo: {
    light: '/rspress-light-logo.png',
    dark: '/rspress-dark-logo.png',
  },
  locales: [
    {
      lang: 'en',
      label: 'English',
      title: 'ClamAV GUI',
      description: 'A multilingual Rspress documentation site.',
    },
  ],
  themeConfig: {
    socialLinks: [
      {
        icon: 'github',
        mode: 'link',
        content: 'https://github.com/ArsenTech/clamav-gui',
      },
    ],
  },
});
