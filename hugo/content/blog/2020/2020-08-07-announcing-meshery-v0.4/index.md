---
title: "Announcing Meshery v0.4.0"
subtitle: ""
date: 2020-08-07 08:00:00 +0000
author: Layer5 Team
thumbnail: meshery-v040.webp
darkthumbnail: meshery-v040.webp
category: Announcements
tags:
 - Meshery
 - Projects
content_type: Blog
product: Meshery
resource: true
aliases:
  - /blog/meshery/announcing-meshery-v0.4.0/
slug: 2020-08-07-announcing-meshery-v0.4
url: /blog/announcements/announcing-meshery-v040/
categories: ["Announcements"]
---

[Meshery](https://meshery.io) is the cloud native management plane offering lifecycle, configuration and performance management of cloud native infrastructure and their workloads.

Layer5 community members are hard at work providing our users with easy access to any cloud native infrastructureand myriad management features. New releases for Meshery are published on a frequent cadence with new features and bug fixes. Today, we are announcing version 0.4.0 of Meshery. This summary highlights Meshery's latest developments and elucidates new features.

## What's New?

The v0.4.0 release of Meshery introduces a plethora of new features and bug fixes across cloud native infrastructure environments spanning Meshery and it's various adapters.

### Meshery's CLI: `mesheryctl`
**New Command Structure**<br/>
`mesheryctl` commands and subcommands have been restructured in v0.4.0 into the categories:
- Global Commands and Flags
- Meshery Lifecycle Management
- Performance Management
- Infrastructure Lifecycle Management
- Workload Lifecycle Management

Organizing commnands [under these categories](https://docs.meshery.io/reference/mesheryctl) is done with both the intention to make `mesheryctl` functions intuitively at your fingertips, but also to make room for forthcoming functionality.

**Exposing Performance Management in the CLI**<br/>
`perf:` a new `mesheryctl`command. Introduction of new performance sub-commands, now benchmark your cloud native infrastructure at the tip of your fingers using our new CLI command `perf`.

**Support for Scoop** <br/>
Support extended to Scoop Bucket. You can now install mesheryctl on your Windows machine with Scoop Bucket. Visit the [Meshery Scoop Bucket](https://github.com/layer5io/scoop-bucket) to install Meshery on Windows.

**Rename `cleanup` to `reset`**<br/>
The `cleanup` is used to reset your Meshery deployment configuration back to its default settings. This command has been renamed to `reset` to more appropriately reflect its purpose.

### MeshSync<br/>
<img src="./meshery-operator-dark.svg" class="image-right" alt="meshery-operator-dark" />

-  A component of the [Meshery Operator](https://github.com/layer5io/meshery-operator), MeshSync can scan the environment to get the deployment details of specific types of cloud native infrastructure and the connected Kubernetes cluster.
-  MeshSync is a new component addition to Meshery. Meshery needs to be constantly updated given that cloud native infrastructure and their underlying infrastructure are dynamic, constantly changing.  Meshery operations should be resilient in the face of this change.
-  MeshSync brings a infrastructure agnostic object model that defines relationships between all objects under management.

### Meshery Adapter for Citrix Service Mesh (beta)<br/>

<img src="./meshery-architecture.webp" class="image-right" alt="meshery-architecture" />

- [Citrix Service Mesh](https://github.com/layer5io/meshery-cpx) is now a supported integration. Meshery incorporates support for the Citrix ADC CPX, which is a cloud-ready, container-based application delivery controller that can be provisioned on a Docker host.
- CPX runs as the Istio Data Plane component, displacing Envoy as the default data plane service proxy.<br/>

### Security & Authentication

- Meshery has moved from using session authentication to JWT authentication. Meshery's JWT authentication is powered by Hydra Auth.
- You can now opt to authenticate yourself on mesheryctl while performing performance tests using `mesheryctl`, you can authenticate yourself by getting the JWT Token from Meshery UI.

### Meshery Server

- Support provided for [wrk2 as an alternative load generator](https://docs.meshery.io/functionality/performance-management#load-generators).
- [Providers](https://docs.meshery.io/extensibility) - A new project construct that allows users to select authentication, long-term storage etc.
- Ad-hoc [connectivity tests for Prometheus and Grafana](https://docs.meshery.io/functionality/performance-management#grafana-and-meshery) are now supported.
- Extraneous information beyond IP address and port in Grafana and Prometheus endpoints have been stripped off.

### Meshery UI

- ES-Lint has been added to the client side to ensure the quality of code and increase maintainaiblity of code.
- Cypress has been set-up to enable end-to-end tests and integration tests for Meshery UI.

<center><iframe frameborder="0" width="100%" height="300" allowfullscreen="true" mozallowfullscreen="true" webkitallowfullscreen="true" frameborder="0" width="100%" height="300" allowfullscreen="true" mozallowfullscreen="true" webkitallowfullscreen="true" src="https://www.youtube.com/embed/ds9D2KgZKxo" loading="lazy"></iframe></center>

### Other notable changes

- From within the [Meshery Continuous Integration Working Group](https://www.youtube.com/watch?v=ds9D2KgZKxo&list=PL3A-A6hPO2IM7rYiKxG4l3eQNc6X3IUex), we have strengthened our continuous integration (CI) actions & tests by introducing new workflows like `static check`, `vet check`, `security check` for our server code.
- ReleaseDrafter & WelcomeBot has been added to the repository to enable automation of release notes and for welcoming new contributors, respectively.

To get a more comprehensive list of the bug fixes and enhancements packaged in the v0.4.0 release, see the [Meshery Documentation](https://docs.meshery.io/project/releases)

_**P.S.: If these topics excite you and you want to explore the beautiful realm of cloud native infrastructure, come and say "Hi" on our [Slack Channel](http://slack.layer5.io) and one of us will reach out to you!**_
