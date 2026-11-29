import './testing/polyfills';
import { webcrypto } from 'crypto';
import '@testing-library/jest-dom';

if (typeof global.crypto === 'undefined') {
  global.crypto = webcrypto;
}

afterEach(() => {
  localStorage.clear();
});
