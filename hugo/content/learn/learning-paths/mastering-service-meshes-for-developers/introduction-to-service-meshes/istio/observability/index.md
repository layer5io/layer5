---
docType: "Chapter"
chapterTitle: "Observability"
description: "Meshery, collaborative Kubernetes manager"
videos: 4
lectures: 12
order: 4
slug: observability
title: "Observability"
url: /learn/learning-paths/mastering-service-meshes-for-developers/introduction-to-service-meshes/istio/observability/
learnpath: mastering-service-meshes-for-developers
course: introduction-to-service-meshes
section: istio
chapter: observability
pageType: chapter
---

{{< chapter-style >}}
<h2 class="chapter-sub-heading">Install Telemetry Add-ons</h2>

Using Meshery, install Istio telemetry add-ons. In the Istio management page:

1. Click the (+) icon on the `Apply Service Mesh Configuration` card.
1. Select each of the following add-ons:
   1. [Prometheus](https://prometheus.io/)
   1. [Grafana](https://grafana.com/)
   1. [Jaeger](https://www.jaegertracing.io/)

<a href="istio-addons.webp">
  <img src="istio-addons.webp" width="100%" align="center" />
</a>

You will use Prometheus and Grafana for collecting and viewing metrics and [Jaeger](https://www.jaegertracing.io/) collecting and viewing distributed traces. Expose each add-on external to the cluster. Each the service network typs are set to "LoadBalancer".

<h3 class="chapter-sub-heading">Service Mesh Performance and Telemetry</h3>

Many of the labs require load to be placed on the sample apps. Let's generate HTTP traffic against the BookInfo application, so we can see interesting telemetry.

Verify access through the Ingress Gateway:

```sh
kubectl get service istio-ingressgateway -n istio-system
```

Once we have the port, we can append the IP of one of the nodes to get the host.

The URL to run a load test against will be `http://<IP/hostname of any of the nodes in the cluster>:<ingress port>/productpage`

**Please note:** If you are using Docker Desktop, please use the IP address of your host. You can leave the port blank. For example: `http://1.2.3.4/productpage`. Managed kubernetes service users will need to use `http://<external-ip of istio-ingressgateway>/productpage` as done in expose services section.

Use the computed URL above in Meshery, in the browser, to run a load test and see the results.

<h4 class="chapter-sub-heading">
  Connect Grafana (optionally, Prometheus) to Meshery.
</h4>

On the Settings page:

1. Navigate to the `Metrics` tab.
1. Enter Grafana's URL:port number and submit.

<h4 class="chapter-sub-heading">
  Use Meshery to generate load and analyze performance.
</h4>

On the Performance page:

1. give this load test a memorable name
1. enter the URL to the BookInfo productpage
1. select `Istio` in the `Service Mesh` dropdown
1. enter a valid number for `Concurrent requests`
1. enter a valid number for `Queries per second`
1. enter a valid `Duration` (a number followed by `s` for seconds (OR) `m` for minutes (OR) `h` for hour)
1. use the host IP address in the request Tab and in the advanced options, type in the header as `Host:<app-name>`

Click on `Run Test`. A performance test will run and statistical analysis performed. Examine the results of the test and behavior of the service mesh.

Next, you will begin controlling requests to BookInfo using traffic management features.

<br />
<h3>Alternative: Manual installation</h3>
Follow these steps if the above steps did not work
<br />
<br />

<h4 class="chapter-alt-heading"> Install Add-ons:</h4>
<br />

**Prometheus**

```sh
kubectl apply -f https://raw.githubusercontent.com/istio/istio/release-1.7/samples/addons/prometheus.yaml

```

**Grafana**

```sh
kubectl apply -f https://raw.githubusercontent.com/istio/istio/release-1.7/samples/addons/grafana.yaml

```

**Jaeger**

```sh
kubectl apply -f https://raw.githubusercontent.com/istio/istio/release-1.7/samples/addons/jaeger.yaml

```

<h4 class="chapter-alt-heading"> Exposing services</h4>

Istio add-on services are deployed by default as `ClusterIP` type services. We can expose the services outside the cluster by either changing the Kubernetes service type to `NodePort` or `LoadBalancer` or by port-forwarding or by configuring Kubernetes Ingress.

**Option 1: Expose services with NodePort**
To expose them using NodePort service type, we can edit the services and change the service type from `ClusterIP` to `NodePort`

**Option 2: Expose services with port-forwarding**
Port-forwarding runs in the foreground. We have appeneded `&` to the end of the above 2 commands to run them in the background. If you donot want this behavior, please remove the `&` from the end.

<h4 class="chapter-alt-heading"> Prometheus</h4>

You will need to expose the Prometheus service on a port either of the two following methods:

**Option 1: Expose services with NodePort**

```sh
kubectl -n istio-system edit svc prometheus
```

To find the assigned ports for Prometheus:

```sh
kubectl -n istio-system get svc prometheus
```

**Option 2: Expose Prometheus service with port-forwarding:**
\*\*
Expose Prometheus service with port-forwarding:

```sh
kubectl -n istio-system port-forward \
  $(kubectl -n istio-system get pod -l app=prometheus -o jsonpath='{.items[0].metadata.name}') \
  9090:9090 &
```

Browse to `http://<ip>:<port>` and in the `Expression` input box enter: `istio_request_bytes_count`. Click the Execute button.

<br />
<img src="Prometheus.webp" align="center" width="100%" />

<br />
<br />
<h4 class="chapter-alt-heading"> Grafana</h4>

You will need to expose the Grafana service on a port either of the two following methods:

```sh
kubectl -n istio-system edit svc grafana
```

Once this is done the services will be assigned dedicated ports on the hosts.

To find the assigned ports for Grafana:

```sh
kubectl -n istio-system get svc grafana
```

**Expose Grafana service with port-forwarding:**

```sh
kubectl -n istio-system port-forward $(kubectl -n istio-system get pod -l app=grafana \
  -o jsonpath='{.items[0].metadata.name}') 3000:3000 &
```

<img src="Grafana_Istio_Dashboard.webp" align="center" width="100%" />

<br />
<br />
<h4 class="chapter-alt-heading"> Distributed Tracing</h4>

The sample Bookinfo application is configured to collect trace spans using Zipkin or Jaeger. Although Istio proxies are able to automatically send spans, it needs help from the application to tie together the entire trace. To do this applications need to propagate the appropriate HTTP headers so that when the proxies send span information to Zipkin or Jaeger, the spans can be correlated correctly into a single trace.

To do this the application collects and propagates the following headers from the incoming request to any outgoing requests:

- `x-request-id`
- `x-b3-traceid`
- `x-b3-spanid`
- `x-b3-parentspanid`
- `x-b3-sampled`
- `x-b3-flags`
- `x-ot-span-context`

<br />

<a href="jaeger.webp">
  <img src="jaeger.webp" width="100%" align="center" />
</a>

<br />
<br />

<h4 class="chapter-alt-heading"> Exposing services</h4>

Istio add-on services are deployed by default as `ClusterIP` type services. We can expose the services outside the cluster by either changing the Kubernetes service type to `NodePort` or `LoadBalancer` or by port-forwarding or by configuring Kubernetes Ingress. In this lab, we will briefly demonstrate the `NodePort` and port-forwarding ways of exposing services.

<h5 class="chapter-alt-heading"> Option 1: Expose services with NodePort</h5>

To expose them using NodePort service type, we can edit the services and change the service type from `ClusterIP` to `NodePort`

For Jaeger, either of `tracing` or `jaeger-query` can be exposed.

```sh
kubectl -n istio-system edit svc tracing
```

Once this is done the services will be assigned dedicated ports on the hosts.

To find the assigned ports for Jaeger:

```sh
kubectl -n istio-system get svc tracing
```

<h5 class="chapter-alt-heading">
  Option 2: Expose services with port-forwarding
</h5>

To port-forward Jaeger:

```sh
kubectl -n istio-system port-forward \
  $(kubectl -n istio-system get pod -l app=jaeger -o jsonpath='{.items[0].metadata.name}') \
  16686:16686 &
```

<h4 class="chapter-alt-heading"> View Traces</h4>

Let us find the port Jaeger is exposed on by running the following command:

```sh
kubectl -n istio-system get svc tracing
```

You can click on the link at the top of the page which maps to the right port and it will open Jaeger UI in a new tab.
{{< /chapter-style >}}
