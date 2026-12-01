import { After, Before, setWorldConstructor } from '@cucumber/cucumber';
import { FlugplanerWorld } from './world.js';

setWorldConstructor(FlugplanerWorld);

Before(async function () {
  await this.reset();
});

After(async function () {
  await this.cleanup();
});
