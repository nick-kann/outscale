import { choose } from './general.js';

self.onmessage = ({ data: { view, seed } }) => {
  self.postMessage(choose(view, seed));
};
