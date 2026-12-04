---
title: "Extending Docker with Meshery, SPIRE, and Istio"
date: 2022-05-10 10:30:05 -0530
author: Gaurav Chadha
thumbnail: dc22-hpe-talk.webp
darkthumbnail: dc22-hpe-talk.webp
description: "DockerCon 2022 talk with HPE and Meshery Docker Extension Demo"
category: "Docker"
tags:
 - Docker
 - Meshery
resource: true
content_type: Blog
technology: Docker
product: Docker Extension
featured: true
slug: 2022-05-10-dockercon-22-hpe-talk
url: /blog/docker/extending-docker-with-meshery-spire-and-istio/
categories: ["Docker"]
---

<div class="intro">
  [Lee Calcote](/community/members/lee-calcote) and{" "}
  [Maximiliano Churichi](/community/members/maximiliano-churichi){" "}
  gave a presentation entitled <i>Extending Docker with Meshery, SPIRE, and Istio</i> at DockerCon 2022.
</div>

<p style="margin-left: 10px; font-style: italic">
  [Lee Calcote](/community/members/lee-calcote) is an innovative
  product and technology leader, passionate about empowering engineers and
  enabling organizations. As the founder and CEO of Layer5, he is at the
  forefront of the cloud native movement.
</p>

<p style="margin-left: 10px; font-style: italic">
  [Maximiliano Churichi](/community/members/maximiliano-churichi){" "}
  is a Software Engineer at Hewlett Packard Enterprise, working in the Security
  Engineering team, and fully engaged in open source technologies, passionate
  about service mesh and cloud-native security.
</p>

<div>
  <h3>Cloud Native Management</h3>

  <img src="./cloud-native-management.webp" alt="Meshery Docker Extension" class="image-right-no-shadow" />

  <p>
  Lee Calcote introduces Meshery as a Cloud Native Management Plane, stating:
  </p>

  <div style="clear: both" />

  {{< blockquote quote="Meshery does Lifecycle and Performance Management of 10 different service meshes; more than that, it helps with configuration management with Kubernetes and with the Meshery Docker Extension it does the same for the Docker Compose application." >}}

  <div style="clear: both" />
</div>

<p>
  As a{" "}
  <a href="https://www.docker.com/blog/docker-captain-take-5-lee-calcote/" target="_blank" rel="noreferrer">Docker Captain</a>, Lee has always been a proponent of Docker, particularly its enablement of developer workflows. Docker Extensions bring an integrated experience with ecosystem tooling like Meshery — a critical tool for developers configuring and managing cloud native applications.
</p>

<div>
  <h3>Cloud Native Identity</h3>

  <p>
  Maximiliano Churichi briefly explains Cloud Native Identity and HPE's open
  source Project Mithril:
  </p>

  <p>
<a href="https://spiffe.io" target="_blank" rel="noreferrer">SPIFFE</a> (Secure Production Identity
  Framework For Everyone) is a{" "}
<a href="https://www.cncf.io/projects/" target="_blank" rel="noreferrer">CNCF-incubated</a> project that
  defines standards for identifying and securing communications between
  application services. The{" "}
<a href="https://spiffe.io/docs/latest/spire-about" target="_blank" rel="noreferrer">SPIRE</a> project is
  a production-ready reference implementation of these principles, offering
  APIs for attestation policies, certificate issuance, and rotation.
  </p>

  <img src="./cloud-native-identity.webp" alt="SPIRE and SPIFFE in Cloud Native Identity" style="width: 50%; float: right" />

  <p>
  Maximiliano explains how HPE's Project Mithril integrates SPIRE and Istio to
  strengthen service identity in the data plane.{" "}
<strong>Project Mithril leverages the service management capabilities of Istio and the strong identity-by-attestation principles of SPIFFE and SPIRE to deliver robust and flexible attestation beyond Kubernetes namespaces and service accounts</strong>. It provides end-to-end secure workload attestation based on zero-trust principles, regardless of workload location.
  </p>

  <p>
  Improvements from Project Mithril have been upstreamed into Istio and are
  expected in Istio 1.14, enabling users to leverage SPIRE for SPIFFE identity
  management and stronger attestation mechanisms.
  </p>
</div>

<h3>How the Docker Extension for Meshery enables single-click deployment</h3>

<img src="./dde.webp" alt="Docker Extension for Meshery" style="width: 50%; float: left; padding-right: 2rem" />

<p>
  The new Meshery Docker Extension brings{" "}
  [Layer5 MeshMap](/cloud-native-management/kanvas), the world's only visual designer
  for Kubernetes and service mesh deployments, to millions of developers’
  desktops. Developers and operators can visually configure and operate cloud
  native infrastructure using MeshMap’s low-code visual designer.
</p>

<p>
  Maximiliano Churichi of HPE describes how Meshery conveniently integrates
  multiple services into Docker:
</p>

<ul>
  <li>
<strong>Kubernetes and service mesh support for your Docker Compose apps</strong>{" "}— Import Docker Compose apps and deploy them to Kubernetes or any service mesh.
  </li>
  <li>
<strong>Visual design of Kubernetes applications</strong> — Use{" "}
[MeshMap](/cloud-native-management/kanvas) as a visual topology designer for Docker
  Compose, Kubernetes workloads, CRDs, and operators.
  </li>
  <li>
<strong>Single-click deployment</strong> — 250+ Kubernetes operators and
  60+ cloud services ready to use alongside Docker Desktop’s local Kubernetes.
  </li>
  <li>
<strong>Detection of Kubernetes environments</strong> — Scan kubeconfigs,
  switch clusters, or manage them concurrently.
  </li>
</ul>

<h3>Maximiliano demonstrates MeshMap</h3>

<img src="./meshmap-docker-extension-for-meshery.webp" alt="MeshMap in Meshery Docker Extension" />

<div style="display: grid; grid-template-columns: 1fr 1fr; padding: 10px; gap: 1rem">
  <div style="padding: 20px; text-align: center">
<h5>Designer Mode</h5>
<p>
  Design a service mesh deployment with applications and Envoy filters from
  scratch, or customize deployments from patterns.
</p>
<img src="./Designer.webp" alt="MeshMap Designer" />
  </div>

  <div style="padding: 20px; text-align: center">
<h5>Visualizer Mode</h5>
<p>
  Examine a visual topology of your Kubernetes cluster and its services. View
  logs from pods and open interactive terminals to containers.
</p>
<img src="./Visualizer.webp" alt="MeshMap Visualizer" />
  </div>
</div>

<div class="iframe-container">
  <iframe src="https://www.youtube.com/embed/SazEJizK4xQ" loading="lazy" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen="true"></iframe>
</div>

Lee Calcote and Maximiliano Churichi packed a great deal of information into this talk. Watch the recording above! The Meshery Extension is now out—try it and share your experience!

<p>
  [Explore Kanvas](/cloud-native-management/kanvas)
</p>
