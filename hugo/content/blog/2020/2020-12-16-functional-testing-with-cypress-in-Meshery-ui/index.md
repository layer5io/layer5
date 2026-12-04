---
title: "Functional Testing with Cypress in Meshery UI"
subtitle: ""
date: 2020-12-16 11:10:00 +0000
author: Rodolfo Martinez Vega
thumbnail: cypress-logo.webp
darkthumbnail: cypress-logo.webp
category: Meshery
tags:
  - Testing
  - UI
content_type: Blog
product: Meshery
resource: true
slug: 2020-12-16-functional-testing-with-cypress-in-Meshery-ui
url: /blog/meshery/functional-testing-with-cypress-in-meshery-ui/
categories: ["Meshery"]
---

<a href="https://www.cypress.io" rel="nofollow">Cypress</a> is the functional test tool used in development of Meshery UI. As a reliably test tool, Cypress  works with <i>ReactJS</i>, <i>VueJS</i>, <i>AngularJS</i> and so on; it is agnostic of the framework you use. You can write all types of tests: <i>end-to-end</i>, <i>integration</i>, and <i>unit tests</i>.

Tests allow you to ensure that the new code do not break the current one. They help you to develop and integrate new features faster and ensure everything will work after including your changes. The more tests you have, the more coverage you will have (and less likelihood of issues in production).

### UI tests in Meshery

Meshery has two web projects:

- <b>provider-ui:</b> A <i>ReactJS</i> app that allows you to select the Provider to be used for Meshery
- <b>ui:</b> Also a <i>ReactJS</i> app where you can do everything related with Meshery. It is the cloud native management plane.

We create UI tests for both projects using Cypress. Also, we write two types of UI tests at the moment:
- <b>Integration:</b> Test a specific functionality without backend communication (mocking requests and responses)
- <b>End-to-end:</b> Test a whole flow like setting up Linkerd Service Mesh or running a SMI Performance Test sending requests and validating the responses from the back-end

### How to write UI tests for Meshery

If you are writting your first test, you can read and watch the <b><u><a href="https://docs.cypress.io/guides/getting-started/writing-your-first-test.html">great getting started</a></u></b> from Cypress blog.

Then, you have to add your test below `"provider-ui/cypress/integration"` or `"ui/cypress/integration"` folders (do not forget adding <i>_spec</i> in the filename).

Here is a basic example of a test validating that <b>Provider UI component</b> exists:

```javascript
describe('Provider UI', () => {
  it('renders provider component', () => {
    cy
      .get('[data-cy=root]')
      .should('exist')
  })
})
```

Please follow the <b><u><a href="https://docs.cypress.io/guides/references/best-practices.html">best practices recommended</a></u></b> by Cypress.
One of the most important is to use or add the `"data-cy"` attribute to the element you want to interact to:

<img src="./best-practices-selecting-elements.webp" class="image-center" alt="Best Practices selecting elements with Cypress" />
<div style="text-align: center">Best Practices Selecting Elements</div>
### Run your test!

Once you have written your test, it is time to execute it locally:

1. First, you have to run the back-end executing this command at the root project folder:

```bash
$ make run-local
```

2. Then, run the front-end project (i.e. provider-ui)

```bash
$ make run-provider-ui-dev
```

3. Finally, in `"provider-ui"` folder, run all the tests with:

```bash
$ npm run cy:run
```

If everything went well, you will see <b>"All specs passed!"</b> message. Congrats!

You can also execute, debug and see in real time your test by executing:

```bash
$ npm run cy:open
```

this will open the <b>Cypress Test Runner:</b>

<img src="./cypress-test-runner.webp" class="image-center" alt="Cypress Test Runner" />
<div style="text-align: center">Cypress Test Runner</div>
just double-click on your test and a window browser will be opened and you will see your testing running!

#### What’s next?

To improve writting better tests, I recommend that you watch:

- Watch the <a href="https://www.youtube.com/watch?v=pIFSI7xtwFs" target="_blank" rel="nofollow noreferrer">Meshery Development Meeting (Nov 4th, 2020)</a> where I gave a demo running UI tests on the Meshery project (<a href="https://docs.google.com/presentation/d/1QbMEyQgbXMLvvSheAIDruzCFe8SmBrKXUjqP0Hxfqjw" target="_blank" rel="noreferrer">slides</a>)
- <a href="https://docs.cypress.io/examples/examples/tutorials.html" rel="nofollow noreferrer" target="_blank">Tutorial Videos</a> from Cypress blog.
- The <a href="https://www.youtube.com/watch?v=5XQOK0v_YRE" target="_blank" rel="nofollow noreferrer">Brian Mann – I see your point, but… (Part 1)</a> YouTube video where he gives pro tips writting tests in Cypress.

If you have questions, do not hesitate to ask to the Meshery community on Slack :)

Happy testing!
