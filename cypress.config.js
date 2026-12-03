const { defineConfig } = require("cypress");

module.exports = defineConfig({
    reporter: 'cypress-mochawesome-reporter',
    reporterOptions: {
        reportDir: 'cypress/reports/html',
        charts: true,
        reportPageTitle: 'Jira API Automation Report',
        embeddedScreenshots: false,
        inlineAssets: true,
    },
    video: false,
    screenshotOnRunFailure: false,
    e2e: {
        nodeVersion: "bundled",
        setupNodeEvents(on, config) {
            
            require('cypress-mochawesome-reporter/plugin')(on);

            //  Terminal & file log collector
            require('cypress-terminal-report/src/installLogsPrinter')(on, {
                printLogsToConsole: 'onFail', // Options: 'onFail', 'always', 'never'
                printLogsToFile: 'always',
                outputRoot: config.projectRoot + '/cypress/logs/',
                outputTarget: {
                    'cypress-logs.txt': 'txt',
                    'cypress-logs.json': 'json',
                },
            });

            // Pass system environment variables for Jira API testing
            config.env.JIRA_USER_EMAIL = process.env.JIRA_USER_EMAIL;
            config.env.JIRA_API_TOKEN = process.env.JIRA_API_TOKEN;
            config.env.JIRA_BASE_URL = process.env.JIRA_BASE_URL;
            config.env.JIRA_PROJECT_KEY = process.env.JIRA_PROJECT_KEY;

            return config;
        },
    },
});
