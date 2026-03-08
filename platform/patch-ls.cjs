// Patch for Node.js 25: localStorage global conflicts with @typescript/vfs
Object.defineProperty(globalThis, 'localStorage', {
  get: () => undefined,
  set: () => {},
  configurable: true,
});
