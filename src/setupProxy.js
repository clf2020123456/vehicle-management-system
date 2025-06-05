const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function (app) {
  app.use((req, res, next) => {
    console.log("Proxy middleware received request:", req.url);
    next();
  });
  app.use(
    "/api",
    createProxyMiddleware({
      target:
        process.env.REACT_APP_API_BASE_URL ||
        (process.env.NODE_ENV === "development"
          ? "http://localhost:4000"
          : "https://www.motortestai.com/api"),
      changeOrigin: true,
      onProxyReq: (proxyReq, req, res) => {
        console.log(
          `Proxying request to: ${proxyReq.protocol}//${proxyReq.host}${proxyReq.path}`
        );
      },
    })
  );
};
