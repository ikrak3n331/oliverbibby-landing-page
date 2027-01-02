import { defineConfig } from 'vite';
import { resolve } from 'path';

// The date on /ai/this-website/: each change to the site builds it again, so this is the day it was last updated
process.env.VITE_BUILT = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Australia/Melbourne' });

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        contact: resolve(__dirname, 'contact.html'),
        ai: resolve(__dirname, 'ai/index.html'), // unlisted: nothing outside /ai/ links to it or its project pages
        ai_deckcaster: resolve(__dirname, 'ai/deckcaster/index.html'),
        ai_cue_mand_and_conquer: resolve(__dirname, 'ai/cue-mand-and-conquer/index.html'),
        ai_silly_sums: resolve(__dirname, 'ai/silly-sums/index.html'),
        ai_rippleforce: resolve(__dirname, 'ai/rippleforce/index.html'),
        ai_this_website: resolve(__dirname, 'ai/this-website/index.html'),
        ai_the_attention_economy: resolve(__dirname, 'ai/the-attention-economy/index.html'),
        ai_free_figma_templates: resolve(__dirname, 'ai/free-figma-templates/index.html'),
        ai_salesforce_apps: resolve(__dirname, 'ai/salesforce-apps/index.html'),
        ai_treasure_dig: resolve(__dirname, 'ai/treasure-dig/index.html'),
        ai_images_and_video: resolve(__dirname, 'ai/images-and-video/index.html'),
        advertising: resolve(__dirname, 'work/advertising.html'),
        connected: resolve(__dirname, 'work/connected-experience.html'),
        ripple: resolve(__dirname, 'work/ripple-system.html'),
        student: resolve(__dirname, 'work/student-travel.html'),
        target: resolve(__dirname, 'work/target-microsite.html'),
        work_based: resolve(__dirname, 'work/work-based-learning.html'),
        previous: resolve(__dirname, 'work/previous-work.html'),
        // The old dark site, kept as a backup at /dark/
        dark_main: resolve(__dirname, 'dark/index.html'),
        dark_contact: resolve(__dirname, 'dark/contact.html'),
        dark_advertising: resolve(__dirname, 'dark/work/advertising.html'),
        dark_connected: resolve(__dirname, 'dark/work/connected-experience.html'),
        dark_ripple: resolve(__dirname, 'dark/work/ripple-system.html'),
        dark_student: resolve(__dirname, 'dark/work/student-travel.html'),
        dark_target: resolve(__dirname, 'dark/work/target-microsite.html'),
        dark_work_based: resolve(__dirname, 'dark/work/work-based-learning.html'),
      },
    },
  },
});
