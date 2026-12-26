/* eslint-env jest */
// Native modules have no JS implementation under Jest; replace them with small fakes.

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map();
  const api = {
    getItem: jest.fn(async (k) => (store.has(k) ? store.get(k) : null)),
    setItem: jest.fn(async (k, v) => void store.set(k, v)),
    removeItem: jest.fn(async (k) => void store.delete(k)),
    getAllKeys: jest.fn(async () => [...store.keys()]),
    getMany: jest.fn(async (keys) => Object.fromEntries(keys.map((k) => [k, store.get(k) ?? null]))),
    setMany: jest.fn(async (entries) => {
      for (const [k, v] of Object.entries(entries)) store.set(k, v);
    }),
    removeMany: jest.fn(async (keys) => {
      for (const k of keys) store.delete(k);
    }),
    clear: jest.fn(async () => store.clear()),
  };
  return { __esModule: true, default: api, ...api };
});

jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true,
  default: { fetch: jest.fn(async () => ({ isConnected: false })), addEventListener: jest.fn(() => jest.fn()) },
}));

jest.mock('react-native-config', () => ({ __esModule: true, default: {} }));

jest.mock('react-native-iap', () => ({
  __esModule: true,
  ErrorCode: { UserCancelled: 'user-cancelled' },
  initConnection: jest.fn(async () => false),
  endConnection: jest.fn(async () => true),
  fetchProducts: jest.fn(async () => []),
  requestPurchase: jest.fn(),
  finishTransaction: jest.fn(),
  getAvailablePurchases: jest.fn(async () => []),
  purchaseUpdatedListener: jest.fn(() => ({ remove: jest.fn() })),
  purchaseErrorListener: jest.fn(() => ({ remove: jest.fn() })),
}));

jest.mock('lucide-react-native', () => {
  const React = require('react');
  return new Proxy({ __esModule: true }, {
    get: (target, name) => (name in target ? target[name] : () => React.createElement('Icon', { name })),
  });
});

jest.mock('react-native-svg', () => {
  const React = require('react');
  const make = (name) => (props) => React.createElement(name, props, props.children);
  return new Proxy({ __esModule: true }, {
    get: (target, name) => (name in target ? target[name] : name === 'default' ? make('Svg') : make(String(name))),
  });
});

jest.mock('react-native-linear-gradient', () => {
  const React = require('react');
  return { __esModule: true, default: (props) => React.createElement('LinearGradient', props, props.children) };
});

// Rewarded ads: native SDK, so tests get a stand-in.
jest.mock('react-native-google-mobile-ads', () => {
  const noop = () => {};
  return {
    __esModule: true,
    default: () => ({ initialize: jest.fn(async () => []) }),
    AdsConsent: {
      gatherConsent: jest.fn(async () => ({ canRequestAds: true, privacyOptionsRequirementStatus: 'NOT_REQUIRED' })),
      getConsentInfo: jest.fn(async () => ({ canRequestAds: true, privacyOptionsRequirementStatus: 'NOT_REQUIRED' })),
      showPrivacyOptionsForm: jest.fn(async () => ({})),
    },
    AdsConsentPrivacyOptionsRequirementStatus: { REQUIRED: 'REQUIRED', NOT_REQUIRED: 'NOT_REQUIRED', UNKNOWN: 'UNKNOWN' },
    RewardedAd: { createForAdRequest: jest.fn(() => ({ addAdEventListener: () => noop, load: noop, show: async () => {} })) },
    RewardedAdEventType: { LOADED: 'rewarded_loaded', EARNED_REWARD: 'rewarded_earned_reward' },
    AdEventType: { CLOSED: 'closed', ERROR: 'error' },
    TestIds: { REWARDED: 'test-rewarded' },
  };
});

jest.mock('react-native-file-access', () => {
  const files = new Map();
  const FileSystem = {
    exists: jest.fn(async (p) => files.has(p) || [...files.keys()].some((k) => k.startsWith(`${p}/`))),
    mkdir: jest.fn(async (p) => p),
    ls: jest.fn(async (p) => [...files.keys()].filter((k) => k.startsWith(`${p}/`)).map((k) => k.slice(p.length + 1))),
    fetch: jest.fn(async (_url, init) => {
      files.set(init.path, 'data');
      return { ok: true, status: 200, statusText: 'OK', headers: {}, url: _url, redirected: false };
    }),
    mv: jest.fn(async (a, b) => {
      files.set(b, files.get(a));
      files.delete(a);
    }),
    unlink: jest.fn(async (p) => {
      for (const k of [...files.keys()]) if (k === p || k.startsWith(`${p}/`)) files.delete(k);
    }),
    statDir: jest.fn(async (p) =>
      [...files.keys()].filter((k) => k.startsWith(`${p}/`)).map((k) => ({ filename: k, path: k, size: 4, type: 'file', lastModified: 0 })),
    ),
    writeFile: jest.fn(async (p, data) => {
      files.set(p, data);
    }),
    readFile: jest.fn(async (p) => {
      if (!files.has(p)) throw new Error(`No such file: ${p}`);
      return files.get(p);
    }),
    __files: files,
  };
  return { __esModule: true, FileSystem, Dirs: { CacheDir: '/cache', DocumentDir: '/docs' } };
});

// The library's own mock; its package exports hide the CommonJS build, so load it by path.
jest.mock('react-native-audio-api', () =>
  require(require('path').join(__dirname, 'node_modules/react-native-audio-api/lib/commonjs/mock/index.js')),
);

// Sign in with Apple: tests set performRequest's answer.
jest.mock('@invertase/react-native-apple-authentication', () => {
  const AppleButton = () => null;
  AppleButton.Style = { WHITE: 'White', BLACK: 'Black', WHITE_OUTLINE: 'WhiteOutline' };
  AppleButton.Type = { CONTINUE: 'Continue', SIGN_IN: 'SignIn' };
  const appleAuth = {
    isSupported: true,
    performRequest: jest.fn(async () => ({ identityToken: 'apple-token', authorizationCode: 'apple-code', user: 'apple-user' })),
    Operation: { LOGIN: 1 },
    Scope: { EMAIL: 0, FULL_NAME: 1 },
    Error: { CANCELED: '1001' },
  };
  return { __esModule: true, default: appleAuth, appleAuth, AppleButton };
});

// Google sign-in: tests set signIn's answer.
jest.mock('@react-native-google-signin/google-signin', () => {
  const statusCodes = { SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED', IN_PROGRESS: 'IN_PROGRESS', PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE' };
  return {
    __esModule: true,
    GoogleSignin: {
      configure: jest.fn(),
      hasPlayServices: jest.fn(async () => true),
      signIn: jest.fn(async () => ({ type: 'success', data: { idToken: 'google-token', user: { email: 'a@b.c' } } })),
      signOut: jest.fn(async () => null),
    },
    statusCodes,
    isErrorWithCode: (e) => !!e && typeof e === 'object' && 'code' in e,
    isSuccessResponse: (r) => r?.type === 'success',
  };
});
