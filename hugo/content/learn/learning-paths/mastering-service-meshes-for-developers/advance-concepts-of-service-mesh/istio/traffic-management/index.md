---
docType: "Chapter"
chapterTitle: "Traffic management"
description: "Meshery, collaborative Kubernetes manager"
videos: 4
lectures: 12
order: 5
slug: traffic-management
title: "Traffic management"
url: /learn/learning-paths/mastering-service-meshes-for-developers/advance-concepts-of-service-mesh/istio/traffic-management/
learnpath: mastering-service-meshes-for-developers
course: advance-concepts-of-service-mesh
section: istio
chapter: traffic-management
pageType: chapter
---

{{< chapter-style >}}
Service routes and version subsets should be in place given the destination rules applied in Lab 3. If they are not present, re-apply the destination rules:

<br />

```yaml
apiVersion: networking.istio.io/v1alpha3
kind: DestinationRule
metadata:
  name: productpage
spec:
  host: productpage
  subsets:
    - name: v1
      labels:
        version: v1
---

apiVersion: networking.istio.io/v1alpha3
kind: DestinationRule
metadata:
name: reviews
spec:
host: reviews
subsets: - name: v1
labels:
version: v1 - name: v2
labels:
version: v2 - name: v3
labels:
version: v3

---

apiVersion: networking.istio.io/v1alpha3
kind: DestinationRule
metadata:
name: ratings
spec:
host: ratings
subsets: - name: v1
labels:
version: v1 - name: v2
labels:
version: v2 - name: v2-mysql
labels:
version: v2-mysql - name: v2-mysql-vm
labels:
version: v2-mysql-vm

---

apiVersion: networking.istio.io/v1alpha3
kind: DestinationRule
metadata:
name: details
spec:
host: details
subsets: - name: v1
labels:
version: v1 - name: v2
labels:
version: v2

---

```

<br />

<h2 class="chapter-sub-heading">
  Start managing traffic routes
</h2>

Some basics to get us started.

<h3 class="chapter-sub-heading">
   Send all requests to Productpage v1
</h3>

```yaml
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: reviews
spec:
  hosts:
    - reviews
  http:
    - route:
        - destination:
            host: reviews
            subset: v1

```
_Using Meshery, apply custom configuration._

Refresh BookInfo productpage

<h3 class="chapter-sub-heading">
   Send all requests to Productpage v2
</h3>

```yaml
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: reviews
spec:
  hosts:
    - reviews
  http:
    - route:
        - destination:
            host: reviews
            subset: v2
```
_Using Meshery, apply custom configuration._

Refresh BookInfo productpage.

<h2 class="chapter-sub-heading">
   Traffic routing based on user or user-agent type
</h2>

<br/>

<h3 class="chapter-sub-heading">
   Redirect requests from mobile devices
</h3>

```yaml
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: bookinfo
spec:
  hosts:
    - "bookinfo.meshery.io"
  gateways:
    - sample-app-gateway
  http:
    - match:
        - headers:
            User-Agent:
              regex: ^.*Mobile.*$
      route:
        - headers:
            request:
              set:
                x-response: "Success with Mobile"
          destination:
            host: productpage
            port:
              number: 9080
    - route:
        - destination:
            host: product
            subset: random

```

Set your browser to mimic a mobile device. Enable Developer tools, if need. Refresh BookInfo productpage.

<h3 class="chapter-sub-heading">
   Redirect requests based on HTTP header information
</h3>

Example of using user information from HTTP headers to redirect requests.

```yaml
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: reviews
spec:
  hosts:
    - reviews
  http:
    - match:
        - headers:
            end-user:
              exact: naruto
      route:
        - destination:
            host: reviews
            subset: v2
    - match:
        - headers:
            end-user:
              exact: sasuke
      route:
        - destination:
            host: reviews
            subset: v3
    - route:
        - destination:
            host: reviews
            subset: v1

```

<h2 class="chapter-sub-heading">
   Traffic Mirroring with Istio
</h2>

You will need to generate load on BookInfo's productpage service. See Lab 4 for instructions for running a performance test.

```yaml
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: reviews
spec:
  hosts:
    - reviews
  http:
    - route:
        - destination:
            host: reviews
            subset: v1
          weight: 100
      mirror:
        host: reviews
        subset: v2
      mirror_percent: 100

```
Incrementally increase the traffic split percentage to the higher version service #. Start at 20% traffic split

```yaml
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: reviews
spec:
  hosts:
    - reviews
  http:
    - route:
        - destination:
            host: reviews
            subset: v1
          weight: 80
        - destination:
            host: reviews
            subset: v3
          weight: 20

```

Move to 50%. Observe in Meshery.

```yaml
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: reviews
spec:
  hosts:
    - reviews
  http:
    - route:
        - destination:
            host: reviews
            subset: v1
          weight: 50
        - destination:
            host: reviews
            subset: v3
          weight: 50

```
<h2 class="chapter-sub-heading">
   Injecting Latency
</h2>

Acknowledging the fallacy that the network is always reliable, you will intentionally cause a little chaos.

<h3 class="chapter-sub-heading">
   Exploring timeouts with Reviews service
</h3>

Note Istio Proxy's default timeout settings.

```yaml

---
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: reviews
spec:
  hosts:
    - reviews
  http:
    - match:
        - headers:
            end-user:
              exact: naruto
      fault:
        delay:
          percentage:
            value: 100.0
          fixedDelay: 11s
      route:
        - destination:
            host: reviews
            subset: v1
    - route:
        - destination:
            host: reviews
            subset: v2

```

<h3 class="chapter-sub-heading">
   Exploring timeouts with Ratings service
</h3>

```yaml

---
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: ratings
spec:
  hosts:
    - ratings
  http:
    - match:
        - headers:
            end-user:
              exact: naruto
      fault:
        delay:
          percentage:
            value: 100.0
          fixedDelay: 5s
      route:
        - destination:
            host: ratings
            subset: v1
    - route:
        - destination:
            host: ratings
            subset: v1

```

<h2 class="chapter-sub-heading">
    Retries
</h2>

Overcoming the latency issue.

<h3 class="chapter-sub-heading">
    Set 5 retry attempts and a 3 second timeout
</h3>

```yaml
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: reviews
spec:
  hosts:
    - reviews
  http:
    - route:
        - destination:
            host: reviews
            subset: v1
      retries:
        attempts: 5
        perTryTimeout: 3s

```

<br />
<h3>Alternative: Manual installation</h3>
Follow these steps if the above steps did not work
<br />
<br />

<h4 class="chapter-alt-heading"> Traffic management with Istio</h4>

If you haven't forked or cloned this repository, please do so now:

```sh
git clone https://github.com/layer5io/advanced-istio-service-mesh-workshop

```
<h4 class="chapter-alt-heading">
   
  Route all traffic to version V1 
  
</h4>

```sh
kubectl apply -f route-v1-v2/v1.yaml
```
<h4 class="chapter-alt-heading">
   
  Route all traffic to version V2 
  
</h4>

```sh
kubectl apply -f route-v1-v2/v2.yaml
```

<h3 class="chapter-sub-heading">
 
  Traffic routing based on user or user-agent type
</h3>

<h4 class="chapter-alt-heading"> Redirect requests from mobile devices</h4>

```sh
kubectl apply -f route-header/device.yaml
```

<h4 class="chapter-alt-heading"> Redirect requests based on Cookie data </h4>

```sh
kubectl apply -f route-header/user.yaml
```
{{< /chapter-style >}}
