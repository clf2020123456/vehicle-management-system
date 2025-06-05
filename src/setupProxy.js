const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function (app) {
  app.use((req, res, next) => {
    console.log("Proxy middleware received request:", req.url);
    next();
  });
  app.use(
    "/api",
    createProxyMiddleware({
      target: process.env.REACT_APP_API_BASE_URL || "http://47.243.71.47:4000",
      changeOrigin: true,
      onProxyReq: (proxyReq, req, res) => {
        console.log(
          `Proxying request to: ${proxyReq.protocol}//${proxyReq.host}${proxyReq.path}`
        );
      },
    })
  );
};
