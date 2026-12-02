'use client';

import type { FormEvent } from 'react';
import { useState } from 'react';
import { Lock, Mail, User } from 'lucide-react';
import { loginWithCredentials, loginWithGoogle, registerAccount } from '@/lib/api';
import type { FirstlightDict } from '@/lib/i18n';
import type { SessionUser } from '@/lib/types';
import { GoogleSignInButton } from './GoogleSignInButton';

interface AuthFormProps {
  dict: FirstlightDict;
  onSuccess: (user: SessionUser) => void;
}

export function AuthForm({ dict, onSuccess }: AuthFormProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const result =
        mode === 'login'
          ? await loginWithCredentials({ username: username.trim(), password, rememberMe })
          : await registerAccount({
              username: username.trim(),
              email: email.trim() || undefined,
              password,
            });
      onSuccess(result.user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : dict.auth.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credential: string) => {
    setError(null);
    setSubmitting(true);
    try {
      const result = await loginWithGoogle(credential);
      onSuccess(result.user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : dict.auth.googleError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div
        className="grid grid-cols-2 p-1 rounded-2xl border"
        style={{ background: 'var(--fl-pill-hover)', borderColor: 'var(--fl-border-soft)' }}
      >
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError(null);
          }}
          className="py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all"
          style={{
            background: mode === 'login' ? 'var(--fl-accent)' : 'transparent',
            color: mode === 'login' ? 'var(--fl-on-accent)' : 'var(--fl-text-sec)',
          }}
        >
          {dict.auth.login}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError(null);
          }}
          className="py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all"
          style={{
            background: mode === 'register' ? 'var(--fl-accent)' : 'transparent',
            color: mode === 'register' ? 'var(--fl-on-accent)' : 'var(--fl-text-sec)',
          }}
        >
          {dict.auth.register}
        </button>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5 text-xs">
          <span style={{ color: 'var(--fl-text-sec)' }}>
            {mode === 'login' ? dict.auth.usernameOrEmail : dict.auth.username}
          </span>
          <div
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border"
            style={{ background: 'var(--fl-pill-hover)', borderColor: 'var(--fl-border)' }}
          >
            <User className="w-4 h-4 shrink-0" style={{ color: 'var(--fl-text-muted)' }} />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={
                mode === 'login'
                  ? dict.auth.usernamePlaceholderLogin
                  : dict.auth.usernamePlaceholderRegister
              }
              required
              autoComplete="username"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm"
              style={{ color: 'var(--fl-text-pri)' }}
            />
          </div>
        </label>

        {mode === 'register' ? (
          <label className="flex flex-col gap-1.5 text-xs">
            <span style={{ color: 'var(--fl-text-sec)' }}>{dict.auth.emailOptional}</span>
            <div
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border"
              style={{ background: 'var(--fl-pill-hover)', borderColor: 'var(--fl-border)' }}
            >
              <Mail className="w-4 h-4 shrink-0" style={{ color: 'var(--fl-text-muted)' }} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm"
                style={{ color: 'var(--fl-text-pri)' }}
              />
            </div>
          </label>
        ) : null}

        <label className="flex flex-col gap-1.5 text-xs">
          <span style={{ color: 'var(--fl-text-sec)' }}>{dict.auth.password}</span>
          <div
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border"
            style={{ background: 'var(--fl-pill-hover)', borderColor: 'var(--fl-border)' }}
          >
            <Lock className="w-4 h-4 shrink-0" style={{ color: 'var(--fl-text-muted)' }} />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={mode === 'register' ? 6 : 1}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm"
              style={{ color: 'var(--fl-text-pri)' }}
            />
          </div>
        </label>

        {mode === 'login' ? (
          <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded"
            />
            <span style={{ color: 'var(--fl-text-sec)' }}>{dict.auth.remember}</span>
          </label>
        ) : null}

        {error ? (
          <div
            className="px-3.5 py-2.5 rounded-xl border text-xs text-rose-400"
            style={{ background: 'rgba(244,63,94,0.10)', borderColor: 'rgba(244,63,94,0.32)' }}
            role="alert"
          >
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-opacity disabled:opacity-60"
          style={{ background: 'var(--fl-accent)', color: 'var(--fl-on-accent)' }}
        >
          {submitting
            ? dict.common.loading
            : mode === 'login'
              ? dict.auth.login
              : dict.auth.register}
        </button>
      </form>

      {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? (
        <>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px" style={{ background: 'var(--fl-border-soft)' }} />
            <span className="text-xs" style={{ color: 'var(--fl-text-muted)' }}>
              {dict.common.or}
            </span>
            <div className="flex-1 h-px" style={{ background: 'var(--fl-border-soft)' }} />
          </div>

          <GoogleSignInButton
            disabled={submitting}
            label={mode === 'register' ? dict.auth.registerGoogle : dict.auth.continueGoogle}
            connectingLabel={dict.auth.connectingGoogle}
            errorFallback={dict.auth.googleError}
            notConfiguredText={dict.auth.googleNotConfigured}
            onSuccess={handleGoogleSuccess}
            onError={(msg) => setError(msg)}
          />
        </>
      ) : null}
    </div>
  );
}
