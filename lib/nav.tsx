'use client';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps, ReactNode } from 'react';

export const PREVIEW = false;
export type To = string; // '/sell', '/track/AZ-2041', '/admin/trade/AZ-2041', '/#cards'
export const Link = ({ to, ...p }: { to: To; children: ReactNode } & Omit<ComponentProps<'a'>, 'href'>) => <NextLink href={to} {...p} />;
export const useGo = () => { const r = useRouter(); return (to: To) => r.push(to); };
