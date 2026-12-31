export default {
  output: "standalone",
  poweredByHeader: false,
  webpack(config, { isServer }) {
    if (isServer) config.resolve.alias["msw/browser"] = false;
    return config;
  },
  experimental: { cpus: 2 },
};
