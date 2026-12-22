import { App } from 'uWebSockets.js';
import { router } from './router.ts';

export const app = App().any('/*', router);
