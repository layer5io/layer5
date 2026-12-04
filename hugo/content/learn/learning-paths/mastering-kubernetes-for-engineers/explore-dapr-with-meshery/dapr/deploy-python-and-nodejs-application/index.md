---
docType: "Chapter"
id: "deploy-python-and-nodejs-application.mdx"
chapterTitle: "Deploy Python and NodeJS application"
description: 
videos: 0
lectures: 4
order: 5
slug: deploy-python-and-nodejs-application
title: "Deploy Python and NodeJS application"
url: /learn/learning-paths/mastering-kubernetes-for-engineers/explore-dapr-with-meshery/dapr/deploy-python-and-nodejs-application/
learnpath: mastering-kubernetes-for-engineers
course: explore-dapr-with-meshery
section: dapr
chapter: deploy-python-and-nodejs-application
pageType: chapter
---

{{< chapter-style >}}
<h3 class="chapter-sub-heading">Deploy Node.js Application</h3>

1. Clone [this](https://github.com/dapr/quickstarts.git) repo and cd into **quickstarts/tutorials/hello-kubernetes/deploy** directory to get the Node.js and Python YAML files.

1. Import the Node.js application into Meshery.

{{< meshery-embed embed_id="embedded-design-13665e6e-53cc-4cf4-9e8e-280237428672" embed_script_src="/embed-test/embedded-design-node-application.js" >}}

The Dapr annotations in the manifest file will let the Dapr sidecar injector know that it is supposed to inject a sidecar container into this pod during creation.

```yaml
annotations:
        dapr.io/enabled: "true"
        dapr.io/app-id: "nodeapp"
        dapr.io/app-port: "3000"
        dapr.io/enable-api-logging: "true"
```
1. Click the **Actions** button and deploy.

<h3 class="chapter-sub-heading">Deploy Python Application</h3>

Follow previous steps to import and Deploy the python application.

{{< meshery-embed embed_id="embedded-design-03016ef6-7124-4169-a5c0-f403711d480d" embed_script_src="/embed-test/embedded-design-python-application.js" >}}
Switch to visualizer and filter according to these specifications:

- For **View Selector** select **Single Namespace**.
- For **Kinds** select the resources you want to see including _Deployments, Pods, Services, Replicaset_.
- For **Labels** select _app=node_ and _app=python_.

You should see the daprd sidecar containers in both the python and node pods.

<a href="filter-node-python.png">
  <img src="filter-node-python.png" width="100%" align="center" />
</a>
{{< /chapter-style >}}
