export class JiraClient {
    _request(method, endpoint, body = undefined, options = {}) {
        return cy
            .env(['JIRA_BASE_URL', 'JIRA_USER_EMAIL', 'JIRA_API_TOKEN'])
            .then(({ JIRA_BASE_URL, JIRA_USER_EMAIL, JIRA_API_TOKEN }) => {
                if (!JIRA_BASE_URL || !JIRA_USER_EMAIL || !JIRA_API_TOKEN) {
                    throw new Error('Missing required JIRA_BASE_URL, JIRA_USER_EMAIL, or JIRA_API_TOKEN.');
                }

                const auth = btoa(`${JIRA_USER_EMAIL}:${JIRA_API_TOKEN}`);
               
                const host = JIRA_BASE_URL.startsWith('http')? JIRA_BASE_URL.replace(/\/+$/, '') :`https://${JIRA_BASE_URL}.atlassian.net`;
                return cy.request({
                    method,
                    url: `${host}/rest/api/3${endpoint}`,
                    headers: {
                        Authorization: `Basic ${auth}`,
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        'X-Atlassian-Token': 'no-check',
                        'User-Agent': 'JiraApiAutomationClient/1.0', // Overrides Cypress browser User-Agent to bypass Jira XSRF
                    },
          

                    body,
                    failOnStatusCode: options.failOnStatusCode ?? false,
                });
            });
    }

    createIssue(projectKey, summary, issueType = 'Task', options = {}) {
        const payload = {
            fields: {
                project: { key: projectKey },
                summary,
                issuetype: { name: issueType },
            },
        };
        return this._request('POST', '/issue', payload, options);
    }

    getIssue(issueKey, options = {}) {
        return this._request('GET', `/issue/${issueKey}`, undefined, options);
    }

    updateIssue(issueKey, fields, options = {}) {
        return this._request('PUT', `/issue/${issueKey}`, { fields }, options);
    }

    deleteIssue(issueKey, options = {}) {
        return this._request('DELETE', `/issue/${issueKey}`, undefined, options);
    }
}
