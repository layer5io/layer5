---
title: AWS Route 53 Resolver
subtitle: Collaborative and visual infrastructure as design for AWS Route 53 Resolver
integrationIcon: icons/color/aws-route53resolver-controller-color.svg
darkModeIntegrationIcon: icons/white/aws-route53resolver-controller-white.svg
docURL: https://docs.meshery.io/extensibility/integrations/aws-route53resolver-controller
description: 
category: Cloud Native Network
subcategory: Networking Content Delivery
registrant: GitHub
components: [
{
"name": "field-export",
"colorIcon": "icons/components/field-export/icons/color/field-export-color.svg",
"whiteIcon": "icons/components/field-export/icons/white/field-export-white.svg",
"description": "",
},
{
"name": "adopted-resource",
"colorIcon": "icons/components/adopted-resource/icons/color/adopted-resource-color.svg",
"whiteIcon": "icons/components/adopted-resource/icons/white/adopted-resource-white.svg",
"description": "",
},
{
"name": "resolver-endpoint",
"colorIcon": "icons/components/resolver-endpoint/icons/color/resolver-endpoint-color.svg",
"whiteIcon": "icons/components/resolver-endpoint/icons/white/resolver-endpoint-white.svg",
"description": "",
},
{
"name": "resolver-rule",
"colorIcon": "icons/components/resolver-rule/icons/color/resolver-rule-color.svg",
"whiteIcon": "icons/components/resolver-rule/icons/white/resolver-rule-white.svg",
"description": "",
},
{
"name": "iam-role-selector",
"colorIcon": "icons/components/iam-role-selector/icons/color/iam-role-selector-color.svg",
"whiteIcon": "icons/components/iam-role-selector/icons/white/iam-role-selector-white.svg",
"description": "",
}]
featureList: [
  "Local VPC domain names for EC2 instances (for example, ec2-192-0-2-44.compute-1.amazonaws.com).
",
  "Records in private hosted zones (for example, acme.example.com).
",
  "For public domain names, Route 53 Resolver performs recursive lookups against public name servers on the internet.
"
]
workingSlides: [
  /images/collections/integrations/_images/kanvas-visualizer.png,
  /images/collections/integrations/_images/kanvas-designer.png
]
howItWorks: "Collaborative Infrastructure as Design"
howItWorksDetails: "Collaboratively manage infrastructure with your coworkers synchronously sharing the same designs."
url: /cloud-native-management/meshery/integrations/aws-route-53-resolver/
---

<p>
Amazon Route 53 Resolver responds recursively to DNS queries from AWS resources for public records, Amazon VPC-specific DNS names, and Amazon Route 53 private hosted zones, and is available by default in all VPCs.
</p>
<p>Collaboratively and visually diagram your cloud native infrastructure with GitOps-style pipeline integration. Design, test, and manage configuration your Kubernetes-based, containerized applications as a visual topology.</p>
<p>Looking for best practice cloud native design and deployment best practices? Choose from thousands of pre-built components in Kanvas. Choose from hundreds of ready-made design patterns by importing templates from Meshery Catalog or use our low code designer, Kanvas, to create and deploy your own cloud native infrastructure designs.</p>
