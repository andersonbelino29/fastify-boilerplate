/**
 * Constructs the base URL for the frontend application, considering environment variables.
 * If the environment is set, it returns a URL based on the server environment.
 * Defaults to a local URL if no environment variables are provided.
 *
 * @returns The constructed base URL for the frontend application.
 */
export const getFrontEndAppHostUrl = () => {
  const frontEndAppHostUrl = process.env.FRONTEND_APP_HOST_URL || "http://127.0.0.1";
  const port = process.env.FRONTEND_PORT;

  const apiUrl = `${frontEndAppHostUrl}${port ? ":" + port : ""}`;

  return apiUrl;
};

export const getBackEndAppHostUrl = () => {
  const backEndAppHostUrl = process.env.BACKEND_APP_HOST_URL || "http://127.0.0.1";
  const port = process.env.PORT;
  const environment = process.env.ENVIRONMENT || "local";

  let apiUrl = `${backEndAppHostUrl}${port ? ":" + port : ""}`; // local
  if (environment === "test" || environment === "demo") {
    apiUrl = `${backEndAppHostUrl}`; // local
  }

  return apiUrl;
};
