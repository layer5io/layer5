---
title: "Announcing Meshery v0.5.0"
subtitle: ""
date: 2021-04-19 08:00:00 +0000
author: Aisuko Li
thumbnail: v0.5.0.webp
darkthumbnail: v0.5.0.webp
category: Announcements
tags:
  - Meshery
  - Projects
resource: true
content_type: Blog
product: Meshery
aliases:
  - /blog/meshery/announcing-meshery-v0.5.0/
slug: 2021-04-19-announcing-meshery-v0.5
url: /blog/announcements/announcing-meshery-v050/
categories: ["Announcements"]
---

<strong>We're pleased to announce the release of Meshery 0.5.0!</strong>  
Consisting of several significant architectural enhancements — with eight new capabilities entering alpha — Meshery v0.5.0 delivers an impressive amount of functionality.

Previewed in the <i>Using Istio</i> workshop delivered at the  
[inaugural IstioCon 2021](/community/events/istiocon-2021), Meshery v0.5.0 lays a strong foundational architecture for cloud-native application and service mesh management.

## Feature Highlights

- New GraphQL API  
- Meshery Operator with MeshSync inside  
- Meshery Adapter for Traefik Mesh (beta)  
- MeshKit and the Meshery Adapter Library  
- Meshery Adapter for NGINX Service Mesh (alpha)  
- Meshery Remote Provider extensions with dynamic injection  
- New Meshery CLI commands to manage multiple Meshery deployments  

<div class="intro" style="text-align: center; display: flex; flex-direction: row; flex-wrap: wrap; justify-content: center; align-items: center; margin: 2rem">
  <img src="./layer5-no-trim.svg" alt="Layer5 logo" style="max-height: 55px; margin: auto; padding: .5rem" />
  <p style="flex-basis: 50%; width: 100%; margin: 0">
  Thank you to the wonderful Layer5 community of open source contributors for
  making this significant release possible.
  </p>
</div>

## New Service Mesh Support

<span class="bigfirstletter">2</span> new Meshery service mesh adapters are bundled in this release:  
The Meshery Adapter for Traefik Mesh and the Meshery Adapter for NGINX Service Mesh.

---

### Meshery Adapter for Traefik Mesh (beta)

<img src="./traefik-mesh.svg" alt="Traefik Mesh logo" style="float: left; max-width: 300px; width: 80%; padding: 1.25rem" />

Traefik Mesh is a lightweight, non-invasive service mesh offering visibility and traffic management inside Kubernetes clusters.

Meshery supports the lifecycle and performance management of Traefik Mesh, including multiple versions and bundled operations for Book Info and HttpBin sample applications.

Review the  
<a href="https://docs.meshery.io/guides/sample-apps">sample application guides</a>  
and learn more about the beta adapter for  
<a href="https://docs.meshery.io/service-meshes">Traefik Mesh</a>.

---

### Meshery Adapter for NGINX Service Mesh (alpha)

<img src="./nginx-service-mesh.svg" alt="NGINX Service Mesh logo" style="float: left; max-width: 200px; padding: 1.25rem; margin-right: 1.5rem" />

NGINX Service Mesh (NSM) is powered by NGINX Plus and provides lightweight traffic management in Kubernetes.

Meshery supports NSM lifecycle and performance management with bundled sample applications:

<ul>
  <li>Book Info</li>
  <li>HTTPBin</li>
  <li>Emojivoto</li>
</ul>

Learn more in the  
<a href="https://docs.meshery.io/guides/sample-apps">sample application guides</a>  
and review the  
<a href="https://docs.meshery.io/service-meshes">NGINX Service Mesh adapter</a>.

---

## Integrating with Meshery: Using Extension Points

Meshery is an extensible cloud-native management platform offering a variety of extension points that let integrators augment or modify its behavior.

<div class="img-center">
  <a href="./meshery-extensibility.svg" style="background-color: transparent">
<img src="./meshery-extensibility.svg" alt="Meshery extensibility diagram" />
  </a>
</div>

### Types of Extension Points

- **Extensible Service Mesh Adapters** — bring your own service mesh  
- **Extensible APIs** — plug in custom GraphQL resolvers  
- **Extensible Load Generators** — or bring your own  
- **Extensible Providers** — dynamic injection of remote extensions  

Providers (local and remote) support:

- Pluggable UI  
- Pluggable backend  
- Custom authN/authZ  
- Long-term persistence  
- Enhanced visualization  
- Historical reporting  

Explore Meshery extensibility at:  
<a href="https://docs.meshery.io/extensibility">docs.meshery.io/extensibility</a>

---

## MeshKit and Meshery Adapter Library

MeshKit provides common models, abstractions, error handling, and utilities for Meshery and its components.

### Meshery Adapter Library

<div class="img-center">
  <a href="./meshery-adapter-library.svg">
<img src="./meshery-adapter-library.svg" alt="Meshery Adapter Library diagram" />
  </a>
</div>

- Supplies common interfaces and default implementations  
- Includes a mini-framework for building gRPC adapter servers  
- Uses Viper-based configuration providers, which users may override  

Read  
[Michael Gfeller](/community/members/michael-gfeller)'s intro post:  
[Introducing MeshKit and the Meshery Adapter Library](/blog/meshery/introducing-meshkit-and-the-meshery-adapter-library)

---

## Meshery Operator

<img src="./meshery-operator-dark.svg" alt="Meshery Operator diagram" style="float: left; max-width: 300px; width: 20%; padding: 1.25rem" />

Meshery Operator is a Kubernetes-native controller providing cluster discovery, service catalog discovery, and NATS-based data streaming.

<div style="display: flex; width: 100%">
  <div style="text-align: center; flex: 50%">
<a href="./meshery-operator-v0.5.0.webp" style="background-color: transparent">
<img src="./meshery-operator-v0.5.0.webp" alt="Meshery Operator UI" style="width: 100%" />
</a>
  </div>

  <ul style="flex: 50%">
<li>Defines the MeshSync and Meshery Broker (NATS) custom resources</li>
<li>Provides cluster discovery and service catalog synchronization</li>
<li>Streams data throughout Meshery's components</li>
  </ul>
</div>

---

## MeshSync

<div style="display: flex">
  <img src="./meshsync.svg" alt="MeshSync diagram" style="max-width: 300px; width: 20%; padding: 1.25rem" />

  <ul>
<li>
<a href="https://docs.meshery.io/concepts/architecture/meshsync">
  MeshSync is the heartbeat of Meshery
</a>
  , synchronizing cluster and cloud state.
</li>
<li>Enables cloud-agnostic object modeling</li>
<li>Detects existing services and workloads and maintains an in-memory snapshot</li>
<li>Improves resilience across Meshery operations</li>
  </ul>
</div>

---

## Relational Database

Meshery’s  
<a href="https://docs.meshery.io/concepts/architecture/database">relational database</a>  
stores MeshSync data, preferences, and system settings. It serves as an ephemeral cache.

<div class="img-center">
  <a href="./meshery-database.svg">
<img src="./meshery-database.svg" alt="Meshery database diagram" />
  </a>
</div>

Learn more or contribute at  
<a href="https://github.com/layer5io/meshsync">github.com/layer5io/meshsync</a>.

---

## GraphQL Support

Meshery now exposes GraphQL between the UI and Meshery Server, enabling clients to request exactly the data they need. Extension points allow custom resolvers and schema additions.

---

## Meshery CLI Enhancements

The beloved `mesheryctl` introduces:

- `context` — manage multiple Meshery deployments  
- `channel` — subscribe deployments to stable or edge release channels  

### Managing Multiple Deployments

Meshery now uses a `meshconfig` file describing multiple contexts across Docker hosts and Kubernetes clusters. Use:

- `mesheryctl system context`

to switch deployments instantly.

### Subscribing to Release Channels

`mesheryctl system channel` lets you choose the release channel for each deployment, enable or disable auto-updates, or pin versions manually.

Review all commands at the  
<a href="https://docs.meshery.io/reference/mesheryctl">mesheryctl Command Reference</a>.

---

## On to v0.6.0

Review the full list of enhancements in the  
[Meshery Documentation](https://docs.meshery.io/).

Planning for v0.6.0 is complete, and the community's innovation cycle shows no sign of slowing down.

See the  
<a href="https://github.com/layer5io/meshery/blob/master/ROADMAP.md">Meshery roadmap</a>.

---

<div class="intro">
  If these topics excite you, come say “Hi” in the community
  <a href="http://slack.layer5.io"> Slack</a> — you’ll be warmly welcomed. 😀
</div>
