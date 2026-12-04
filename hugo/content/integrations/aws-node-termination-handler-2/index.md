---
title: AWS Node Termination Handler
subtitle: Collaborative and visual infrastructure as design for AWS Node Termination Handler
integrationIcon: icons/color/aws-node-termination-handler-2-color.svg
darkModeIntegrationIcon: icons/white/aws-node-termination-handler-2-white.svg
docURL: https://docs.meshery.io/extensibility/integrations/aws-node-termination-handler-2
description: 
category: Provisioning
subcategory: Automation & Configuration
registrant: Artifact Hub
components: [
{
"name": "terminator",
"colorIcon": "icons/components/terminator/icons/color/terminator-color.svg",
"whiteIcon": "icons/components/terminator/icons/white/terminator-white.svg",
"description": "",
}]
featureList: [
  "Keep revision history and audit trail of all configuration changes",
  "Use Kanvas&lsquo;s visual designer to explore your App Mesh configuration",
  "Deploy Meshery on your EKS clusters for App Mesh management"
]
workingSlides: [
  /images/collections/integrations/_images/kanvas-visualizer.png,
  /images/collections/integrations/_images/kanvas-designer.png
]
howItWorks: "Collaborative Infrastructure as Design"
howItWorksDetails: "Collaboratively manage infrastructure with your coworkers synchronously sharing the same designs."
url: /cloud-native-management/meshery/integrations/aws-node-termination-handler/
---

<p>
Gracefully handle EC2 instance shutdown within Kubernetes

</p>
<p>AWS Node Termination Handler ensures that the Kubernetes control plane responds appropriately to events that can cause your EC2 instance to become unavailable, such as EC2 maintenance events, EC2 Spot interruptions, ASG Scale-In, ASG AZ Rebalance, and EC2 Instance Termination via the API or Console. If not handled, your application code may not stop gracefully, take longer to recover full availability, or accidentally schedule work to nodes that are going down.</p>
<p>Collaboratively and visually diagram your cloud native infrastructure with GitOps-style pipeline integration. Design, test, and manage configuration your Kubernetes-based, containerized applications as a visual topology.</p>
<p>Looking for best practice cloud native design and deployment best practices? Choose from thousands of pre-built components in Kanvas. Choose from hundreds of ready-made design patterns by importing templates from Meshery Catalog or use our low code designer, Kanvas, to create and deploy your own cloud native infrastructure designs.</p>
