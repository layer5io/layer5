---
title: Kubernetes Metrics Server
subtitle: Collaborative and visual infrastructure as design for Kubernetes Metrics Server
integrationIcon: icons/color/metrics-server-color.svg
darkModeIntegrationIcon: icons/white/metrics-server-white.svg
docURL: https://docs.meshery.io/extensibility/integrations/metrics-server
description: Metrics Server is a scalable, efficient source of container resource metrics for Kubernetes built-in autoscaling pipelines.
category: Observability and Analysis
subcategory: Monitoring
registrant: GitHub
components: []
featureList: [
  "Fast autoscaling, collecting metrics every 15 seconds.",
  "Resource efficiency, using 1 mili core of CPU and 2 MB of memory for each node in a cluster.",
  "Scalable support up to 5,000 node clusters."
]
workingSlides: [
  /images/collections/integrations/_images/kanvas-visualizer.png,
  /images/collections/integrations/_images/kanvas-designer.png
]
howItWorks: "Collaborative Infrastructure as Design"
howItWorksDetails: "Collaboratively manage infrastructure with your coworkers synchronously sharing the same designs."
url: /cloud-native-management/meshery/integrations/kubernetes-metrics-server/
---

<p>
Metrics Server is a scalable, efficient source of container resource metrics for Kubernetes built-in autoscaling pipelines.
</p>
<p>Metrics Server collects resource metrics from Kubelets and exposes them in Kubernetes apiserver through Metrics API for use by Horizontal Pod Autoscaler and Vertical Pod Autoscaler.</p>
