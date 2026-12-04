---
title: "Google Summer of Code 2024"
thumbnail_svg: gsoc.svg
permalink: "gsoc/2024"
program: "Google Summer of Code"
programSlug: "gsoc"
aliases:
  - /gsoc/2023/
slug: gsoc-2024
url: /programs/gsoc/2024/
---

<img src="./gsoc.svg" alt="gsoc_logo" />
<b>GSoC 2024 Program Timeline</b>
<div>
  <ul>
<li>January 22 - Organization applications open</li>
<li>February 21 - Accepted GSoC Organizations announced</li>
<li>April 2 - Students submit their proposals</li>
<li>May 1 - Accepted students are announced</li>
<li>May 1- May 26 - Community bonding period with orgs</li>
<li> May 27-August 26 - Students code the summer away</li>
<li>September 3 - Successful student projects are announced</li>
  </ul>
</div>
<b>Statistics</b>
<div>
  <ul>
<li>
  Since year 2005, 16,000+ students and 13000 mentors from over 118
  countries has came together to participate in GSoC
</li>
<li>Approximately 38+ million lines of code have been produced</li>
  </ul>
</div>

## GSoC 2024 Project Ideas
<br />

#### UI Migration from MUI v4 to MUI v5 and NextjS 13 

- **Description:** Meshery's UI is powerful and utilizes frameworks like Next.js and Material-UI. However, it relies on outdated technology stacks, resulting in performance inefficiencies and increased maintenance overhead.
- **Expected outcome:** 
  - Migrate from MUI v4 to MUI v5 and fully utilize features of Nextjs v13.
  - Migrate all class based components to function based component.
  - Reduced code complexity and improved maintainability for long-term sustainability.
  - Responsive and accessible UI that adapts to diverse devices and user needs.
- **Recommended Skills:** React, NextJS, Material UI, Redux, Redux Toolkit
- **Mentor(s):** [Lee Calcote](/community/members/lee-calcote), [Antonette Caldwell](/community/members/antonette-caldwell)
- **Expected project size:** 350 hours
- **Difficulty:** Hard
- **Upstream Issue (URL):** [https://github.com/meshery/meshery/issues/6680](https://github.com/meshery/meshery/issues/6680)

#### Expand CLI capabilities for registry management 

- **Description:** Meshery CLI is a powerful tool to manage all your cloud native resources, Meshery has internal capability called Registry to store and manage models, categories, component and relationship, presently Meshery’s v0.7 release allow users to view all this information from Mehery UI. We also need to expose Meshery’s registry capability through mesheryctl.
- **Expected outcome:** 
  - Design mesheryctl subcommands and flags for registering, listing, retrieving, updating, and deleting models, components and relationships.
  - Implement validation and error handling for user input and API responses.
  - Integrate with relevant Meshery APIs to interact with the registry backend.
- **Recommended Skills:** Golang, GoLang CLI framework, Cobra
- **Mentor(s):** [Lee Calcote](/community/members/lee-calcote), [Uzair Shaikh](/community/members/uzair-shaikh)
- **Expected project size:** 350 hours
- **Difficulty:** Hard
- **Upstream Issue (URL):** [https://github.com/meshery/meshery/issues/8176](https://github.com/meshery/meshery/issues/8176)

#### Expand integration with Artifact Hub

- **Description:** While Meshery has made significant strides, its integration with Artifact Hub requires expansion and enhancement to maximize users experience. The goal is expand integration between Meshery and Artifact Hub which starts with making Meshery designs as a new Artifact Hub kind.
- **Expected outcome:** 
  - Definition and implementation of Meshery patterns as a distinct category within Artifact Hub.
  - Design features to showcase Meshery's unique design patterns, enhancing visibility and accessibility.
  - Collaborate with select publishers to integrate Meshery snapshots into Artifact Hub entries.
  - Enhance user experience by providing visual representations of Meshery-related artifacts.
- **Recommended Skills:** Golang, Artifact Hub, Helm, Kubernetes
- **Mentor(s):** [Lee Calcote](/community/members/lee-calcote), [Aabid Sofi](/community/members/aabid-sofi)
- **Expected project size:** 350 hours
- **Difficulty:** Hard
- **Upstream Issue (URL):** [https://github.com/meshery/meshery/issues/9966](https://github.com/meshery/meshery/issues/9966)

### Cloud Native Playground

<a href="https://play.meshery.io">
<img src="./meshery-playground-alt-4.webp" alt="the cncf playground mockup" style="width: 40%" />
</a>

#### In-browser OPA policy evaluation in WASM and Rego

- **Description:** Meshery's highly dynamic infrastructure configuration capabilities require real-time evaluation of complex policies. Policies of various types and with a high number of parameters need to be evaluted client-side. With policies expressed in Rego, the goal of this project is to incorporate use of the https://github.com/open-policy-agent/golang-opa-wasm project into Meshery UI, so that a powerful, real-time user experience is possible.
- **Expected outcome:**
- **Recommended Skills:** Golang, Open Policy Agent, WASM
- **Mentor(s):** [Lee Calcote](/community/members/lee-calcote), [Abhishek Kumar](/community/members/abhishek-kumar)
- **Expected project size:** 350 hours
- **Difficulty:** Hard
- **Upstream Issue (URL):** [https://github.com/meshery/meshery/issues/7019](https://github.com/meshery/meshery/issues/7019)

#### [MeshModel] Kubernetes Ontology Browser

- **Description:** Network topologies and graph databases go hand-in-hand. The OpenAPI specifications for Kubernetes provides taxonomy, but augmenting a graph data model with formalized ontologies enables any number of capabilities, one of the more straightforward is the inferencing requisite for natural language processing, and consequently, a human-centric query / response interaction becomes becomes possible. More importantly, more advanced systems can be built when a graph data model of connected systems is upgraded to be a knowledge semantic graph.
- **Expected outcome:** 
  - Web-based MeshModel capabilities browser
  - Modeling in graph database
  - Augmentation of cuelang-based component generator
  - Stretch: Import/export of MeshModel models and components as OCI images
- **Recommended Skills:** Reactjs, Golang, Cuelang, GraphQL, OpenAPI Schema
- **Mentor(s):** [Lee Calcote](/community/members/lee-calcote), [Abhishek Kumar](/community/members/abhishek-kumar)
- **Expected project size:** 350 hours
- **Difficulty:** Hard
- **Upstream Issue (URL):** [https://github.com/meshery/meshery/issues/7465](https://github.com/meshery/meshery/issues/7465)

#### Adopt OCI as the packaging and distribution format for Meshery MeshModels

- **Description:** Meshery MeshModels represent a schema-based description of cloud native infratructure. MeshModels need to be portable between Meshery deployments as well as easily versionable in external repositories. 
- **Expected outcome:**
  - Meshery clients (mesheryctl and Meshery UI) should be able to import/export MeshModels as OCI images.
  - Meshery clients (mesheryctl and Meshery UI) should be able to push/pull from OCI-compatible registries.
  - Stretch Goal: OCI image signing; Verify the authenticity of MeshModels using [cosign](https://github.com/sigstore/cosign).
  - Target registries: Meshery Catalog (https://meshery.io/catalog), Artifact Hub.
- **Recommended Skills:** Reactjs, Golang, GraphQL
- **Mentor(s):** [Lee Calcote](/community/members/lee-calcote), [Abhishek Kumar](/community/members/abhishek-kumar)
- **Expected project size:** 175 hours
- **Difficulty:** Medium
- **Upstream Issue (URL):** [https://github.com/meshery/meshery/issues/6447](https://github.com/meshery/meshery/issues/6447)

<br />
<hr />
<br />
<h2>Additional Information</h2>
<div class="flex-div">&nbsp;</div>
<div id="layer5-intro" class="iframe-container">
  <iframe width="392" height="220.5" src="https://www.youtube.com/embed/0yN5T5LB9ps" loading="lazy" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen="true"></iframe>
</div>
Layer5 projects are open source software. Anyone can download, use, work on, and share it with others. It's built on principles like collaboration, globalism, and innovation. Layer5 projects are distributed under the terms of Apache v2.

<h3>About Layer5</h3>

We want to participate to help first-time open source contributors get started and what will hopefully be a lifelong journey of open source participation. We want to have them have a great first experience, understand what it means to be embraced by empathy and, in turn, to have empathy for others. We are all learning and growing each day. Our organization and community culture has a pay-it-forward mentality. We spend a lot of time with both students and adults alike, tutoring them, supporting them, and watching them grow. We believe that the world has too few truly diverse and perpetually encouraging open source communities. We take our internships very seriously and grow and support interns to dramatically increase their career velocity. We love helping others learn and grow.

Mentoring and seeing others learn and grow is what Layer5 is all about - they grow, we grow. Layer5 is a platform for mentees to hoist themselves up on and leapfrog from. We’re a platform for shared success. Direct participation in GSoC will be most meaningful to the community.

We interact daily over Slack, and have an open source project [meeting everyday](/community/calendar), which are posted to the community <a href="https://www.youtube.com/c/Layer5io?sub_confirmation=1" rel="nofollow">YouTube channel</a>.
Layer5 projects are open source software. Anyone can download, use, work on, and share it with others. It's built on principles like collaboration, globalism, and innovation. Layer5 projects are distributed under the terms of Apache v2.

<h3>Google Summer of Code Participation</h3>

The key component of these projects is our Community. This community, which you will join as a participant in Google Summer of Code, is improving the world of diverse cloud native systems. Your contributions will affect people you've never met. The Layer5 community includes software engineers, researchers, students, artists, system administrators, operators and web designers -- all of whom will be happy to help you get started.
We believe that all contributors should expect and be part of a safe and friendly environment for constructive contribution. We can more effectively and successfully compare and challenge different ideas to find the best solutions for advancement, while building the size, diversity, and strength of our community.
<div class="apply-button">
  <h3>
{{< button style="primary" text="Participate" url="https://discuss.meshery.io" >}}
  </h3>
</div>
