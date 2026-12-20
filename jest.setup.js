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
