---
title: Cilium
subtitle: The easiest way to get production-grade Kubernetes clusters with Cilium up and running
integrationIcon: icons/color/cilium-color.svg
darkModeIntegrationIcon: icons/white/cilium-white.svg
docURL: https://docs.meshery.io/extensibility/adapters/cilium
description: 
category: Cloud Native Network
subcategory: Service Mesh
registrant: GitHub
components: [
{
"name": "cilium-clusterwide-envoy-config",
"colorIcon": "icons/components/cilium-clusterwide-envoy-config/icons/color/cilium-clusterwide-envoy-config-color.svg",
"whiteIcon": "icons/components/cilium-clusterwide-envoy-config/icons/white/cilium-clusterwide-envoy-config-white.svg",
"description": "",
},
{
"name": "cilium-clusterwide-network-policy",
"colorIcon": "icons/components/cilium-clusterwide-network-policy/icons/color/cilium-clusterwide-network-policy-color.svg",
"whiteIcon": "icons/components/cilium-clusterwide-network-policy/icons/white/cilium-clusterwide-network-policy-white.svg",
"description": "",
},
{
"name": "cilium-egress-gateway-policy",
"colorIcon": "icons/components/cilium-egress-gateway-policy/icons/color/cilium-egress-gateway-policy-color.svg",
"whiteIcon": "icons/components/cilium-egress-gateway-policy/icons/white/cilium-egress-gateway-policy-white.svg",
"description": "",
},
{
"name": "cilium-endpoint",
"colorIcon": "icons/components/cilium-endpoint/icons/color/cilium-endpoint-color.svg",
"whiteIcon": "icons/components/cilium-endpoint/icons/white/cilium-endpoint-white.svg",
"description": "",
},
{
"name": "cilium-envoy-config",
"colorIcon": "icons/components/cilium-envoy-config/icons/color/cilium-envoy-config-color.svg",
"whiteIcon": "icons/components/cilium-envoy-config/icons/white/cilium-envoy-config-white.svg",
"description": "",
},
{
"name": "cilium-external-workload",
"colorIcon": "icons/components/cilium-external-workload/icons/color/cilium-external-workload-color.svg",
"whiteIcon": "icons/components/cilium-external-workload/icons/white/cilium-external-workload-white.svg",
"description": "",
},
{
"name": "cilium-identity",
"colorIcon": "icons/components/cilium-identity/icons/color/cilium-identity-color.svg",
"whiteIcon": "icons/components/cilium-identity/icons/white/cilium-identity-white.svg",
"description": "",
},
{
"name": "cilium-local-redirect-policy",
"colorIcon": "icons/components/cilium-local-redirect-policy/icons/color/cilium-local-redirect-policy-color.svg",
"whiteIcon": "icons/components/cilium-local-redirect-policy/icons/white/cilium-local-redirect-policy-white.svg",
"description": "",
},
{
"name": "cilium-network-policy",
"colorIcon": "icons/components/cilium-network-policy/icons/color/cilium-network-policy-color.svg",
"whiteIcon": "icons/components/cilium-network-policy/icons/white/cilium-network-policy-white.svg",
"description": "",
},
{
"name": "cilium-node-config",
"colorIcon": "icons/components/cilium-node-config/icons/color/cilium-node-config-color.svg",
"whiteIcon": "icons/components/cilium-node-config/icons/white/cilium-node-config-white.svg",
"description": "",
},
{
"name": "cilium-node",
"colorIcon": "icons/components/cilium-node/icons/color/cilium-node-color.svg",
"whiteIcon": "icons/components/cilium-node/icons/white/cilium-node-white.svg",
"description": "",
},
{
"name": "cilium-bgp-advertisement",
"colorIcon": "icons/components/cilium-bgp-advertisement/icons/color/cilium-bgp-advertisement-color.svg",
"whiteIcon": "icons/components/cilium-bgp-advertisement/icons/white/cilium-bgp-advertisement-white.svg",
"description": "",
},
{
"name": "cilium-bgp-cluster-config",
"colorIcon": "icons/components/cilium-bgp-cluster-config/icons/color/cilium-bgp-cluster-config-color.svg",
"whiteIcon": "icons/components/cilium-bgp-cluster-config/icons/white/cilium-bgp-cluster-config-white.svg",
"description": "",
},
{
"name": "cilium-bgp-node-config-override",
"colorIcon": "icons/components/cilium-bgp-node-config-override/icons/color/cilium-bgp-node-config-override-color.svg",
"whiteIcon": "icons/components/cilium-bgp-node-config-override/icons/white/cilium-bgp-node-config-override-white.svg",
"description": "",
},
{
"name": "cilium-bgp-node-config",
"colorIcon": "icons/components/cilium-bgp-node-config/icons/color/cilium-bgp-node-config-color.svg",
"whiteIcon": "icons/components/cilium-bgp-node-config/icons/white/cilium-bgp-node-config-white.svg",
"description": "",
},
{
"name": "cilium-bgp-peer-config",
"colorIcon": "icons/components/cilium-bgp-peer-config/icons/color/cilium-bgp-peer-config-color.svg",
"whiteIcon": "icons/components/cilium-bgp-peer-config/icons/white/cilium-bgp-peer-config-white.svg",
"description": "",
},
{
"name": "cilium-cidr-group",
"colorIcon": "icons/components/cilium-cidr-group/icons/color/cilium-cidr-group-color.svg",
"whiteIcon": "icons/components/cilium-cidr-group/icons/white/cilium-cidr-group-white.svg",
"description": "",
},
{
"name": "cilium-load-balancer-ip-pool",
"colorIcon": "icons/components/cilium-load-balancer-ip-pool/icons/color/cilium-load-balancer-ip-pool-color.svg",
"whiteIcon": "icons/components/cilium-load-balancer-ip-pool/icons/white/cilium-load-balancer-ip-pool-white.svg",
"description": "",
}]
featureList: [
  "Ensure Cilium Service Mesh daemonset operation",
  "Define microservice isolation using eBPF",
  "Visually configure and explore your Cilium Service Mesh topology"
]
workingSlides: [
  /images/collections/integrations/_images/kanvas-visualizer.png,
  /images/collections/integrations/_images/kanvas-designer.png
]
howItWorks: "Collaborative Infrastructure as Design"
howItWorksDetails: "Collaboratively manage infrastructure with your coworkers synchronously sharing the same designs."
url: /cloud-native-management/meshery/integrations/cilium/
---

<p>
Cilium is an open source software for providing, securing and observing network connectivity between container workloads - cloud native, and fueled by the revolutionary Kernel technology eBPF.
</p>
<p>Collaboratively and visually diagram your cloud native infrastructure with GitOps-style pipeline integration. Design, test, and manage configuration your Kubernetes-based, containerized applications as a visual topology.</p>
<p>Looking for best practice cloud native design and deployment best practices? Choose from thousands of pre-built components in Kanvas. Choose from hundreds of ready-made design patterns by importing templates from Meshery Catalog or use our low code designer, Kanvas, to create and deploy your own cloud native infrastructure designs.</p>
