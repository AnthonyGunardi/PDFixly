const cache = require('../../utils/cache');

describe('Cache Util', () => {
  it('should be an instance of NodeCache', () => {
    expect(cache).toBeDefined();
    expect(typeof cache.get).toBe('function');

    expect(typeof cache.set).toBe('function');
  });
});
