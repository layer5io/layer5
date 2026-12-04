---
docType: "Chapter"
id: "deploy-dapr-statestore-component.mdx"
chapterTitle: "Deploy Dapr StateStore Component"
description: 
videos: 0
lectures: 4
order: 4
slug: deploy-dapr-statestore-component
title: "Deploy Dapr StateStore Component"
url: /learn/learning-paths/mastering-kubernetes-for-engineers/explore-dapr-with-meshery/dapr/deploy-dapr-statestore-component/
learnpath: mastering-kubernetes-for-engineers
course: explore-dapr-with-meshery
section: dapr
chapter: deploy-dapr-statestore-component
pageType: chapter
---

{{< chapter-style >}}
<h3 class="chapter-sub-heading">Create, Configure and Deploy Dapr Redis State Store Component</h3>

Following the deployment of the Redis state store, we will use Meshery to create and configure the Dapr state store component. This involves specifying essential details, including the redisHost and redisPassword fields in the Dapr component configuration, which tell Dapr where to find the Redis server and how to authenticate.

This setup ensures that Dapr connects to the correct Redis instance, allowing it to handle state management seamlessly without direct involvement from your application.

<h4 class="chapter-sub-heading">Search for Component</h4>

1. On the Dock at the bottom of the design canvas, click on **Components**.
1. Search for "dapr".
1. Click on the drop-down and drag and drop **component** to the design canvas. This is the Dapr component custom resource we discussed when learning about the Dapr control plane.

<a href="drag-component.png">
  <img src="drag-component.png" width="100%" align="center" />
</a>

<h4 class="chapter-sub-heading" style="margin-top: 1.4rem">Configure State Store and Deploy</h4>

Now you can start configuring the Dapr state-store.

1. Click on the component to open the configuration tab.
1. Enter _state-store_ as the **name**.
1. Enter _kubernetes_ in the **Secret store** field.
1. Enter _state.redis_ in the **Type** field.
1. Enter _v1_ in the **version** field.

<a href="state-store.png">
  <img src="state-store.png" width="100%" align="center" />
</a>

{{< meshery-embed embed_id="embedded-design-f0b9088c-ab17-41ee-9400-fcfc5f4d59a8" embed_script_src="/embed-test/embedded-design-statestore.js" >}}

1. Click on the **metadata** drop-down and begin to fill in the info.
1. For **Name**, enter _redisHost_.
1. For **Value**, enter _redis-master.default.svc.cluster.local:6379_.
1. Under **Secret Key Ref**, enter the pair _redis:redis-password_.

<a href="metadata.png">
  <img src="metadata.png" width="100%" align="center" />
</a>
5. Click the <b>Actions</b> button and deploy.

Next we will deploy the Python and Node.js applications.
{{< /chapter-style >}}
