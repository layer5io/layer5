---
title: "Istio Ingress Gateway in Kubernetes"
thumbnail: Istio Ingress Gateway.webp
darkthumbnail: Istio Ingress Gateway.webp
date: 2022-04-01 10:30:05 -0530
category: Service Mesh
tags:
 - Gateway
content_type: Article
product: Meshery
technology: Kubernetes
mesh: Istio
featured: false
resource: true
slug: istio-ingress-gateway-in-kubernetes
url: /resources/service-mesh/istio-ingress-gateway-in-kubernetes/
---

<p>
  Predominantly, Kubernetes has used an Ingress controller to handle the traffic that enters the cluster from the outside. 
  Istio has replaced all the familiar Ingress resource with new Gateway and VirtualServices resources.
  They work in sync to route all the traffic into the mesh.
  Inside the mesh there is no requirement for Gateways since the services can access each other by a cluster local service name.
</p>
<h3>Let’s understand the working with a representation</h3>
<p>
<img src="./Istio Ingress Gateway No Title.webp" align="center" alt="Istio Ingress Gateway in Kubernetes No Title" />
</p>
<p>
<ul>
<li>Firstly A request is made by a client on a specific port</li>
<li>Then a load balancer on this port listens and forwards the request to one of the workers in theh cluster on same or a new port</li>
<li>Inside the cluster the request is routed to the Istio Ingress Gateway which is listened on the port of the load balancer</li>
<li>The Service forwards the requestto an Istio Ingress Gateway Pod which is managed by a deployment</li>
<li>The Ingress Gateway Pod is configured by a Gateway and a VirtualService.</li>
<li>The Gateway configures all the ports, protocol, and certificates.</li>
<li>The Virtual Service configures all the routing information to find the correct Servicein it.</li>
<li>The Istio Ingress Gateway Pod routes the request to the application Service.</li>
<li>And lastly, the application Service routes the request to an application Pod which is managed by a deployment.</li>
</ul>
</p>
<ul>
</ul>

<h2>
   Ingress Gateway Service
</h2>

<p>
  The Ingress Gateway Service must listen to all the ports to be able to forward the traffic to the Ingress Gateway pods. 
  Here we will be using routing to bring all the port numbers back to their initial state.
</p>

<p>
  Note that a Kubernetes Service is not a real service, but, since we are using type: 
  "NodePort", all the request will be handled by the kube-proxy provided by Kubernetes and forwarded to a node with a current running pod. 
  Once on the node, an IP-tables is configured a request will be forwarded to the appropriate pod.
</p>

```yaml

# From the istio-ingressgateway service
  ports:
  - name: http2
    nodePort: 30000
    port: 80
    protocol: TCP
  - name: https
    nodePort: 30443
    port: 443
    protocol: TCP
  - name: mysql
    nodePort: 30306
    port: 3306
    protocol: TCP
```
<p>
  If we inspect the service, we will see that it defines more ports than we have describe above.
  So these ports will be used for all the internal Istio communication.
</p>

<h2>
  Ingress Gateway Deployment
</h2>

<p> 
It's a wrapper around the Envoy proxy and it is configured as the sidecars used inside the service mesh. 
When a Gateway or VirtualService gets changed,
they are detected by the Istio Pilot controller and converts this information to an Envoy configuration and sends it to all the proxies, including the Envoy inside the IngressGateway.
</p>

<p>
  Since container ports are not supposed to be declared in Kubernetes pods, we don't have to declare the ports in the Ingress Gateway Deployment.
  If we look inside the deployment we can see that there are a number of ports that are already declared anyway.
  We have to take care about the Ingress Gateway Deployment in SSL certificates. 
  To access the certificates inside the Gateway resources, make sure that we have mounted all the required certificates properly.
</p>

```yaml

# Example represents volume mounts
volumeMounts:
- mountPath: /etc/istio/ingressgateway-certs
  name: ingressgateway-certs
  readOnly: true
- mountPath: /etc/istio/ingressgateway-ca-certs
  name: ingressgateway-ca-certs
  readOnly: true

# Example represents volumes
volumes:
- name: ingressgateway-certs
  secret:
    defaultMode: 420
    optional: true
    secretName: istio-ingressgateway-certs
- name: ingressgateway-ca-certs
  secret:
    defaultMode: 420
    optional: true
    secretName: istio-ingressgateway-ca-certs
```

<h2>The Gateway</h2>

<p>
  The Gateway resources are used to configure the ports for Envoy and also support for the Kubernetes Ingress. 
  Since all the three ports are exposed with the servies, we need these ports to be handled by the Envoy. 
  It can be handled by declaring one or more Gateways.
</p>

```yaml

apiVersion: networking.istio.io/v1alpha3
kind: Gateway
metadata:
  name: default-gateway
  namespace: istio-system
spec:
  selector:
    istio: ingressgateway
  servers:

  - hosts:
    - '*'
    port:
      name: http
      number: 80
      protocol: HTTP

  - hosts:
    - '*'
    port:
      name: https
      number: 443
      protocol: HTTPS
    tls:
      mode: SIMPLE
      privateKey: /etc/istio/ingressgateway-certs/tls.key
      serverCertificate: /etc/istio/ingressgateway-certs/tls.crt

  - hosts: # For all the TCP routing this fields will be ignored, but it will be matched
    - '*'  # with the VirtualService, We use * since it will match anything.
    port:
      name: mysql
      number: 3306
      protocol: TCP
```

<h2>VirtualService</h2>
<p>
  The last interesting resource we have is the VirtualService, it used in concert with the Gateway to configure Envoy. 
</p>
<p>
  A general configuration for an HTTP(s) service
</p>

```yaml

apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: counter
spec:
  gateways:
  - default-gateway.istio-system.svc.cluster.local
  hosts:
  - counter.lab.example.com
  http:
  - match:
    - uri:
      prefix: /
    route:
    - destination:
        host: counter
        port:
          number: 80

```
<h2>Application Service and Deployment</h2>
<p>
  The request have now reached the application service and deployment. These are normal Kubernetes resources.
</p>

<h2>Extras:</h2>

<h3>Debugging Istio Gateway</h3>
<p>
  First we will use istioctl to check the configuration status of Istio Ingress Gateway:
</p>

```yaml

# istioctl proxy-status istio-ingressgateway-5586f47659-r64lb.istio-system
Clusters Match
Listeners Match
Routes Match

```
<p>
  If anything does not get synced with it, try restarting the ingress gateway pod once - it may be possible that it somehow an update got missed.
  If RDS looked good, we can check access logs of it. 
</p>

```yaml

#kubectl get configmap istio -n istio-system -o yaml | grep "accessLogFile: "
disable access log.\naccessLogFile: \"/dev/stdout\"\n\n# If accessLogEncoding

```
<p>
  Once all the access logs are enabled, we can try torequest a few more times and check the logs on the Ingress Gateway:
</p>

```yaml

# kubectl logs -n istio-system istio-ingressgateway-5586f47659-r64lb | grep -v deprecated

```
