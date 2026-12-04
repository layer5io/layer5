---
title: "Meshery Provides the Service Mesh Management Plane and Kubernetes Evolves into an Enterprise Platform"
date: 2020-10-29 12:00:00 +0000
author: Amalgam Insights
thumbnail: kubernetes-platform.webp
darkthumbnail: kubernetes-platform.webp
category: Coverage
eurl: https://amalgaminsights.com/2018/12/20/the-view-from-kubeconcloudnativecon-seattle/
source_url: https://amalgaminsights.com/2018/12/20/the-view-from-kubeconcloudnativecon-seattle/
description: "Meshery, an open-source project, delivers a service mesh management plane, simplifying network traffic management in Kubernetes clusters. Learn how Kubernetes evolves into an enterprise platform with Meshery's contribution. Read more in Amalgam Insights' research."
content_type: News
technology: Kubernetes
product: Meshery
resource: true
slug: 2020-10-29-kubernetes-evolves-into-an-enterprise-platform.md
url: /company/news/meshery-provides-the-service-mesh-management-plane-and-kubernetes-evolves-into-an-enterprise-platform/
---

<img align="left" style="padding: 15px" src="./kubernetes-platform.webp" alt="Kubernetes-platform" />

A service mesh has become a critical part of platforms based on Kubernetes clusters. It provides both east-west and north-south traffic managementxi, security, observability, and shaping for services implemented by the cluster and supporting components. As clusters have grown in size and platforms have become comprised of many clusters, maintaining a consistent view, management, and policies for network layer 4 – 7 traffic has become increasingly complex.

In response, a number of vendors have extended control planes with a multi-cluster management layer such that they federate and manage service meshes at scale across multiple clouds and on-premises deployments. Both Hashicorp Consul and VMWare Tanzu NSX Service Mesh extend the service mesh control plane past the local service mesh to allow a management layer over multiple clouds and clusters. The open source project <a href="/cloud-native-management/meshery"><b>Meshery</b></a> is also providing a service mesh management plane as separate software that can interact using the Service Mesh Interface or through built-for-purpose adapters for a variety of existing service mesh products and projects.

Like Kubernetes control planes, this extension of the service mesh control plane allows for consistent management and policies across clusters in different environments, a situation that is becoming more typical in enterprise IT applications.

Service mesh control plane federation is an emerging feature of service mesh products. Unlike Kubernetes control planes, it is not yet commonplace, but Amalgam Insights predicts that we will see service mesh control plane federation become a normal part of the service mesh landscape.

<center>
<h5 class="black-text">Access the full <a href="https://amalgaminsights.com/2018/12/20/the-view-from-kubeconcloudnativecon-seattle/">research from Amalgam Insights</a></h5>
</center>
