---
title: SPIFFE
subtitle: Collaborative and visual infrastructure as design for SPIFFE
integrationIcon: icons/color/spiffe-color.svg
darkModeIntegrationIcon: icons/white/spiffe-white.svg
docURL: https://docs.meshery.io/extensibility/integrations/spiffe
description: 
category: Security & Compliance
subcategory: Key Management
registrant: GitHub
components: []
featureList: [
  "Design and apply policy for node and workload attestation.",
  "Configure your signing framework for securely issuing and renewing SVIDs.",
  "Simplify access from identified services to secret stores, databases, services meshes and cloud provider services."
]
workingSlides: [
  /images/collections/integrations/_images/kanvas-visualizer.png,
  /images/collections/integrations/_images/kanvas-designer.png
]
howItWorks: "Wrangle the Workload API"
howItWorksDetails: "Expertly use the Workload API specification to issue and retrieve SVIDs."
url: /cloud-native-management/meshery/integrations/spiffe/
---

<p>
The SPIFFE Project
</p>
<p>Meshery deploys and manages SPIRE (the SPIFFE Runtime Environment). SPIRE is a toolchain of APIs for establishing trust between software systems across a wide variety of hosting platforms. SPIRE exposes the SPIFFE Workload API, which can attest running software systems and issue SPIFFE IDs and SVIDs to them. This in turn allows two workloads to establish trust between each other, for example by establishing an mTLS connection or by signing and verifying a JWT token. SPIRE can also enable workloads to securely authenticate to a secret store, a database, or a cloud provider service.</p>
<p>Collaboratively and visually diagram your cloud native infrastructure with GitOps-style pipeline integration. Design, test, and manage configuration your Kubernetes-based, containerized applications as a visual topology.</p>
<p>Looking for best practice cloud native design and deployment best practices? Choose from thousands of pre-built components in Kanvas. Choose from hundreds of ready-made design patterns by importing templates from Meshery Catalog or use our low code designer, Kanvas, to create and deploy your own cloud native infrastructure designs.</p>
