# Jira Cloud REST API Test Automation (Cypress)

An automated end-to-end REST API testing framework built with **Cypress** and **JavaScript** to validate the complete **Jira Cloud Issue Lifecycle (CRUD)**—Create (`POST`), Read (`GET`), Update (`PUT`), and Delete (`DELETE`)—with strict HTTP status code assertions, custom HTML reporting, execution logging, and **GitHub Actions CI/CD** integration.

---

## Key Features

* **Full CRUD Lifecycle Validation:** Automates issue creation (`201 Created`), state verification (`200 OK`), summary updates (`204 No Content`), deletion (`204 No Content`), and post-deletion verification (`404 Not Found`).
* **Modular API Client Architecture:** Encapsulates Jira REST API v3 endpoints and Basic Authentication headers inside a reusable `JiraClient` utility class.
* **Rich HTML Reporting (`cypress-mochawesome-reporter`):** Embeds custom request payloads, status codes, issue keys, and response bodies directly into the test report via `cy.addTestContext()`.
* **Terminal & File Execution Logs (`cypress-terminal-report`):** Captures step-by-step execution details into `cypress/logs/cypress-logs.txt` and `cypress/logs/cypress-logs.json`.
* **Optimized for Backend Testing:** Disables unnecessary browser screenshots and video recordings (`video: false`, `screenshotOnRunFailure: false`) for faster CI execution.
* **CI/CD Ready (GitHub Actions):** Runs automatically on pushes/pull requests and uploads HTML reports and logs as downloadable build artifacts.

---

## Project Structure

```text
├── .github/
│   └── workflows/
│       └── cypress-api-tests.yml      # GitHub Actions CI/CD pipeline
├── cypress/
│   ├── e2e/
│   │   └── jira_issue_crud.cy.js      # Isolated CRUD API test suite
│   ├── logs/                          # Generated execution logs (gitignored)
│   ├── reports/
│   │   └── html/                      # Generated Mochawesome HTML report (gitignored)
│   └── support/
│       ├── utils/
│       │   └── jiraClient.js          # Reusable Jira REST API v3 client
│       └── e2e.js                     # Reporter & log collector registration
├── .gitignore
├── cypress.config.js                  # Cypress, reporter, logger & env configuration
├── package.json
└── README.md
```

---

## Prerequisites

* **Node.js** (v18 or v20+ recommended)
* **npm** (bundled with Node.js)
* **Atlassian Jira Cloud Account** with an active project (e.g., `KAN`) and an [Atlassian API Token](https://atlassian.com)

---

## Local Setup & Installation

### 1. Clone the Repository
```bash
git clone https://github.com
cd Cypress_JIRA_API_Testing
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Set the required Jira Cloud credentials in your terminal session before running tests:

**Windows (PowerShell):**
```powershell
\$env:JIRA_BASE_URL="https://atlassian.net"
\$env:JIRA_USER_EMAIL="your-email@example.com"
\$env:JIRA_API_TOKEN="your-atlassian-api-token"
\$env:JIRA_PROJECT_KEY="KAN"
```

**macOS / Linux (Bash):**
```bash
export JIRA_BASE_URL="https://atlassian.net"
export JIRA_USER_EMAIL="your-email@example.com"
export JIRA_API_TOKEN="your-atlassian-api-token"
export JIRA_PROJECT_KEY="KAN"
```

---

## Running Tests & Viewing Reports

### Run Full Suite & Auto-Open Report (Windows)
```bash
npm test
```
This runs `npx cypress run` and automatically executes the `posttest` hook to open the HTML report in your browser and print execution logs in your terminal.

### Run Headless Directly
```bash
npx cypress run
```

### View Reports & Logs Manually
* **HTML Report:** Open `cypress/reports/html/index.html` in any browser (or run `npm run report:open`).
* **Execution Logs:** Open `cypress/logs/cypress-logs.txt` or `cypress/logs/cypress-logs.json` (or run `npm run logs:view`).

---

## Test Coverage (`Jira Issue API - Isolated Operation Validation`)

| Test Case | HTTP Method | Endpoint | Expected Status | Validation Performed |
| :--- | :--- | :--- | :--- | :--- |
| **TC - 01** | `POST` | `/rest/api/3/issue` | `201 Created` | Verifies issue `id`, project-prefixed `key`, and `self` URL |
| **TC - 02** | `GET` | `/rest/api/3/issue/{key}` | `200 OK` | Validates project key, baseline summary, and initial `To Do` status |
| **TC - 03** | `PUT` | `/rest/api/3/issue/{key}` | `204 No Content` | Updates issue summary and re-fetches via `GET` to confirm change |
| **TC - 04** | `DELETE` | `/rest/api/3/issue/{key}` | `204 No Content` | Deletes issue and verifies subsequent `GET` returns `404 Not Found` |

---

## CI/CD Pipeline (GitHub Actions)

The workflow in `.github/workflows/cypress-api-tests.yml` triggers on pushes and pull requests to `main`/`master`, or manually via **workflow_dispatch**.

### Required GitHub Secrets
Navigate to **Settings → Secrets and variables → Actions** in your repository and add:
* `JIRA_BASE_URL`
* `JIRA_USER_EMAIL`
* `JIRA_API_TOKEN`
* `JIRA_PROJECT_KEY`

After each run, download **`cypress-mochawesome-report`** and **`cypress-logs`** from the **Artifacts** section of the workflow summary.
