---
title: "An Introduction to Meshery (Webinar-on-Demand) "
date: 2021-10-09 10:30:05 -0530
author: Debopriya Bhattacharjee
thumbnail: meshery-webinar.webp
darkthumbnail: meshery-webinar.webp
category: "Meshery"
tags:
  - Projects
  - Meshery
resource: true
content_type: Blog
product: Meshery
slug: 2021-10-09-an-introduction-to-meshery
url: /blog/meshery/an-introduction-to-meshery-webinar-on-demand/
categories: ["Meshery"]
---

<div class="intro ">

  Meshery is the open-source, collaborative cloud native manager that can
  configure 230+ Kubernetes infrastructure, onboard your applications, manage WebAssembly filters, apply cloud native patterns, validate against best practices, and benchmarks the performance of your cloud native deployments. Let’s learn how to manage cloud native infrastructure with confidence with Meshery.{" "}

</div>

<h3>Network Planes</h3>
<img src="./planes.webp" class="slides-right" align="right" alt="network-planes" />
  As we unfold what a management plane is, it would serve us well to talk about
  network planes in this regard. Architecturally, a service mesh consists of two
  planes. One of those is the data plane, while the other one is the control
  plane. A service mesh data plane is the collection of intelligent proxies that
  operate in unison under the coordination of the control plane. The control
  plane performs configuration management of these intelligent proxies.
  A management plane can do many things. Essentially, a management plane helps
  you integrate cloud native infrastructure into your backend systems. A robust management
  plane allows you to take full advantage of the power of the network while
  integrating your service delivery processes seamlessly. Your management plane
  might federate different types of infrastructure, help you instigate chaos
  through controlled experiments, or offer automated traffic splitting in order
  to execute different styles of canarying of your applications. Your management
  plane might offer deep insights into the performance of your applications and
  to the performance of your infrastructure or might deliver a change in
  management framework.
<h3>
  <img src="./meshery-logo-light.svg" align="center" alt="meshery-logo" height="35rem" width="35rem" style="padding-bottom: 5px; padding-top: auto" />{" "}
  Meshery
</h3>

<img src="./mesh-manager.webp" class="slides-left" align="right" alt="mesh-manager" />
  [Meshery](/cloud-native-management/meshery) manages the
  lifecycle of infrastructure. Meshery does workload management, helps you
  onboard or offboard your applications onto the mesh. It also lets you do
  performance management.{" "}
  <a href="https://docs.meshery.io/concepts/architecture/meshsync">MeshSync</a>,
  a custom controller within{" "}
  [Meshery operator](/cloud-native-management/meshery/meshery-operator)
  , performs discovery of existing infrastructure and deep fingerprinting of the
  specific functions that version of your infrastructure is capable of performing.
  Through MeshSync, Meshery supports brownfield deployments of your infrastructure
  (Meshery discovers your existing infrastructure deployment that is already running
  inside your cluster(s) whether those infrastructures were deployed by Meshery or
  not){" "}
  In order to facilitate such a deep level of understanding of each type of
  infrastructure, [Meshery](/cloud-native-management/meshery) has
  models that are specific to each infrastructure (given that each infrastructure
  has its own set of features). Consequently, in order to leverage the maximum
  functionality of each infrastructure, Meshery has separate, dedicated adapter
  for each of the{" "}
<a href="https://docs.meshery.io/getting-started/overview"> supported models. </a>
  :{" "}
<table class="table-1" align="center">
  <thead>
<tr>
<th align="left">Infrastructure</th>
<th class="status">Status</th>
</tr>
  </thead>
  <tbody>
<tr>
<td>
<a href="https://docs.meshery.io/service-meshes/adapters/consul"> Meshery Adapter for Consul </a>
</td>
<td class="status">stable</td>
</tr>
<tr>
<td>
<a href="https://docs.meshery.io/service-meshes/adapters/istio"> Meshery Adapter for Istio </a>
</td>
<td class="status">stable</td>
</tr>
<tr>
<td>
<a href="https://docs.meshery.io/service-meshes/adapters/kuma"> Meshery Adapter for Kuma </a>
</td>
<td class="status">stable</td>
</tr>
<tr>
<td>
<a href="https://docs.meshery.io/service-meshes/adapters/linkerd"> Meshery Adapter for Linkerd </a>{" "}
</td>
<td class="status">stable</td>
</tr>
<tr>
<td>
<a href="https://docs.meshery.io/service-meshes/adapters/nsm"> Meshery Adapter for Network Service Mesh </a>
</td>
<td class="status">stable</td>
</tr>
<tr>
<td>
<a href="https://docs.meshery.io/service-meshes/adapters/osm"> Meshery Adapter for Open Service Mesh </a>
</td>
<td class="status">stable</td>
</tr>
<tr>
<td>
<a href="https://docs.meshery.io/service-meshes/adapters/traefik-mesh"> Meshery Adapter for Traefik Mesh </a>
</td>
<td class="status">stable</td>
</tr>
<tr>
<td>
<a href="https://docs.meshery.io/service-meshes/adapters/cpx"> Meshery Adapter for Citrix Service Mesh </a>
</td>
<td class="status">beta</td>
</tr>
<tr>
<td>
<a href="https://docs.meshery.io/service-meshes/adapters/nginx-sm"> Meshery Adapter for NGINX Service Mesh </a>
</td>
<td class="status">beta</td>
</tr>
<tr>
<td>
<a href="https://docs.meshery.io/service-meshes/adapters/app-mesh"> Meshery Adapter for App Mesh </a>
</td>
<td class="status">alpha</td>
</tr>
<tr>
<td>
<a href="https://docs.meshery.io/service-meshes/adapters/tanzu-sm"> Meshery Adapter for Tanzu Service Mesh </a>
</td>
<td class="status">alpha</td>
</tr>
  </tbody>
</table>

  [Meshery](/cloud-native-management/meshery) also lets you
  integrate your Prometheus and Grafana add-ons so you can import your existing
  Grafana dashboards to Meshery. When you first start Meshery, we also have a
  configuration wizard, which basically walks you through the entire setup to
  get Meshery up and running. By the end of this, it will make sure that you
  have Meshery running on your cluster.
<img src="./meshery-deployment.webp" class="slides-right" align="right" alt="meshery-deployment" />
  If you want a more finer configuration, you can configure your environment
  through settings and you can configure infrastructure, and you can configure
  the metrics, you can define your performance tests to be reused.
  For configuration management,{" "}
  [Meshery](/cloud-native-management/meshery) will analyze your
  runtime environment for certain infrastructure and tell you if you're doing
  things right or not. What you can do is you can upload your applications
  directly into Meshery, edit them in the Meshery UI itself and actually apply
  these applications or onboard these applications on your infrastructure.
<h3>
  <img src="./meshery-operator.svg" align="center" alt="meshery-operator-logo" height="32rem" width="32rem" style="padding-bottom: 5px; padding-top: auto" />{" "}
  Meshery Operator
</h3>
<img src="./meshery-features.webp" class="slides-left" align="right" alt="Meshery-features" />

  [Meshery operator](/cloud-native-management/meshery/meshery-operator){" "}
  is a custom controller called MeshSync. MeshSync helps keep Meshery apprised
  of the various changes that are going on to the infrastructure and various
  changes that are happening within Kubernetes itself. In this way Meshery
  supports not only greenfield deployments like deploying infrastructure itself,
  it also supports connecting to existing infrastructure deployments, that is,
  brownfield deployment. So it will discover your existing deployments as well.
  There's an extensible concept in Meshery called a{" "}
  <a href="https://docs.meshery.io/extensibility/providers">provider</a>.
  Providers can typically offer a layer of persistence so to the extent that
  users are running performance tests intensely or to the extent that users want
  to have a particular type of directory integrated to bring their own identity
  to Meshery and have a multi-user experience. The other area of extensibility
  is the notion that Meshery has a couple of APIs both – rest API and graphql
  API. It comes with a command-line interface as well as a user interface.{" "}
<h3>Layer5 MeshMap</h3>
  Another capability of Meshery that is going to be released in the upcoming
  version is visually configuring your infrastructure using MeshMap. You can add
  filters, applications as well as make other configurations visually here and
  you can export it as patterns to make it reusable quite easily. It
  automatically figures out the sample application we have deployed, then
  generates a visual representation. It provides users the ability to design
  infrastructure, infrastructure configuration, and the applications that run on
  it.
<img src="./patterns.webp" class="slides-left" align="right" alt="Patterns" />
<h3>
  <img src="./patterns-logo.webp" align="center" alt="patterns-logo" height="35rem" width="32rem" style="padding-bottom: 5px; padding-top: auto" />{" "}
  Patterns
</h3>
  {" "}
  A pattern is capable of describing the deployment of any of the meshes that Meshery
  supports as well as the configuration of the mesh. It also notes ongoing behavior
  so if you wanted to run a canary you can describe that in a pattern. So, patterns
  are like a template, they're customizable and ingestible into Meshery itself.
<img src="./service-mesh-patterns.webp" class="slides-right" align="right" alt="Service-Mesh-Patterns" />
  Meshery will take action based on what you've described in the pattern, things
  like generating or running a performance test, generating load, and then doing
  statistical analysis on that set of results. In the future, if you want to
  deploy a web assembly filter, you can describe that in a pattern as well and
  have Meshery apply it. The patterns are infrastructure agnostic, they're
  reusable and the initial set of them is being stored in a public-facing
  repository. There are almost 60 patterns that have been identified.
  Ultimately, it will allow you to ingest these and measure then orchestrate and
  apply them to your infrastructure. You can also use Meshery to visually
  represent them and to visually design.
<h3>
  <img src="./nighthawk-logo.svg" align="center" alt="nighthawk-logo" height="35rem" width="35rem" style="padding-bottom: 5px; padding-top: auto" />{" "}
  Nighthawk
</h3>
  There’s a project called [Nighthawk](/projects/nighthawk) that
  helps advance the existing integration of nighthawk and Meshery. Nighthawk is
  a load generator that is an envoy project. It's written in c plus plus and has
  a couple of intriguing capabilities that are the ongoing study within
  Nighthawk. There is an ongoing effort to take advantage of nighthawk’s
  adaptive load controllers, add a couple of those in and expose them through
  Meshery to let people recursively evaluate what is ultimately an optimal
  configuration in your environment and the infrastructure.
<img src="./nighthawk.webp" class="slides-right" align="right" alt="Nighthawk" />

  If you consider that you've got a certain SLO or a certain minimum latency
  requirement that you need to stick to that but you also want to at the same
  time maximize resiliency characteristics of your deployment, that can be a
  difficult thing to figure out particularly if any of your infrastructure
  changes:
<ul>
  <li>if you add another node to your environment, your clusters,</li>
  <li>if you upgrade your infrastructure,</li>
  <li>if you change the configuration of your infrastructure,</li>
  <li>
  if you add another service to your set of workloads that you're running.
  </li>
</ul>
  If these factors change, so does the ability to run optimization routines. To
  help you identify the optimal configuration of your infrastructure but in accordance
  with your own constraints is again the study of{" "}
  [Nighthawk](/projects/nighthawk).{" "}
<h3>
  Check out the CNCF On-Demand Webinar:{" "}
  [Meshery](/cloud-native-management/meshery) - The Cloud Native
  Manager to learn more!
</h3>
<div class="iframe-container">

  <iframe
  width="460"
  height="215"
  src="https://www.youtube.com/embed/mU8qHUGYsk8"
  loading="lazy"
  title="YouTube video player"
  frameborder="0"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
  allowfullscreen
  ></iframe>

</div>
