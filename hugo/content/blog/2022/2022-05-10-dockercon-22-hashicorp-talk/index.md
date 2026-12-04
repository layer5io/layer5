---
title: "Extending the Docker Compose Experience to Service Mesh"
date: 2022-05-10 10:30:05 -0530
author: Gaurav Chadha
thumbnail: DC22-talk-HashiCorp.webp
darkthumbnail: DC22-talk-HashiCorp.webp
description: "DockerCon 2022 talk with HashiCorp and MeshMap Demo"
category: "Docker"
tags:
 - Docker
 - Meshery
resource: true
content_type: Blog
technology: Docker
product: Docker Extension
featured: true
slug: 2022-05-10-dockercon-22-hashicorp-talk
url: /blog/docker/extending-the-docker-compose-experience-to-service-mesh/
categories: ["Docker"]
---

<div class="intro ">
[Lee Calcote](/community/members/lee-calcote) and [Nic Jackson](/community/members/nic-jackson) gave a presentation entitled <i>Extending the Docker Compose Experience to Service Mesh</i> at DockerCon 2022.
</div>

  The [Meshery Docker Extension](/docker-extension-meshery) extends Docker Desktop's position as the cloud native developer's go-to Kubernetes environment with easy access to the next
  layer of cloud native infrastructure.
[Lee Calcote](/community/members/lee-calcote) is an innovative product and technology leader, passionate about empowering engineers and enabling organizations. As the founder and CEO of Layer5, he is at the forefront of the cloud native movement. 
[Nic Jackson](/community/members/nic-jackson) is a developer advocate at HashiCorp, and the author of “Building Microservices in Go”, a book which examines the best patterns and practices for building microservices with the Go. Nic is also a coauthor of the Service Mesh Patterns book.
  Nic Jackson has been using Docker Desktop from long time and tells how Docker Desktop provides feasibility to run Kubernetes for his local environment,
  while Lee Calcote recalls how Docker Desktop has become a staple of his daily routine while building an extension for Meshery.
<h3>Discussing Developers need to access Kubernetes</h3>
<img src="./developers-need.webp" alt="Developers need to access Kubernetes" style="width: 50%; float: right" />
Moving forward with the introduction to Docker Extension for Meshery, Nic says, "When it comes to Kubernetes, should developers care about Kubernetes? And the answer is "Yes" because developers need Kubernetes because of the changing reliability patterns implementation rapidly, it provides a tight feedback loop for developing and deploying workloads onto your Kubernetes and makes the over developer experience smooth. With the help of Kubernetes, developers should be able to create environments without needing to be operational experts."
<h3>Meshery Extension offers an easy single click button to go from Docker Compose to Kubernetes wih all cloud native infrastructure supported.</h3>
<img src="./docker-extension-meshery.webp" alt="Docker Desktop Extension Meshery" style="width: 50%; float: right" />
  The Docker Extension for Meshery provides:
<ul>
<li>Kubernetes support for your Docker Compose apps - Import your Docker Compose apps. Configure and deploy them to Kubernetes and integrate into your GitOps pipeline.</li>
<li>Collaborative designer for Docker Compose apps - Early access to the Docker Extension for Meshery that offers a visual topology for designing Docker Compose applications, operating Kubernetes, Kubernetes Operators, and their workloads.</li>
<li>Single-click deployment of your infrastructure - Support of 250+ different cloud native infrastructure projects (including all the CNCF projects) at the fingertips of developers in connection with Docker Desktop’s ability to deliver Kubernetes locally.</li>
</ul>
<img src="./dashboard.webp" alt="Docker Desktop Extension Meshery Dashboard" style="width: 50%; float: left; padding-right: 30px" />
<ul>
<li>
  While giving the demo Meshery Lee explained how with Docker Desktop running and Meshery extension installed we can see that Meshery has discovered
  the installed Kubernetes cluster automatically and it performs action with the adapter present. 
</li>
<li>
  Meshery is a Kubernetes multi-cluster manager capable of performing lifecycle management of all CNCF projects, like Flux, Argo, Prometheus, Envoy, Jaeger, and so on.
</li>  
<li>
  We can configure different cloud native infrastructure based on their configurations and performs actions such as deploy, design, and explore all of the capabilities of cloud native infrastructure via a rich schema with a live preview.
</li> 
</ul>
<h3>Lee Calcote introduces MeshMap</h3>
<img src="./designer-1.webp" alt="MeshMap Designer" style="width: 50%; float: right" />
MeshMap is the world's only visual designer for Kubernetes and all cloud native infrastructure. Collaborate with other engineers in real-time as you use MeshMap to design, deploy, and manage your Kubernetes-based deployments. Save time and use a design template. Take advantage of the best practices embedded in the patterns found in Meshery Catalog. MeshMap not only allows you to create and verify your cloud native application and infrastructure configurations, but to deploy and operate that infrastructure as well.

  Lee demonstrated MeshMap <strong>Designer</strong>  design capabilities using Consul Service Mesh as an eample and configures various Consul-specific features. He designs a service mesh deployment with application and Envoy filter from scratch.
<img src="./viz-1.webp" alt="MeshMap Designer" style="width: 50%; float: left; padding-right: 30px" />
  MeshMap <strong>Visualizer Mode</strong> allows you to examines a visual topology of Kubernetes cluster and its services. View and search log streams from your pod's containers. Connect an interactive terminal to instances of your containers.
  To Lee's demo, Nic also added in the context of developer experience that MeshMap also makes it easy to do the job and with Meshery extension it makes it super easy to write and configure code without being worried for the developer environment.
  These Docker Extensions are so powerful that it allows you to do multiple tasks without leaving Docker Desktop.
<div class="iframe-container">
<iframe src="https://www.youtube.com/embed/3DPZafR8VWM" loading="lazy" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen="true"></iframe>
</div>

<strong>Lee Calcote and Nic Jackson packed a great deal of information in this talk. Find the recording below. The Meshery Extension is now out! Try now, and Share your Experience </strong>
[Apply for MeshMap Beta Program](/meshmap)
