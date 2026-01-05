import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Login from '../../pages/Login';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../../features/auth/authSlice';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// We need to use jest.requireActual to keep the reducer but mock the thunk

jest.mock('../../features/auth/authSlice', () => {
  const actual = jest.requireActual('../../features/auth/authSlice');
  return {
    __esModule: true,
    ...actual,
    default: actual.default,
    loginUser: jest.fn(() => ({ type: 'auth/login/pending' })), // Mock thunk to return a valid action
  };
});

import { loginUser } from '../../features/auth/authSlice';

const renderWithProviders = (
  ui: React.ReactElement,
  {
    preloadedState = {},
    store = configureStore({ reducer: { auth: authReducer }, preloadedState }),
  } = {}
) => {
  return render(
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={ui} />
          <Route path="/dashboard" element={<div>Dashboard</div>} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
};

describe('Login Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders login form', () => {
    renderWithProviders(<Login />);
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it('toggles password visibility', () => {
    renderWithProviders(<Login />);
    const passwordInput = screen.getByLabelText(/password/i);

    const buttons = screen.getAllByRole('button');

    const toggleButton = buttons.find(b => b.getAttribute('type') === 'button');

    expect(toggleButton).toBeDefined();
    expect(passwordInput).toHaveAttribute('type', 'password');

    if (toggleButton) {
      fireEvent.click(toggleButton);
      expect(passwordInput).toHaveAttribute('type', 'text');

      fireEvent.click(toggleButton);
      expect(passwordInput).toHaveAttribute('type', 'password');
    }
  });

  it('dispatches login on submit', async () => {
    renderWithProviders(<Login />);

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'user@test.com' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'password' } });

    const submitBtn = screen.getByRole('button', { name: /sign in/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(loginUser).toHaveBeenCalledWith({ email: 'user@test.com', password: 'password' });
    });
  });

  it('displays error message', () => {
    const state = { auth: { error: 'Invalid credentials', status: 'failed', user: null, token: null } };
    renderWithProviders(<Login />, { preloadedState: state });
    expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
  });

  it('redirects if token exists', async () => {
    const state = { auth: { token: 'valid-token', status: 'succeeded', user: {}, error: null } };
    renderWithProviders(<Login />, { preloadedState: state });
    expect(await screen.findByText('Dashboard')).toBeInTheDocument();
  });
});
