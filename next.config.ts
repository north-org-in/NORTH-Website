import type { NextConfig } from 'next';
import { validatePlatformEnvironment } from './src/lib/platform/config';
validatePlatformEnvironment(process.env);
const config: NextConfig = {
  allowedDevOrigins: ['127.0.0.1', '192.168.1.2'],
  poweredByHeader: false,
  async headers() { return [{source:'/(.*)',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'X-Frame-Options',value:'DENY'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'}]}]; },
};
export default config;
