// Polyfills for Firebase Compat in React Native
if (typeof window === 'undefined') {
  global.window = global;
}

// Ensure window has event listeners (required by some web libraries)
if (!global.window.addEventListener) {
  global.window.addEventListener = () => {};
}
if (!global.window.removeEventListener) {
  global.window.removeEventListener = () => {};
}

if (typeof document === 'undefined') {
  global.document = {
    createElement: () => ({}),
    getElementsByTagName: () => [],
    addEventListener: () => {},
    removeEventListener: () => {},
    cookie: '',
  };
}

if (typeof navigator === 'undefined') {
    global.navigator = {
        userAgent: 'ReactNative',
    };
}
