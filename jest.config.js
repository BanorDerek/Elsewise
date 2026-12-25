module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  testTimeout: 20000,
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/backend/', '/__tests__/helpers/'],
};
