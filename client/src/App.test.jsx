import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App.jsx';
import { AuthProvider } from './auth.jsx';

function renderApp() {
  return render(<AuthProvider><App /></AuthProvider>);
}

describe('InspectIQ sign-in', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/login');
  });

  it('shows the sign-in form with labeled email and password fields', async () => {
    renderApp();
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(screen.getByLabelText('Work email')).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
  });

  it('opens the account registration form', async () => {
    renderApp();
    fireEvent.click(await screen.findByRole('button', { name: 'Create an account' }));
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument();
    expect(screen.getByLabelText('Full name')).toBeRequired();
    expect(screen.getByLabelText('Work email')).toBeRequired();
    expect(screen.getByRole('button', { name: 'Create account' })).toBeEnabled();
  });
});
