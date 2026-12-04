---
title: Aperture Agent
subtitle: Collaborative and visual infrastructure as design for Aperture Agent
integrationIcon: icons/color/aperture-agent-color.svg
darkModeIntegrationIcon: icons/white/aperture-agent-white.svg
docURL: https://docs.meshery.io/extensibility/integrations/aperture-agent
description: 
category: Orchestration & Management
subcategory: Scheduling & Orchestration
registrant: Artifact Hub
components: [
{
"name": "agent",
"colorIcon": "icons/components/agent/icons/color/agent-color.svg",
"whiteIcon": "icons/components/agent/icons/white/agent-white.svg",
"description": "",
}]
featureList: [
  "Collects and analyzes telemetry data",
  "Provides traffic control and shaping",
  "Integrates with various observability tools"
]
workingSlides: [
  /images/collections/integrations/_images/kanvas-visualizer.png,
  /images/collections/integrations/_images/kanvas-designer.png
]
howItWorks: "Integrates Aperture Agent"
howItWorksDetails: "Enhanced observability and security for Kubernetes applications"
url: /cloud-native-management/meshery/integrations/aperture-agent/
---

<p>
The Aperture Agent is the decision executor of the Aperture system. In addition to gathering data, the Aperture Agent functions as a gatekeeper, acting on traffic based on decisions made by the Aperture Controller. Specifically, depending on feedback from the Controller, the Agent will effectively allow or drop incoming requests. Further supporting the Controller, the Agent works to inject information into traffic, including the specific traffic-shaping decisions made and classification labels which can later be used in policing. One Agent is deployed per node.

</p>
<p>Collaboratively and visually diagram your cloud native infrastructure with GitOps-style pipeline integration. Design, test, and manage configuration your Kubernetes-based, containerized applications as a visual topology.</p>
<p>Looking for best practice cloud native design and deployment best practices? Choose from thousands of pre-built components in Kanvas. Choose from hundreds of ready-made design patterns by importing templates from Meshery Catalog or use our low code designer, Kanvas, to create and deploy your own cloud native infrastructure designs.</p>
