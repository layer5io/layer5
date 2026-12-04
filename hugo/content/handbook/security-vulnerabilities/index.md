---
title: "Security Vulnerabilities"
description: "We are very grateful to the security researchers and users that report back Meshery security vulnerabilities. We investigate every report thoroughly."
content_type: Handbook
slug: security-vulnerabilities
url: /community/handbook/security-vulnerabilities/
---

<h2 class="heading-top">Reporting a vulnerability</h2><br />

We are very grateful to the security researchers and users that report security vulnerabilities. We investigate each report thoroughly.

To make a report, send an email to the private <a href="mailto:security@layer5.io">security@layer5.io</a>  mailing list with the vulnerability details. For normal product bugs unrelated to latent security vulnerabilities, please head to the appropriate repository and submit a <a href="https://github.com/layer5io/layer5/issues/new/choose">new issue</a>.

Note that the Layer5 community spans six GitHub organizations:

<ul class="project-org-list">
  <li><a href="https://github.com/layer5io"><img src="./5-light-bg.svg" alt="layer5 icon" />&nbsp; Layer5</a> - established projects like GetNighthawk, community with  MeshMates, a catch-all org.</li>
  <li><a href="https://github.com/meshery"><img src="./meshery-logo-light.svg" alt="meshery icon" />&nbsp; Meshery</a> -  Meshery and its components Meshery Operator <img src="./meshery-operator-dark.svg" alt="Meshery Operator logo" style="margin-left: .3rem" /> and MeshSync <img src="./meshsync.svg" alt="mesh sync icon" style="margin-left: .3rem" />.</li>
  <li><a href="https://github.com/service-mesh-performance"><img src="./smp-dark.svg" alt="cloud native performance logo" />&nbsp; Cloud Native Performance</a> - Cloud Native Performance specification and site.</li>
  <li><a href="https://github.com/service-mesh-patterns"><img src="./service-mesh-pattern.svg" alt="cloud native patterns logo" />&nbsp; Cloud Native Patterns</a> - a collection of curated patterns of cloud native use cases compatible with Meshery.</li>
  <li><a href="https://github.com/layer5labs"><img src="./5-light-bg.svg" alt="Layer5 logo" />&nbsp; Layer5 Labs</a> - emerging projects and Meshery extensions, like <img src="./kanvas-icon-color.svg" alt="Kanvas logo" style="margin-left: .3rem" />Kanvas.</li>
  <li><a href="https://github.com/meshery-extensions"><img src="./meshery-extensions-color.svg" alt="meshery extension icon" />&nbsp; Meshery Extensions</a> - plugins or add-ons providing extra functionalities that can be used to customize, extend and integrate with other tools and services.</li>
</ul>

You can find the list of all the Layer5 project repositories <a href="https://layer5.io/community/handbook/repository-overview">here</a>

### When to report a security vulnerability?
Send us a report whenever you:
- Think Layer5 projects have a potential security vulnerability.
- Are unsure whether or how a vulnerability affects the project.
- Think a vulnerability is present in another project that Layer5 projects depends on (Docker for example).

### When not to report a security vulnerability?
Don't send a vulnerability report if:
- You need help tuning Layer5 project components for security.
- You need help applying security related updates.
- Your issue is not security related.

Instead, join the community <a href="https://slack.layer5.io/">Slack</a>  and ask questions.

### Evaluation
The Layer5 team acknowledges and analyzes each vulnerability report within 10 working days.

Any vulnerability information you share with the Layer5 team stays within the respective Layer5 project. We don't disseminate the information to other projects. We only share the information as needed to fix the issue.

We keep the reporter updated as the status of the security issue is addressed.

### Fixing the issue
Once a security vulnerability has been fully characterized, a fix is developed by the Layer5 team. The development and testing for the fix happens in a private GitHub repository in order to prevent premature disclosure of the vulnerability.

### Early disclosures
The Layer5 project maintains a mailing list for private early disclosure of security vulnerabilities. The list is used to provide actionable information to close Layer5 partners. The list is not intended for individuals to find out about security issues.

### Public disclosures
On the day chosen for public disclosure, a sequence of activities takes place as quickly as possible:
- Changes are merged from the private GitHub repository holding the fix into the appropriate set of public branches.
- Layer5 team ensures all necessary binaries are promptly built and published.
- Once the binaries are available, an announcement is sent out on the following channels:
  - The <a href="https://layer5.io/blog">Layer5 blog</a>
  - The <a href="https://twitter.com/layer5">Layer5 Twitter feed</a>
  - The <a href="https://layer5io.slack.com/archives/CSF3PSZT9">#announcements</a> channel on community <a href="https://slack.layer5.io/">Slack</a>

As much as possible this announcement will be actionable, and include any mitigating steps customers can take prior to upgrading to a fixed version.

## List of Announced Vulnerabilities:

<div class="table-container">
  <table>
    <thead>
      <tr>
        <th><b>DATE ANNOUNCED</b></th>
        <th><b>CVE ID</b></th>
        <th><b>DESCRIPTION</b></th>
        <th><b>AFFECTED COMPONENT</b></th>
        <th><b>VULNERABLE VERSION</b></th>
        <th><b>PATCHED VERSION</b></th>
        <th><b>FIX DETAILS</b></th>
        <th><b>LINKS</b></th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>2021-04-28</td>
        <td>CVE-2021-31856</td>
        <td>A SQL Injection vulnerability in the REST API in Layer5 Meshery 0.5.2 allows an attacker to execute arbitrary SQL commands via the /experimental/patternfiles endpoint (order parameter in GetMesheryPatterns in models/meshery_pattern_persister.go).</td>
        <td>REST API</td>
        <td>v0.5.2</td>
        <td>v0.5.3</td>
        <td><a href="https://github.com/layer5io/meshery/pull/2745">fix pull</a></td>
        <td><a href="https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2021-31856">mitre</a>, <a href="https://github.com/ssst0n3/CVE-2021-31856">details</a></td>
      </tr>
    </tbody>
  </table>
</div>
