---
docType: "Chapter"
chapterTitle: "Debugging (Optional)"
description: "Meshery, collaborative Kubernetes manager"
videos: 4
lectures: 12
order: 5
slug: debugging
title: "Debugging (Optional)"
url: /learn/learning-paths/mastering-service-meshes-for-developers/introduction-to-service-meshes/linkerd/debugging/
learnpath: mastering-service-meshes-for-developers
course: introduction-to-service-meshes
section: linkerd
chapter: debugging
pageType: chapter
---

{{< chapter-style >}}
<h2 class="chapter-sub-heading">Debugging application using Linkerd</h2>

We will be using Linkerd to debug the sample application, we had deployed earlier in the workshop. The demo application emojivoto has some issues. Let's use that and Linkerd to diagnose an application that fails in ways which are a little more subtle than the entire service crashing.

Let's jump into debugging the Emojivoto application right away.

<br />

<h3 class="chapter-sub-heading">Exploring the Linkerd Dashboard</h3>

In the event that you look at the Linkerd dashboard (by running the `linkerd dashboard` command), you should see all the resources in the emojivoto namespace, including the deployments. Every deployments running Linkerd shows success rate, requests per second and latency percentiles. If you see closely, you will observe success rate is below 100% because of some buggy endpoint present in the service.

<a href="octopus.webp">
  <img src="octopus.webp" width="100%" align="center" />
</a>

The first thing you'll see here is that the web deployment is taking traffic from vote-bot (a deployment included with emojivoto to continually generate a low level of live traffic). The web deployment also has two outgoing dependencies, emoji and voting.

While the emoji deployment is handling every request from web successfully, it looks like the voting deployment is failing some requests! A failure in a dependent deployment may be exactly what is causing the errors that web is returning.

<h3 class="chapter-sub-heading"> Debugging the application</h3>

Scrolling down a little from the deployment page, we'll see a live list of all traffic that is incoming to and outgoing from web.

<a href="webtop.webp">
  <img src="webtop.webp" width="100%" align="center" />
</a>

There are two calls that are not at 100%: the first is vote-bot's call to the '/api/vote' endpoint. The second is the 'VoteDoughnut' call from the web organization to its needy arrangement, casting a ballot.

Since '/api/vote' is an approaching call, and 'VoteDoughnut' is an active call, this is a decent sign that this endpoint is what's causing the issue!

To burrow somewhat more profound, we can click on the `tap` symbol in the extreme right section. This will take us to the live rundown of requests that match just this endpoint. You'll see 'Unknown under the GRPC status section'.

<a href="webtap.webp">
  <img src="webtap.webp" width="100%" align="center" />
</a>

This is because the requests are failing with a [gRPC status code 2](https://pkg.go.dev/google.golang.org/grpc/codes#Code), which is a common error response.

_Note: Linkerd is aware of gRPC's response classification without any other configuration._

Now at this point we have all the necessary debugging information which can help us to restore the application to stable/working state.
{{< /chapter-style >}}
