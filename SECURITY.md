# Security policy

FSociety handles untrusted URLs and remote HTML. Security reports should be submitted privately through GitHub Security Advisories rather than public issues.

Please include a minimal reproduction and remove real search terms, visitor IP addresses, cookies, credentials, and unrelated destination URLs.

## Supported version

Only the latest commit on the `main` branch is supported.

## Deployment guidance

Keep rate limiting and destination validation enabled. Do not turn the application into an unrestricted CONNECT, TCP, file-download, or internal-network proxy. For personal use, place the Render service behind authentication or Render access controls.
