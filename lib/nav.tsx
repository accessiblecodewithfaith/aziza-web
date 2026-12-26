'use client';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps, ReactNode } from 'react';

// Demo mode is on until you set NEXT_PUBLIC_DEMO=off, which you should only do once the real services are connected.
export const PREVIEW = process.env.NEXT_PUBLIC_DEMO !== 'off';
export const asset = (path: string) => path;
export type To = string; // '/sell', '/track/AZ-2041', '/admin/trade/AZ-2041', '/#cards'
export const Link = ({ to, ...p }: { to: To; children: ReactNode } & Omit<ComponentProps<'a'>, 'href'>) => <NextLink href={to} {...p} />;
export const useGo = () => { const r = useRouter(); return (to: To) => r.push(to); };
