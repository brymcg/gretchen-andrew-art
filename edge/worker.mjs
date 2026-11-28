import redirectsText from '../public/_redirects';
import { createRouter } from './router.mjs';

const route = createRouter(redirectsText);

export default {
  fetch(request, env) {
    return route(request, env);
  },
};
