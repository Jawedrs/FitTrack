/* eslint-disable @typescript-eslint/no-require-imports */
import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';

// Reanimated and Worklets ship mocks that run animations synchronously in Jest (no native UI thread).
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);
