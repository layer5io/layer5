---
title: "How to deploy Meshery on AKS"
date: 2022-07-21 08:00:00 -0530
author: Srinivas Karnati
category: "Meshery"
description: "How to deploy Meshery on Azure Kubernetes service(AKS)."
tags:
 - Meshery
 - Kubernetes
thumbnail: Meshery-on-AKS.webp
darkthumbnail: Meshery-on-AKS.webp
content_type: Blog
resource: true
slug: 2022-07-07-deploy-meshery-on-aks
url: /blog/meshery/how-to-deploy-meshery-on-aks/
categories: ["Meshery"]
---

<div class="intro">
<a href="https://meshery.io/">Meshery</a>'s goal is to make the operation of cloud native infrastructure and the service mesh layer of cloud simplified. Originally created by Layer5, Meshery is an open source project with hundreds of contributors world-wide and is actively maintained by engineers from Red Hat, VMware, Intel, Layer5 and others.
</div>
<h2>Setup and run Meshery on AKS</h2>
The following instructions expects you to have an active Azure subscription, and Azure CLI installed on your system.
<h3> Spin up the AKS Cluster</h3>
Create the resource group (a logical group where all our resources will be deployed). The following command creates  a resource group named MesheryGroup in <code>southindia</code> location.
<pre><code class="language-bash">
az group create --name MesheryGroup --location southindia
</code></pre>

Create AKS cluster using <code>az aks create</code>. The following command creates aks cluster with a single node.
<pre><code class="language-bash">
az aks create --resource-group MesheryGroup --name MesheryAKS --node-count 1 --generate-ssh-keys
</code></pre>
After a few minutes, the command completes and returns a JSON formatted information about the cluster.
You can connect with your cluster by using <code>az aks get-credentials</code> ,  which basically downloads credentials and configure the Kubernetes CLI.
<pre><code>
az aks get-credentials --resource-group MesheryGroup --name MesheryAKS
</code></pre>
Verify the connection to your cluster using the <code>kubectl get command</code>.
<pre><code>
$kubectl get nodes
</code></pre>
<h3>Install Meshery into your AKS cluster</h3>

```
helm repo add meshery https://meshery.io/charts/

helm install meshery meshery/meshery --namespace meshery --create-namespace

```
Meshery server supports customizing authentication flow callback URL, which can be configured in the following way.
<pre><code>
helm install meshery meshery/meshery --namespace meshery --set env.MESHERY_SERVER_CALLBACK_URL=https://custom-host --create-namespace
</code></pre>
Port forward to Meshery UI
```
export POD_NAME=$(kubectl get pods --namespace meshery -l "app.kubernetes.io/name=meshery,app.kubernetes.io/instance=meshery" -o jsonpath="{.items[0].metadata.name}")

$ kubectl --namespace meshery port-forward $POD_NAME 9081:8080

```
Meshery should now be running in your AKS cluster and the Meshery UI should be accessible at the specified endpoint you’ve exposed to. Navigate to the meshery service endpoint to log into Meshery.
<div><img src="./mesheryui.webp" class="image-center" alt="Meshery UI Dashboard" /></div>

From here, your Meshery deployment on AKS is ready to use. In order to login to Meshery, authenticate with your chosen provider from the list.
There are different ways to configure a Meshery on AKS. Join the <a href="https://layer5.io/community">community</a> and share your deployment’s configuration on the <a href="https://discuss.meshery.io/"> discussion forum </a>today!
