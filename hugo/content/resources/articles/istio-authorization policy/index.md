---
title: "Istio Authorization Policy"
thumbnail: istio.svg
darkthumbnail: istio.svg
date: 2022-06-01 10:30:05 -0530
content_type: Article
category: Service Mesh
mesh: Istio
technology: Docker
tags:
 - Istio
featured: false
resource: true
slug: istio-authorization policy
url: /resources/service-mesh/istio-authorization-policy/
---

<div class="intro">
<p>
Istio is a massive project with a wide range of capabilities and deployment options. We will learn about the Istio’s authorization policy with an example .
</p>
</div>

<p>
<h2>Let’s see Istio’s Security Architecture </h2> 
</p>
<p>
  Before we directly jump into Istio's Authorization policies let's have a glance at Istio's Security architecture. The below diagram is directly referenced from Istio documentation. From the control plane, users can create things like authorization policies authentication policies, and policies will get translated into envoy config and streamed bent the varied proxies that form up the service mesh, on the information plane side there is east-west traffic from service b to c and also the actual communication takes place through sidecar proxies. If the traffic is entering it moves to the Ingress gateway and if it’s leaving it can attend the Egress gateway in between all this we will apply JWT enforcements.
</p>
<p>
  <img src="./istio-securityarch.svg" align="center" alt="comparative spectrum" />
</p>
<h2> Istio includes a high-level architecture that involves multiple factors such as:</h2>

<p>
<ul>
<li>  Certificate Authority for key and certificate management </li>
<li> Sidecar and perimeter proxies work as Policy Enforcement Points to secure communication between the clients and servers. </li>
<li> A set of Envoy proxy extensions is there to manage telemetry and auditing </li>

</ul>
</p>

<h2> Istio’s Authorization policies</h2>
<p>
<ul>
<li>  Workload-to-workload and end-user-to-workload authorization. </li>
<li> A Simple API includes one single Authorization Policy, which is easy to use and maintain.</li>
<li>Flexible semantics: operators can define custom conditions on Istio attributes, and use DENY and permit actions. </li>
<li>  High performance: Istio authorization gets enforced natively on the Envoy. </li>
<li> High compatibility: supports gRPC, HTTP, HTTPS, and HTTP2 natively, additionaly as well as any plain TCP protocols. </li>

</ul>
</p>

<h2>
  Example Authorization Policy
</h2>
<p>
In this example, we allow access to our service httpbin in namespace foo from any JWT (regardless of the principle) to use the GET method.
</p>

``` 
apiVersion: "security.istio.io/v1beta1"
kind: "AuthorizationPolicy"
metadata:
  name: "allow-reads"
  namespace: foo
spec:
  selector:
    matchLabels:
      app: httpbin
  rules:
  - from:
    - source:
        principals: ["*"]
    to:
    - operation:
        methods: ["GET"]

```
<h2>Access Flow with Auth Policies</h2>

<p>
  There is some logic behind how authorization is set given defined AuthorizationPolicies. Below is that the flow as taken directly from the Istio documentation.
</p>
<ul>
<li>If there are any CUSTOM policies that match the request, evaluate and deny the request if the evaluation result's is deny.</li>
<li>If there are any DENY policies that match with the request, deny the request.</li>
<li>If there are not any ALLOW policies for the workload, allow the request.</li>
<li>If any of the ALLOW policies gets match with the request, allow the request.</li>
<li>Deny the request.</li>
</ul>
