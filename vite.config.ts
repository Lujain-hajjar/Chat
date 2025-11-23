export default {
  server: {
    proxy: {
      "/api": {
        target: "https://mock-test.worthycodes.com",
        changeOrigin: true,
        secure: false,
      },
    },
  },
};
