# SonarQube setup for Nexora Technologies

Nexora is a static HTML/CSS/JavaScript website with JavaScript API functions. The repository now contains a scanner configuration and a GitHub Actions workflow.

## One-time setup

1. Create a project in your SonarQube Server instance (or SonarQube Cloud organisation).
2. Use the project key configured in `sonar-project.properties`: `MDNOMAANKHAN_nexora-portfolio`. If your SonarQube instance assigns a different key, update that file to match.
3. Generate a project analysis token in SonarQube.
4. In GitHub, open **MDNOMAANKHAN/nexora-portfolio → Settings → Secrets and variables → Actions**.
5. Add a repository **variable** named `SONAR_HOST_URL`:
   - Self-hosted SonarQube: your server URL, for example `https://sonarqube.example.com`.
   - SonarQube Cloud: `https://sonarcloud.io`.
6. Add a repository **secret** named `SONAR_TOKEN` containing the generated token. Never put the token in source code or commit it.
7. For SonarQube Cloud, also add the repository variable `SONAR_ORGANIZATION` with your organisation key.

## What CI checks

- Node.js syntax for JavaScript files across the site, Cloudflare Worker and Pages Functions.
- Valid JSON in the deployment configuration.
- Existing Nexora source smoke tests.
- SonarQube analysis and the configured server-side Quality Gate, once connection settings are supplied.

The SonarQube job is intentionally skipped with a visible notice until the host URL and token are configured. The other code checks still run. A scan is not considered passed until the SonarQube server has returned a successful analysis and Quality Gate.

## Scope

The scanner analyses first-party HTML, CSS and JavaScript. Smoke-test files are classified as tests; documentation, generated assets and non-source configuration files are excluded. No source files or credentials are uploaded to any third-party service by these commits alone; the scanner only runs in GitHub Actions after the repository owner configures the connection.
