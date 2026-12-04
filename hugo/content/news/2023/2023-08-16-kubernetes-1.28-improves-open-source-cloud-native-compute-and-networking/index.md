---
title: " Kubernetes 1.28 improves open-source cloud-native compute and networking"
subtitle: ""
date: 2023-08-16 23:03:10 +0000
category: Coverage
author: SDxCentral
thumbnail: kubernetes-1.28-improves-open-source-cloud-native-compute-and-networking.webp
darkthumbnail: kubernetes-1.28-improves-open-source-cloud-native-compute-and-networking.webp
description: "Explore Kubernetes 1.28: the latest update enhancing cloud-native computing. Discover improved resiliency, networking, and stability features, including advanced load balancer health checks and support for dual-stack transitions"
eurl: "https://www.sdxcentral.com/articles/news/kubernetes-1-28-improves-open-source-cloud-native-compute-and-networking/2023/08/"
source_url: "https://www.sdxcentral.com/articles/news/kubernetes-1-28-improves-open-source-cloud-native-compute-and-networking/2023/08/"
content_type: News
slug: 2023-08-16-kubernetes-1.28-improves-open-source-cloud-native-compute-and-networking
url: /company/news/kubernetes-128-improves-open-source-cloud-native-compute-and-networking/
---

The open-source Kubernetes cloud-native platform is out with its second major update of 2023, introducing a long list of enhancements for operators in the new 1.28 release.

Kubernetes is an open-source project, originally started by Google and now developed under the Linux Foundation’s Cloud Native Computing Foundation (CNCF), benefiting from the contributions of more than 900 companies. Among the updates in Kubernetes 1.28 are enhancements designed to help with resiliency, including the ability to recover from non-graceful node shutdowns. There are also a series of networking-related enhancements that will enable better security and performance.

As is the case with every Kubernetes release, there is a theme and a code name; for Kubernetes 1.28 the name is “Planternetes.” “So in the northern hemisphere, it’s summer right now and I think the symbolism of the garden and our community goes hand in hand,” Grace Nguyen, release lead for Kubernetes 1.28, told SDxCentral. “Each of us has a very important role in the ecosystem and together we built this big, open-source project that has a lot of impact.”

<h3>Networking enhancements in Kubernetes 1.28</h3>
Looking specifically at the networking capabilities of Kubernetes 1.28, there are a few enhancements that will also help to improve overall performance.
<br></br>
<br></br>

[Lee Calcote](/community/members/lee-calcote/bio), founder of [Layer5](/about) and a CNCF contributor, explained that one of the key networking updates is an enhancement to the kube-proxy feature that will enable better connection-draining capabilities for load balancers targeting terminating nodes.

“This enhancement improves the reliability of load balancer health checks and connection draining for terminating nodes within Kubernetes, so that kube-proxy can independently report its health regardless of the terminating state of the node,” Calcote told SDxCentral. “In this way, cloud providers in particular can be more sophisticated in ascertaining if a load balancer should target a specific node for ingress traffic or not.”

Also of note in Kubernetes 1.28 for networking is IPv4 to IPv6 dual-stack transition support for Kubernetes pods. Calcote explained that this enhancement allows pods to access information about both IPv4 and IPv6 addresses associated with the node they are running on, thereby enhancing their ability to adapt to dual-stack network transitions.

Cloud-native networking beyond Kubernetes
While Kubernetes has many built-in capabilities, extensibility of the platform is a key attribute as well.

Calcote explained that proxies running in Kubernetes are quite powerful and many support on-the-fly insertion or removal of traffic filters as plugins, with technologies like Envoy, Traefik, and NGINX as prime examples. He noted that each technology varies in support for the chaining of multiple filters and for the programming languages in which developers can create these filters. Envoy, in particular, supports WebAssembly (WASM)-based filters, which means that a number of different languages are supported.

“Kubernetes has yet to address this deeper area of network traffic management, which is where CNCF projects like <a href="https://meshery.io/">Meshery</a> step in with WASM filter management for any Envoy proxy or Envoy-based service-mesh data plane,” he said.

Kubernetes 1.28 has deep roots for stability
Nguyen noted that there are some 45 enhancements in the Kubernetes 1.28 update, spanning new stable, beta and alpha capabilities.

Kubernetes is widely deployed on public cloud providers and is also used as the foundation of several commercial offerings, including one from IBM‘s Red Hat business unit.

“The latest release of Kubernetes has a number of enhancements to help increase the stability, performance and maintainability of the core platform while also augmenting workload innovation, including AI [artificial intelligence] and virtual machines,” Karena Angell, OpenShift Commons lead and senior principal product manager for Red Hat OpenShift and Hybrid Platforms, told SDxCentral.

Angell said Red Hat is particularly interested in the new node system memory swap support that has been added to Kubernetes 1.28 to enable better memory performance across a cluster. Additionally, she noted that the Kubernetes Job API now allows for more choices in AI model training and retraining, which is especially key for AI-driven and intelligent workloads.

“As Kubernetes continues to mature as a platform with release 1.28, we’re very happy to see a number of new features and tweaks that further support production stability and consistency,” Angell said. “Large and complicated jobs can now fail faster and more accurately which, while it sounds strange, contributes to better overall performance of Kubernetes in production.”
