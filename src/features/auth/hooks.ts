import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { fetchMyProfile, sendOtp, signOut, verifyOtp } from './api';
import { useSession } from './components/AuthProvider';
import { homeRouteFor } from './homeRoute';

export function useMyProfile() {
  const { session } = useSession();
  const userId = session?.user.id;
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: () => fetchMyProfile(userId!),
    enabled: !!userId,
  });
}

type HomeRouteState =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'ready'; href: string };

// Where the current user should be. Used by app/index.tsx and the role guards.
export function useHomeRoute(): HomeRouteState {
  const { session, isLoading } = useSession();
  const profile = useMyProfile();

  if (isLoading) return { status: 'loading' };
  if (session && profile.isPending) return { status: 'loading' };
  if (session && profile.isError) return { status: 'error', retry: () => profile.refetch() };

  const href = homeRouteFor({
    signedIn: !!session,
    role: profile.data?.role ?? null,
    isWeb: Platform.OS === 'web',
  });
  return { status: 'ready', href };
}

export function useSendOtp() {
  return useMutation({ mutationFn: (mobile: string) => sendOtp(mobile) });
}

// On success the session changes and the (auth) layout redirects to the user's home.
export function useVerifyOtp() {
  return useMutation({
    mutationFn: ({ mobile, code }: { mobile: string; code: string }) => verifyOtp(mobile, code),
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      // Drop the previous user's cached data, in case someone else logs in on this phone.
      queryClient.clear();
      router.replace('/login');
    },
  });
}

// Seconds left before "Resend code" is allowed again.
export function useCountdown(seconds: number) {
  const [secondsLeft, setSecondsLeft] = useState(seconds);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  return { secondsLeft, restart: () => setSecondsLeft(seconds) };
}
