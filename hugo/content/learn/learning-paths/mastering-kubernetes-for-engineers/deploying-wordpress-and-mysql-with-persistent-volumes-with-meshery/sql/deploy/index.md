---
docType: "Chapter"
id: "deploy"
chapterTitle: "Validate and Deploy Resources"
description: "In this section you will validate your design and deploy the resources to a Kubernetes cluster"
videos: 4
lectures: 12
order: 5
slug: deploy
title: "Validate and Deploy Resources"
url: /learn/learning-paths/mastering-kubernetes-for-engineers/deploying-wordpress-and-mysql-with-persistent-volumes-with-meshery/sql/deploy/
learnpath: mastering-kubernetes-for-engineers
course: deploying-wordpress-and-mysql-with-persistent-volumes-with-meshery
section: sql
chapter: deploy
pageType: chapter
---

{{< chapter-style >}}
<h2 class="chapter-sub-heading">Deploy the Resources</h2>

1. Click `Actions` in the top right corner and click on `Deploy`.

<br />
<a href="wp15.png">
  <img src="wp15.png" width="100%" align="center" />
</a>

_Figure: Actions dropdown menu_

2. The design will be validated to make sure there are no errors.

<br />
<a href="wp15.png">
  <img src="wp15.png" width="100%" align="center" />
</a>

_Figure: Validate design_

3. Choose the Kubernetes cluster you want to deploy to.

<br />
<a href="wp17.png">
  <img src="wp17.png" width="100%" align="center" />
</a>

_Figure: Choose deployment Environment_

    **_Note_**: The Meshery Playground is connected to live Kubernetes cluster(s) and allows users full control over these clusters but you can also have the option to add your own Kubernetes cluster to the Playground.

4. Finally click `Deploy` to deploy the application to the cluster.

<br />
<a href="wp18.png">
  <img src="wp18.png" width="100%" align="center" />
</a>

_Figure: Deploy resources_

5. To check the status of your deployment, click on the notification icon on the top right corner. You can click on `Open In visualizer` to navigate to the Visualize section or follow the steps below.

<br />
<a href="wp22.png">
  <img src="wp22.png" width="100%" align="center" />
</a>

_Figure: Deploy resources_
{{< /chapter-style >}}
