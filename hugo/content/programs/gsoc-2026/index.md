---
title: "Google Summer of Code 2026"
thumbnail_svg: gsoc.svg
permalink: "gsoc/2026"
program: "Google Summer of Code"
programSlug: "gsoc"
aliases:
  - /gsoc/2026/
slug: gsoc-2026
url: /programs/gsoc/2026/
---

<img src="./gsoc.svg" alt="gsoc_logo" />
<b>GSoC 2026 Program Timeline</b>
<div>
  <ul>
<li>January 19 - Organization applications open</li>
<li>February 19 - Accepted GSoC Organizations announced</li>
<li>March 16 - Students submit their proposals</li>
<li>April 30 - Accepted students are announced</li>
<li>May 25 - Contributor coding officially begins</li>
<li>November 9 - Successful student projects are announced</li>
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

## GSoC 2026 Project Ideas
<br />

#### Support for Azure in Meshery

- **Description:** Enhance Meshery's existing orchestration capabilities to include support for Azure. The <a href="https://azure.github.io/azure-service-operator">Azure Service Operator</a>(ASO) provides a wide variety of Azure Resources via Kubernetes custom resources as first-class <a href="https://docs.meshery.io/concepts/logical/models">Meshery Models</a>. This involves enabling Meshery to manage and orchestrate Azure services and their resources, similar to how it handles other Kubernetes resources. The project will also include generating support for Azure services and their resources in Meshery's Model generator.
- **Expected outcome:** 
  - Meshery will be able to orchestrate and manage all Azure services supported by ASO. This includes the ability to discover, configure, deploy, and operate the lifecycle of Azure services through Meshery. The Meshery Model generator will be updated to automatically generate models for Azure services, simplifying their integration and management within Meshery. This will be an officially supported feature of Meshery.
- **Recommended Skills:** Golang, Kubernetes, Azure, well-written and well-spoken English
- **Mentor(s):** [Lee Calcote](/community/members/lee-calcote), [Mia Grenell](mailto:mia.grenell2337@gmail.com)
- **Expected project size:** large (175 hours)
- **Difficulty:** Hard
- **Upstream Issue (URL):** [https://github.com/meshery/meshery/issues/11244](https://github.com/meshery/meshery/issues/11244)

#### Relationships for AWS services

- **Description:** Meshery Models are declarative representations of infrastructure and applications. Within these models, Relationships define how different Components (e.g., Kubernetes resources, Cloud services) interact and depend on each other. These relationships are crucial for visualizing, understanding, and managing complex cloud native systems. This internship focuses on significantly expanding the breadth and depth of Meshery Relationships across a wide array of technologies supported by Meshery. As Meshery continues to integrate with more cloud-native technologies (Kubernetes, public clouds, and all CNCF projects), there's a growing need to accurately model the intricate relationships between their components - vital for providing users with comprehensive insights and control over their deployments.
- **Expected outcome:** 
  - A multitude of new relationships defined both intra and inter AWS services.
  - Policy Contribution: For advanced interns, there may be opportunities to contribute to the Rego policies that evaluate and enforce these relationships.
- **Recommended Skills:** DevOps, systems administration, solutions architecture. Experience with Kubernetes, AWS and its services.
- **Mentor(s):** [Lee Calcote](/community/members/lee-calcote), [Sangram Rath](/community/members/sangram-rath)
- **Expected project size:** 175 hours
- **Difficulty:** Medium
- **Upstream Issue (URL):** [https://github.com/meshery/meshery/issues/17096](https://github.com/meshery/meshery/issues/17096)

#### Adapter for AI and LLMs

- **Description:** Meshery is the open-source cloud native manager that empowers platform engineers to design and operate infrastructure. As infrastructure complexity grows, the need for intelligent assistance becomes critical. This project focuses on developing and enhancing a dedicated AI Adapter and AI Connections for Meshery. This adapter serves as the bridge between Meshery’s core orchestration engine and various Large Language Models (LLMs). The goal is to enable "Natural Language to Infrastructure" capabilities, allowing users to describe their architectural intent (e.g., "Deploy a highly available Kubernetes cluster on AWS with Prometheus monitoring") and have Meshery auto-generate the visual topology and configuration manifests. The intern will work on decoupling the AI logic from the core platform, allowing users to "Bring Your Own Model" (BYOM)—supporting both cloud-based providers (OpenAI, Anthropic) and local inference runners (Ollama, LocalAI).
- **Expected outcome:** 
  - A fully functional AI Adapter (or Connection) integrated into the Meshery ecosystem.
  - Demonstrable capability for users to swap between at least two different LLM providers (e.g., OpenAI vs. a local Llama 3 model).
  - Implementation of a feature where natural language queries result in a rendered design.
  - Merged pull requests (PRs) including code, tests, and documentation.
- **Recommended Skills:** 
- Proficiency in Golang (Go) is essential, as Meshery’s backend is written in Go.
  - Familiarity with MCP Servers, REST APIs, LLM APIs (OpenAI, Vertex AI), local inference servers (Ollama).
  - Basic understanding of Kubernetes, Docker, and Infrastructure-as-Code (IaC) concepts.
  - Experience with REST, GraphQL, and gRPC.
  - Nice to have: Experience with React (for frontend integration in Meshery UI).
- **Mentor(s):** [Lee Calcote](/community/members/lee-calcote),[Rian Cteulp](mailto:rian.cteulp@gmail.com)
- **Expected project size:** 175 hours
- **Difficulty:** Medium
- **Upstream Issue (URL):** [https://github.com/meshery/meshery/issues/17097](https://github.com/meshery/meshery/issues/17097)

#### Graph Database Integration

- **Description:**   Meshery's *MeshSync* component acts as the real-time discovery engine, maintaining an up-to-date snapshot of all managed infrastructure. Currently, mapping the complex relationships between these resources (e.g., a Service selecting Pods which are mounted to PVCs) relies on relational or in-memory lookups that can become inefficient at scale. This project involves integrating a dedicated graph database (or an embedded graph processing library) into Meshery's architecture. The goal is to ingest discovered Kubernetes resources as "nodes" and their associations (OwnerReferences, Label Selectors, Annotations) as "edges." This shift will enable highly efficient traversal and querying of infrastructure data, powering more advanced capabilities like topology visualization, impact analysis, and dependency mapping.
- **Expected outcome:** 
  - Fully-functional datastores of discovered cluster data into a graph structure.
  - Benchmarks demonstrating improved performance for complex relationship queries compared to the existing relational implementation.
  - Successful rendering of the infrastructure topology in Meshery UI using data fetched from the new graph backend.
  - Comprehensive documentation covering the new graph schema and query patterns.
- **Recommended Skills:** 
  - Strong proficiency in Golang as both MeshSync and Meshery's Kubernetes operator are written in Go.
  - Understanding of openCypher, graph theory and Graph Databases (e.g., NebulaGraph, or embedded Go graph libraries like `gonum` or `cayley`).
  - Strong familiarity with Kubernetes Controllers, Informers, and the Object Model (GVK/GVR).
  - Experience and competency with GraphQL
- **Mentor(s):** [Lee Calcote](/community/members/lee-calcote), [James Horton](mailto:james.horton2337@gmail.com)
- **Expected project size:** 350 hours
- **Difficulty:** Large
- **Upstream Issue (URL):** [https://github.com/meshery/meshery/issues/17098](https://github.com/meshery/meshery/issues/17098)

#### Workflow Engine in Meshery

- **Description:** Integrate a new architectural component into Meshery: a workflow engine, using Temporal. This project involves shifting Meshery off of sqlite over to postgres using gorm (golang). Interns will familiarize with concepts of orchestration engines, including chaining workflows, and content lifecycle management.
- **Recommended Skills:** Golang, Temporal, ReactJS
- **Mentor(s):** [Lee Calcote](/community/members/lee-calcote), [Marcus Ringblom](mailto:marcus.ringblom@gmail.com)
- **Expected project size:** 175 hours
- **Difficulty:** Medium
- **Upstream Issue (URL):** [https://github.com/meshery/meshery/issues/17099](https://github.com/meshery/meshery/issues/17099)

### Cloud Native Playground

The [Cloud Native Playground](https://play.meshery.io/) provides a browser-based environment for exploring Meshery and cloud native technologies without a local Meshery installation.

<a href="https://play.meshery.io">
<img src="./meshery-playground-alt-4.webp" alt="the cncf playground mockup" style="width: 40%" />
</a>

<br />
<hr />
<br />
<h2>Additional Information</h2>
<div class="flex-div">&nbsp;</div>
<div id="layer5-intro" class="iframe-container">
  {{< video id="0yN5T5LB9ps" width="392" height="220.5" >}}
</div>
Layer5 projects are open source software. Anyone can download, use, work on, and share it with others. It's built on principles like collaboration, globalism, and innovation. Layer5 projects are distributed under the terms of Apache v2.

<h3>About Layer5</h3>

<p>We want to participate to help first-time open source contributors get started and what will hopefully be a lifelong journey of open source participation. We want to have them have a great first experience, understand what it means to be embraced by empathy and, in turn, to have empathy for others. We are all learning and growing each day. Our organization and community culture has a pay-it-forward mentality. We spend a lot of time with both students and adults alike, tutoring them, supporting them, and watching them grow. We believe that the world has too few truly diverse and perpetually encouraging open source communities. We take our internships very seriously and grow and support interns to dramatically increase their career velocity. We love helping others learn and grow.</p>

<p>Mentoring and seeing others learn and grow is what Layer5 is all about - they grow, we grow. Layer5 is a platform for mentees to hoist themselves up on and leapfrog from. We’re a platform for shared success. Direct participation in GSoC will be most meaningful to the community.</p>

<p>We interact daily over Slack, and have an open source project [meeting everyday](/community/calendar), which are posted to the community <a href="https://www.youtube.com/c/Layer5io?sub_confirmation=1" rel="nofollow">YouTube channel</a>.</p>

<p>Layer5 projects are open source software. Anyone can download, use, work on and share it with others. It's built on principles like collaboration, globalism, and innovation. Layer5 projects are distributed under the terms of   Apache v2.</p>

<h3>Google Summer of Code Participation</h3>

<p>The key component of these projects is our Community. This community, which you will join as a participant in Google Summer of Code, is improving the world of diverse cloud native systems. Your contributions will affect people you've never met. The Layer5 community includes software engineers, researchers, students, artists, system administrators, operators and web designers -- all of whom will be happy to help you get started.</p>

<p>We believe that all contributors should expect and be part of a safe and friendly environment for constructive contribution. We can more effectively and successfully compare and challenge different ideas to find the best solutions for advancement, while building the size, diversity, and strength of our community.</p>

<div class="apply-button">
  <h3>
{{< button style="primary" text="Participate" url="https://discuss.meshery.io" >}}
  </h3>
</div>
