// Builds a daily draft off the main thread so the page can show progress while shops are screened.
import { dailyDraft } from './team.js?v=21.1';

self.addEventListener('message', ({ data: { day, version } }) => {
  let reported = 0;
  const draft = dailyDraft(day, version, undefined, progress => {
    if (progress - reported < 0.02) return;
    reported = progress;
    self.postMessage({ progress });
  });
  self.postMessage({ draft });
});
