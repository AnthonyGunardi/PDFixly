import api from '../../api/axios';


// Mock axios create to prevent actual network calls processing but we need the interceptor logic
// Since api is an instance exported, we can check its interceptors.
// However, testing interceptors usually involves ejecting them or mocking the internal handlers.
// A simpler way for this codebase is to mock localStorage and verify the config object transformation.

describe('Axios Interceptor', () => {
  let requestInterceptor: any;

  beforeAll(() => {
    // Access the private header interceptor
    // @ts-ignore
    requestInterceptor = api.interceptors.request.handlers[0].fulfilled;
  });

  beforeEach(() => {
    localStorage.clear();
  });

  it('should add Authorization header if token exists', () => {
    localStorage.setItem('token', 'test-token');
    const config = { headers: {} };

    const result = requestInterceptor(config);

    expect(result.headers['Authorization']).toBe('Bearer test-token');
  });

  it('should not add Authorization header if token is missing', () => {
    const config = { headers: {} };
    const result = requestInterceptor(config);
    expect(result.headers['Authorization']).toBeUndefined();
  });

  it('should handle interceptor error', async () => {
    // @ts-ignore
    const errorInterceptor = api.interceptors.request.handlers[0].rejected;
    const error = new Error('Test Error');
    await expect(errorInterceptor(error)).rejects.toThrow('Test Error');
  });
});
