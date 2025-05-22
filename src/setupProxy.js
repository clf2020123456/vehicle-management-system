const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function (app) {
  app.use((req, res, next) => {
    console.log("Proxy middleware received request:", req.url);
    next();
  });
  app.use(
    "/api",
    createProxyMiddleware({
      target: "http://localhost:4000",
      changeOrigin: true,
      onProxyReq: (proxyReq, req, res) => {
        console.log(
          `Proxying request to: ${proxyReq.protocol}//${proxyReq.host}${proxyReq.path}`
        );
      },
    })
  );
};
