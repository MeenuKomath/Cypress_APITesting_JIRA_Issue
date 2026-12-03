import { JiraClient } from '../support/utils/jiraClient';

describe('Jira Issue API - Isolated Operation Validation', () => {
    let jira;
    let createdIssueKey;
    let projectKey;
    let baselineSummary;
    let updatedSummary;

    before(() => {
        cy.env(['JIRA_PROJECT_KEY']).then(({ JIRA_PROJECT_KEY }) => {
            projectKey = JIRA_PROJECT_KEY;

            const localDateTime = new Date().toLocaleString();
            baselineSummary = `Cypress Automated Test - ${localDateTime}`;
            updatedSummary = `Cypress Automated Updated Test - ${localDateTime}`;

            // Initialize the client
            jira = new JiraClient();
        });
    });

    it('TC - 01: POST - Create Jira Issue', () => {
        const requestPayload = {
            projectKey,
            summary: baselineSummary,
            issueType: 'Task',
        };

        cy.addTestContext({ title: 'POST Request Payload', value: requestPayload });

        jira.createIssue(projectKey, baselineSummary, 'Task').then((createRes) => {
            const createBody = createRes.body;

            // Log status & full response BEFORE assertions so failures are captured in the report
            cy.addTestContext({ title: 'POST Status Code', value: createRes.status });
            cy.addTestContext({ title: 'POST Response Body', value: createBody });

            expect(createRes.status).to.eq(201);

            createdIssueKey = createBody.key;
            cy.addTestContext({ title: 'Created Jira Issue Key', value: createdIssueKey });

            expect(createBody).to.have.property('id');
            expect(createBody).to.have.property('key');
            expect(createBody).to.have.property('self');

            expect(createBody.id).to.be.a('string');
            expect(createBody.key).to.match(new RegExp(`^${projectKey}`));
            expect(createBody.self).to.include(`atlassian.net/rest/api/3/issue/${createBody.id}`);

            cy.log(`POST Issue generated successfully, Created issue ticket: ${createdIssueKey}`);
        });
    });

    it('TC - 02: GET - Read Issue State', function () {
        if (!createdIssueKey) {
            const skipMsg = 'Skipping GET test: Issue key context was not created.';
            cy.log(skipMsg);
            cy.addTestContext({ title: 'Skip Reason', value: skipMsg });
            this.skip();
        }

        cy.addTestContext({ title: 'Target Issue Key', value: createdIssueKey });

        jira.getIssue(createdIssueKey).then((response) => {
            const body = response.body;

            cy.addTestContext({ title: 'GET Status Code', value: response.status });
            cy.addTestContext({
                title: 'GET Retrieved Fields',
                value: {
                    projectKey: body?.fields?.project?.key,
                    summary: body?.fields?.summary,
                    status: body?.fields?.status?.name,
                },
            });

            expect(response.status).to.eq(200);
            expect(body.fields.project.key).to.eq(projectKey);
            expect(body.fields.summary).to.eq(baselineSummary);
            expect(body.fields.status.name).to.eq('To Do');

            cy.log(`GET - Issue retrieved successfully: ${body.fields.status.name} - ${body.fields.summary}`);
        });
    });

    it('TC - 03: PUT - Update Issue Fields', function () {
        if (!createdIssueKey) {
            const skipMsg = 'Skipping PUT test: Issue key context was not created.';
            cy.log(skipMsg);
            cy.addTestContext({ title: 'Skip Reason', value: skipMsg });
            this.skip();
        }

        const updatePayload = { summary: updatedSummary };
        cy.addTestContext({ title: 'Target Issue Key', value: createdIssueKey });
        cy.addTestContext({ title: 'PUT Update Payload', value: updatePayload });

        jira.updateIssue(createdIssueKey, updatePayload).then((response) => {
            cy.addTestContext({ title: 'PUT Status Code', value: response.status });
            expect(response.status).to.eq(204);

            jira.getIssue(createdIssueKey).then((verifyRes) => {
                const verifyBody = verifyRes.body;

                cy.addTestContext({ title: 'GET Verification Status', value: verifyRes.status });
                cy.addTestContext({ title: 'Verified Summary', value: verifyBody?.fields?.summary });

                expect(verifyBody.fields.summary).to.eq(updatedSummary);
                cy.log(`PUT - Issue updated successfully, New Summary: ${verifyBody.fields.summary}`);
            });
        });
    });

    it('TC - 04: DELETE - Delete Issue', function () {
        if (!createdIssueKey) {
            const skipMsg = 'Skipping DELETE test: Issue key context was not created.';
            cy.log(skipMsg);
            cy.addTestContext({ title: 'Skip Reason', value: skipMsg });
            this.skip();
        }

        cy.addTestContext({ title: 'Target Issue Key for Deletion', value: createdIssueKey });

        jira.deleteIssue(createdIssueKey).then((deleteRes) => {
            cy.addTestContext({ title: 'DELETE Status Code', value: deleteRes.status });
            expect(deleteRes.status).to.eq(204);

            jira.getIssue(createdIssueKey, { failOnStatusCode: false }).then((postDeleteCheck) => {
                cy.addTestContext({ title: 'Post-Delete GET Status (Expected 404)', value: postDeleteCheck.status });
                cy.addTestContext({ title: 'Post-Delete Response Body', value: postDeleteCheck.body });

                expect(postDeleteCheck.status).to.eq(404);
                cy.log(`DELETE - Issue ${createdIssueKey} deleted successfully`);
            });
        });
    });
});
