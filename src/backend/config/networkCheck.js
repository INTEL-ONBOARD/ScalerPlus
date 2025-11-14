import https from "https";

export const isOnline = (timeout = 8000) => {
  return new Promise((resolve) => {
    const req = https.request(
      {
        host: "google.com",
        method: "HEAD",
        timeout,
      },
      () => resolve(true)
    );

    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });

    req.on("error", () => resolve(false));

    req.end();
  });
};
