---
title: "Google Summer of Code 2021"
thumbnail_svg: gsoc.svg
permalink: "gsoc/2021"
program: "Google Summer of Code"
programSlug: "gsoc"
aliases:
  - /gsoc/2021/
slug: gsoc-2021
url: /programs/gsoc/2021/
---

<img src="./gsoc.svg" alt="gsoc_logo" />
<b>GSoC 2021 Program Timeline</b>
<div>
  <ul>
<li>January 19 - Organization applications open</li>
<li>March 9 - Accepted GSoC Organizations announced</li>
<li>March 29-April 13 - Students submit their proposals</li>
<li>May 17 - Accepted students are announced</li>
<li>May 17-June 7 - Community bonding period with orgs</li>
<li>June 7-Aug 23 - Students code the summer away</li>
<li>August 31 - Successful student projects are announced</li>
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
<h2>GSoC 2021 Project Ideas</h2>
<div>
  <h3>Envoy - Adaptive Load Control and Distributed Load Testing of Envoy Data Planes</h3>
  
  <ul>
<li>
<b>Description</b>: Users configuring their Envoy-based data planes don't
  know how to find the optimal Envoy configuration given their workload's
  resiliency and performance requirements. Nighthawk, Envoy's load
  generator, supports adaptive load control and horizontally distributed
  scaling of itself. Using distributed load testing and the creation of a
  set of adaptive load controllers, Envoy users can be empowered with
  repeatable tooling to automate identification of an optimal Envoy data
  plane configuration.
</li>
<li>
<b>Recommended Skills</b>: Golang, C++, Rust
</li>
<li>
<b>Mentor(s)</b>: Lee Calcote (
<a href="https://twitter.com/lcalcote" target="_blank" rel="noreferrer">@lcalcote</a>), Otto van der Schaaf
  (<a href="https://twitter.com/oschaaf" target="_blank" rel="noreferrer">@oschaaf</a>)
</li>
<li>
<b>Issue(s)</b>:
<a href="https://github.com/envoyproxy/envoy-perf/issues/72" target="_blank" rel="noreferrer">
  
  https://github.com/envoyproxy/envoy-perf/issues/72
</a>
</li>
  </ul>
</div>
<div>
  <h3>Open cloud native - Support for WebAssembly filters</h3>
  <ul>
<li>
<b>Description</b>: Bring OSM on par with other cloud nativees that
  support WASM filters in their data plane. OSM's Envoy proxies can be
  extended at runtime with filters that are running in a WebAssembly sandbox
  (<a href="https://github.com/envoyproxy/envoy-wasm" target="_blank" rel="noreferrer">
  https://github.com/envoyproxy/envoy-wasm
</a>). Provide ability to dynamically load and unload Envoy WASM filters. Provide
  general purpose filtering of application infrastrcuture logic, tying business
  logic closer to the mesh.
</li>
<li>
<b>Recommended Skills</b>: Golang, Rust
</li>
<li>
<b>Mentor(s)</b>: Lee Calcote (
<a href="https://twitter.com/lcalcote" target="_blank" rel="noreferrer">@lcalcote</a>), Abishek Kumar (
<a href="https://twitter.com/kumarabd" target="_blank" rel="noreferrer">@kumarabd</a>)
</li>
<li>
<b>Upstream Issue (URL)</b>:
<a href="https://github.com/openservicemesh/osm/issues/1671" target="_blank" rel="noreferrer">
  
  https://github.com/openservicemesh/osm/issues/1671
</a>
</li>
  </ul>
</div>
<div>
  <h3>cloud native Interface - Support for Multi-Cluster Operations</h3>
  <ul>
<li>
<b>Description</b>: Facilitate federation cloud native deployments across
  Kubernetes clusters, considering for service catalog federation and
  identity federation. Account for 1) multiple Kubernetes clusters using the
  same cloud native, 2) heterogeneous workloads (Kubernetes, VMs, Bare metal)
  using the same cloud native, 3) multiple Kubernetes clusters using
  different cloud native (e.g. Istio and Linkerd), 4) heterogeneous
  workloads using different cloud native (e.g. Istio, Consul).
</li>
<li>
<b>Recommended Skills</b>: Golang, Kubernetes, Meshery, SMI
</li>
<li>
<b>Mentor(s)</b>: Lee Calcote (
<a href="https://twitter.com/lcalcote" target="_blank" rel="noreferrer">@lcalcote</a>), Abishek Kumar (
<a href="https://twitter.com/kumarabd" target="_blank" rel="noreferrer">@kumarabd</a>)
</li>
<li>
<b>Upstream Issue (URL)</b>:
<a href="https://github.com/servicemeshinterface/smi-spec/issues/212" target="_blank" rel="noreferrer">
  
  https://github.com/servicemeshinterface/smi-spec/issues/212
</a>
</li>
  </ul>
</div>
<div>&nbsp;</div>
<hr />
<div class="flex-div">&nbsp;</div>
<div id="layer5-intro" class="iframe-container">
  <iframe width="392" height="220.5" src="https://www.youtube.com/embed/0yN5T5LB9ps" loading="lazy" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen="true"></iframe>
</div>
<b>What is Layer5?</b>
While small, the Layer5 community represents the largest collection of service mesh projects and their maintainers in the world. We build projects to provide learning environments, deployment and operational best practices, performance benchmarks, create documentation, share networking opportunities, and more. Our shared commitment to the open source spirit pushes Layer5 projects forward. New members are always welcome.
<b>Is it Open Source?</b>
Layer5 projects are open source software. Anyone can download, use, work on, and share it with others. It's built on principles like collaboration, globalism, and innovation. Layer5 projects are distributed under the terms of Apache v2.
<b>Google Summer of Code Participation?</b>
The key component of these projects is our Community. This community, which you will join as a participant in Google Summer of Code, is improving the world of diverse cloud native systems. Your contributions will affect people you've never met. The Layer5 community includes software engineers, researchers, students, artists, system administrators, operators and web designers -- all of whom will be happy to help you get started.
We believe that all contributors should expect and be part of a safe and friendly environment for constructive contribution. We can more effectively and successfully compare and challenge different ideas to find the best solutions for advancement, while building the size, diversity, and strength of our community.
<div id="gsoc-2020" class="apply-button">
  <h3>
{{< button style="primary" text="Participate" url="http://slack.layer5.io" >}}
  </h3>
</div>
