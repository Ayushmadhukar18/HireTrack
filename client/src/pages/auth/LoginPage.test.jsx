import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authApi } from '../../api/endpoints';
import { ApiRequestError } from '../../api/client';
import { renderWithProviders } from '../../test/utils';
import LoginPage from './LoginPage';

vi.mock('../../api/endpoints', () => ({ authApi: { login: vi.fn(), me: vi.fn() } }));

describe('LoginPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows client-side validation errors without calling the API', async () => {
    renderWithProviders(<LoginPage />, { route: '/login' });
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(authApi.login).not.toHaveBeenCalled();
  });

  it('submits credentials and stores the token', async () => {
    authApi.login.mockResolvedValue({ token: 'jwt-123', user: { id: '1', name: 'Ada' } });
    renderWithProviders(<LoginPage />, { route: '/login' });

    await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'Secret123');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() =>
      expect(authApi.login).toHaveBeenCalledWith({ email: 'ada@example.com', password: 'Secret123' }),
    );
    expect(localStorage.getItem('hiretrack-token')).toBe('jwt-123');
  });

  it('shows the server error message', async () => {
    authApi.login.mockRejectedValue(new ApiRequestError('Invalid email or password', { status: 401 }));
    renderWithProviders(<LoginPage />, { route: '/login' });

    await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });
});
