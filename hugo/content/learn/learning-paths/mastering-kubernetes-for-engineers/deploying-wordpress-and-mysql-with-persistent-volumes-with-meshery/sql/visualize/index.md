---
docType: "Chapter"
id: "visualize"
chapterTitle: "Visualize Deployed Resources"
description: "In this section you will use the Visualize tool to see the resources in the cluster"
videos: 4
lectures: 12
order: 6
slug: visualize
title: "Visualize Deployed Resources"
url: /learn/learning-paths/mastering-kubernetes-for-engineers/deploying-wordpress-and-mysql-with-persistent-volumes-with-meshery/sql/visualize/
learnpath: mastering-kubernetes-for-engineers
course: deploying-wordpress-and-mysql-with-persistent-volumes-with-meshery
section: sql
chapter: visualize
pageType: chapter
---

{{< chapter-style >}}
<h2 class="chapter-sub-heading">Visualizing the Deployed Resources</h2>

To view the resources deployed, use the Visualize section of the _Kanvas_. In this section, you can apply filters to display the specific resources you want to see.

1.  Move to the Visualize tab.
2.  Click the filter icon and choose the appropriate filters

    - For "Kinds" select `Deployment`, `Service`, `PersistentVolume`, `PersistentVolumeClaim` and `Secret`
    - For the "label" select `dev=tutorial`

3.  You can also use the icons on the right sidebar to filter the resources.

      - After selecting your filters, you should see a view displaying only your relevant resources, as shown in the image below.

      <br />
      <a href="wp19.png">
        <img src="wp19.png" width="100%" align="center" />
      </a>

_Figure: Filter resources_

<h2 class="chapter-sub-heading">Resource Details</h2>

You can click on any resource to view more details about it in the "Details" section on the right sidebar.

**Deployment**

<br />
<a href="wp23.png">
  <img src="wp23.png" width="100%" align="center" />
</a>

_Figure: Get more details about deployment_

**Service**

The Service details only display the cluster IP for now. So there is no way to access the application externally.

<br />
<a href="wp20.png">
  <img src="wp20.png" width="100%" align="center" />
</a>

_Figure: Get more details about service_

<h2 class="chapter-sub-heading">Deleting Resources</h2>

To delete the resources, use the `Undeploy` option from the Action dropdown in the _Design_ tab.
{{< /chapter-style >}}
