import type { NextConfig } from 'next'
import '@/env'

import { getPublicMediaBaseUrl } from './src/lib/storage/public-media-config'

const mediaBaseUrl = new URL(getPublicMediaBaseUrl())
const mediaPath = mediaBaseUrl.pathname.replace(/\/$/, '')

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  // Conservative CSP that does not break Next.js hydration or inline Motion styles.
  // A complete nonce-based script-src policy requires a separate browser-tested rollout.
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
  ...(process.env.NODE_ENV === 'production'
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }]
    : []),
]

const nextConfig: NextConfig = {
	poweredByHeader: false,
	async headers() {
		return [
			{ source: '/:path*', headers: securityHeaders },
			{ source: '/dashboard/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
		]
	},
	cacheComponents: true,
	partialPrefetching: true,
	images: {
		remotePatterns: [
			{
				protocol: mediaBaseUrl.protocol === 'https:' ? 'https' : 'http',
				hostname: mediaBaseUrl.hostname,
				port: mediaBaseUrl.port,
				pathname: `${mediaPath}/**`,
				search: '',
			},
		],
		formats: ['image/webp'],
		maximumRedirects: 0,
		maximumResponseBody: 8 * 1024 * 1024,
		// Local IP optimization is explicitly permitted ONLY for a loopback dev origin.
		// Production always requires HTTPS (validated by getPublicMediaBaseUrl()).
		dangerouslyAllowLocalIP:
			process.env.NODE_ENV === 'development' &&
			mediaBaseUrl.protocol === 'http:' &&
			['127.0.0.1', 'localhost'].includes(mediaBaseUrl.hostname),
	},
	turbopack: {
		rules: {
			'*.css': {
				loaders: ['@tailwindcss/turbopack'],
				as: '*.css',
			},
		},
	},
}

export default nextConfig
