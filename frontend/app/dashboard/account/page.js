'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '../../../components/ui/Button';
import { getUser, saveSession } from '../../../lib/auth';
import api from '../../../lib/api';
import { useLanguage } from '../../../lib/language';

export default function AccountSettingsPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [username, setUsername] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  function renderPasswordToggle(field) {
    const isVisible = visiblePasswords[field];
    const label = t(isVisible ? 'Hide password' : 'Show password');

    return (
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() => setVisiblePasswords((visible) => ({ ...visible, [field]: !visible[field] }))}
        className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-lg text-slate-500 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-yellow-500"
      >
        {isVisible ? (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.9 5.2A10.7 10.7 0 0112 5c5.2 0 8.7 4.2 9.5 6-.3.7-1.1 2-2.4 3.2M6.2 6.2C3.9 7.7 2.8 10 2.5 11c.8 1.8 4.3 6 9.5 6 1 0 1.9-.2 2.7-.5" />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
            <circle cx="12" cy="12" r="2.5" />
          </svg>
        )}
      </button>
    );
  }

  useEffect(() => {
    const user = getUser();
    if (user?.role !== 'OWNER') {
      router.replace('/');
      return;
    }
    setUsername(user.username || '');
  }, [router]);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword && newPassword !== confirmPassword) {
      setError(t('New passwords do not match.'));
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.patch('/auth/account', {
        username,
        currentPassword,
        newPassword
      });
      saveSession(data);
      setUsername(data.user.username);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess(t('Account updated successfully.'));
    } catch (requestError) {
      setError(t(requestError.response?.data?.error || 'Unable to update account'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 md:px-6 md:py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold leading-tight tracking-[-0.025em] text-slate-950 md:text-3xl">
          {t('Account settings')}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-slate-700">
          {t('Update the username and password you use to sign in.')}
        </p>
      </header>

      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
            {success}
          </p>
        )}

        <label className="block text-sm font-medium text-slate-800">
          {t('Username')}
          <input
            type="text"
            autoComplete="username"
            required
            minLength={3}
            maxLength={40}
            pattern="[a-zA-Z0-9._-]{3,40}"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base text-slate-900"
          />
        </label>

        <label className="block text-sm font-medium text-slate-800">
          {t('Current password')}
          <span className="relative mt-1.5 block">
            <input
              type={visiblePasswords.current ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2.5 pr-12 text-base text-slate-900"
            />
            {renderPasswordToggle('current')}
          </span>
        </label>

        <div>
          <label className="block text-sm font-medium text-slate-800">
            {t('New password (optional)')}
            <span className="relative mt-1.5 block">
              <input
                type={visiblePasswords.new ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={8}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2.5 pr-12 text-base text-slate-900"
              />
              {renderPasswordToggle('new')}
            </span>
          </label>
          <p className="mt-1.5 text-sm text-slate-600">
            {t('Leave blank to keep current password')}
          </p>
        </div>

        <label className="block text-sm font-medium text-slate-800">
          {t('Confirm new password')}
          <span className="relative mt-1.5 block">
            <input
              type={visiblePasswords.confirm ? 'text' : 'password'}
              autoComplete="new-password"
              minLength={8}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2.5 pr-12 text-base text-slate-900"
            />
            {renderPasswordToggle('confirm')}
          </span>
        </label>

        <p className="text-sm text-slate-600">
          {t('Enter your current password to confirm changes.')}
        </p>
        <Button type="submit" variant="accent" disabled={saving}>
          {saving ? t('Saving...') : t('Save changes')}
        </Button>
      </form>
    </main>
  );
}
