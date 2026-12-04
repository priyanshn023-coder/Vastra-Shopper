import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backendProxyPaths = [
  '/api',
  '/allproducts',
  '/newcollections',
  '/popularinwomen',
  '/addproduct',
  '/removeproduct',
  '/signup',
  '/login',
  '/addtocart',
  '/removefromcart',
  '/getcart',
  '/placeorder',
  '/applypromo',
  '/subscribe',
  '/upload',
  '/images',
];

const proxy = Object.fromEntries(
  backendProxyPaths.map((route) => [
    route,
    { target: 'http://localhost:4000', changeOrigin: true },
  ])
);

export default defineConfig({
  plugins: [react()],
  server: { proxy },
});
