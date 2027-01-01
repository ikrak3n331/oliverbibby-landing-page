import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        contact: resolve(__dirname, 'contact.html'),
        advertising: resolve(__dirname, 'work/advertising.html'),
        connected: resolve(__dirname, 'work/connected-experience.html'),
        ripple: resolve(__dirname, 'work/ripple-system.html'),
        student: resolve(__dirname, 'work/student-travel.html'),
        target: resolve(__dirname, 'work/target-microsite.html'),
        work_based: resolve(__dirname, 'work/work-based-learning.html'),
        officeworks: resolve(__dirname, 'work/officeworks.html'),
        bupa: resolve(__dirname, 'work/bupa-campaigns.html'),
        jeep: resolve(__dirname, 'work/jeep-partner-program.html'),
        nova: resolve(__dirname, 'work/nova-entertainment.html'),
        previous_a: resolve(__dirname, 'work/previous-work-a.html'),
        previous_b: resolve(__dirname, 'work/previous-work-b.html'),
        previous_c: resolve(__dirname, 'work/previous-work-c.html'),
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
