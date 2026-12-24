import type { NextConfig } from 'next'
import '@/env'
import { buildContentSecurityPolicy, privatePagePaths } from './src/config/security-policy'

import { getPublicMediaBaseUrl } from './src/lib/storage/public-media-config'

const mediaBaseUrl = new URL(getPublicMediaBaseUrl())
const mediaPath = mediaBaseUrl.pathname.replace(/\/$/, '')

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ...(process.env.NODE_ENV === 'production'
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }]
    : []),
]

const dev = process.env.NODE_ENV === 'development'
const csp = (allowMetrika: boolean) => ({
  key: 'Content-Security-Policy',
  value: buildContentSecurityPolicy(mediaBaseUrl.origin, allowMetrika, dev),
})

const nextConfig: NextConfig = {
  experimental: { globalNotFound: true },
	poweredByHeader: false,
	async headers() {
		return [
			{ source: '/:path*', headers: [...securityHeaders, csp(true)] },
			...privatePagePaths.map((path) => ({
				source: `${path}/:path*`,
				headers: [
					csp(false),
					{ key: 'Referrer-Policy', value: 'no-referrer' },
					{ key: 'X-Robots-Tag', value: 'noindex, nofollow' },
					{ key: 'Cache-Control', value: 'private, no-store' },
				],
			})),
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
