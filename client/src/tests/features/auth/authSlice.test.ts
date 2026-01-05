import authReducer, { logoutUser, loginUser, registerUser } from '../../../features/auth/authSlice';
import api from '../../../api/axios';

jest.mock('../../../api/axios');

const mockedApi = api as jest.Mocked<typeof api>;

describe('authSlice', () => {

  const initialState = {
    user: null,
    token: null,
    status: 'idle' as const,
    error: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  it('should handle initial state', () => {
    expect(authReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  describe('Reducers', () => {
    it('should handle logout', () => {
      const loggedInState = {
        user: { id: 1 },
        token: 'abc',
        status: 'succeeded' as const,
        error: null
      };
      const actual = authReducer(loggedInState, logoutUser.fulfilled(undefined, '', undefined));
      expect(actual).toEqual({ ...initialState, status: 'idle' });
    });
  });

  describe('Extra Reducers (Login)', () => {
    it('should set loading on pending', () => {
      const state = authReducer(initialState, { type: loginUser.pending.type });
      expect(state.status).toBe('loading');
      expect(state.error).toBeNull();
    });

    it('should set succeeded on fulfilled', () => {
      const payload = { user: { id: 1 }, token: 'abc' };
      const state = authReducer(initialState, { type: loginUser.fulfilled.type, payload });
      expect(state.status).toBe('succeeded');
      expect(state.token).toBe('abc');
      expect(state.user).toEqual(payload.user);
      expect(localStorage.getItem('token')).toBe('abc');
    });

    it('should set failed on rejected', () => {
      const state = authReducer(initialState, { type: loginUser.rejected.type, payload: 'Error' });
      expect(state.status).toBe('failed');
      expect(state.error).toBe('Error');
    });
  });

  describe('Extra Reducers (Register)', () => {
    it('should set loading on pending', () => {
      const state = authReducer(initialState, { type: registerUser.pending.type });
      expect(state.status).toBe('loading');
    });

    it('should set succeeded on fulfilled', () => {
      const payload = { user: { id: 2 }, token: 'xyz' };
      const state = authReducer(initialState, { type: registerUser.fulfilled.type, payload });
      expect(state.status).toBe('succeeded');
      expect(state.token).toBe('xyz');
    });

    it('should set failed on rejected', () => {
      const state = authReducer(initialState, { type: registerUser.rejected.type, payload: 'Error' });
      expect(state.status).toBe('failed');
      expect(state.error).toBe('Error');
    });
  });

  describe('Async Thunks', () => {
    describe('loginUser', () => {
      it('should fulfill when API succeeds', async () => {
        const mockUser = { id: 1, email: 'test@test.com' };
        const mockToken = 'token123';
        mockedApi.post.mockResolvedValueOnce({
          data: { user: mockUser, token: mockToken }
        });

        const dispatch = jest.fn();
        const thunk = loginUser({ email: 'e', password: 'p' });

        await thunk(dispatch, () => { }, undefined);

        const { calls } = dispatch.mock;
        expect(calls).toHaveLength(2);

        expect(calls[0][0].type).toBe('auth/login/pending');
        expect(calls[1][0].type).toBe('auth/login/fulfilled');
        expect(calls[1][0].payload).toEqual({ user: mockUser, token: mockToken });
      });

      it('should reject when API fails', async () => {
        mockedApi.post.mockRejectedValueOnce({
          response: { data: { error: 'Invalid creds' } }
        });

        const dispatch = jest.fn();
        const thunk = loginUser({ email: 'e', password: 'p' });
        await thunk(dispatch, () => { }, undefined);

        const { calls } = dispatch.mock;
        expect(calls[1][0].type).toBe('auth/login/rejected');
        expect(calls[1][0].payload).toBe('Invalid creds');
      });

      it('should reject with default error message when API returns no data', async () => {
        mockedApi.post.mockRejectedValueOnce(new Error('Network Error'));

        const dispatch = jest.fn();
        const thunk = loginUser({ email: 'e', password: 'p' });
        await thunk(dispatch, () => { }, undefined);

        const { calls } = dispatch.mock;
        expect(calls[1][0].payload).toBe('Login failed');
      });
    });

    describe('registerUser', () => {
      it('should fulfill when API succeeds', async () => {
        const mockUser = { id: 2 };
        const mockToken = 'tok';
        mockedApi.post.mockResolvedValueOnce({
          data: { user: mockUser, token: mockToken }
        });

        const dispatch = jest.fn();
        const thunk = registerUser({ email: 'e', password: 'p', tenantName: 't' });
        await thunk(dispatch, () => { }, undefined);

        const { calls } = dispatch.mock;
        expect(calls[1][0].type).toBe('auth/register/fulfilled');
      });

      it('should reject when API fails', async () => {
        mockedApi.post.mockRejectedValueOnce({
          response: { data: { error: 'Exists' } }
        });

        const dispatch = jest.fn();
        const thunk = registerUser({ email: 'e', password: 'p', tenantName: 't' });
        await thunk(dispatch, () => { }, undefined);

        const { calls } = dispatch.mock;
        expect(calls[1][0].type).toBe('auth/register/rejected');
        expect(calls[1][0].payload).toBe('Exists');
      });

      it('should reject with default error message when API returns no data', async () => {
        mockedApi.post.mockRejectedValueOnce(new Error('Network Error'));

        const dispatch = jest.fn();
        const thunk = registerUser({ email: 'e', password: 'p', tenantName: 't' });
        await thunk(dispatch, () => { }, undefined);

        const { calls } = dispatch.mock;
        expect(calls[1][0].payload).toBe('Registration failed');
      });
    });

    describe('logoutUser', () => {
      it('should remove items from localstorage', async () => {
        localStorage.setItem('token', 't');
        localStorage.setItem('user', 'u');

        const dispatch = jest.fn();
        const thunk = logoutUser();
        await thunk(dispatch, () => { }, undefined);

        expect(localStorage.getItem('token')).toBeNull();
        expect(localStorage.getItem('user')).toBeNull();
      });
    });
  });
});
