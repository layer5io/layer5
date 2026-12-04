---
docType: "Chapter"
id: "import-designs"
chapterTitle: "Import Design Files and Merge"
description: "Here we will import the design files in Meshery Playground and learn how to merge designs."
videos: 4
lectures: 12
order: 2
slug: import-designs
title: "Import Design Files and Merge"
url: /learn/learning-paths/mastering-kubernetes-for-engineers/deploying-wordpress-and-mysql-with-persistent-volumes-with-meshery/sql/import-designs/
learnpath: mastering-kubernetes-for-engineers
course: deploying-wordpress-and-mysql-with-persistent-volumes-with-meshery
section: sql
chapter: import-designs
pageType: chapter
---

{{< chapter-style >}}
1. In the left sidebar, click on the upward arrow symbol (import icon) to import the designs into Meshery.
2. In the modal that appears:
   - Enter a name for your design in the "Design File Name" field (e.g. `mysql-deployment`).
   - Select `Kubernetes Manifest` from the "Design Type" dropdown menu.

<br />
<a href="wp1.png"><img src="wp1.png" width="100%" align="center" /></a>

_Figure: Import modal_

- Choose `File Upload` for the upload method, and select the file you just downloaded.
- Then, click on `Import`.
  <br />
  <a href="wp2.png"><img src="wp2.png" width="100%" align="center" /></a>

  _Figure: Import mysql-deployment_

3. Under the "Designs" tab, you will see the successfully imported `mysql-deployment` design.

   Clicking on the names of the designs on the `Designs` tab displays the visual representations of the various Kubernetes resources and their relationships on the canvas.

   <br />
   <a href="wp3.png"><img src="wp3.png" width="100%" align="center" /></a>

  _Figure: Imported designs on canvas_

4. Now, follow the same steps to import the `wordpress-deployment` file.

<br />
<a href="wp4.png"><img src="wp4.png" width="100%" align="center" /></a>

_Figure: wordpress-deployment_

<h2 class="chapter-sub-heading">Merging the Designs</h2>

Next, you will combine the WordPress and MySQL designs into a single design file. By merging these designs, you can manage and deploy both resources together.

To merge the MySQL deployment design with the WordPress deployment design:

1. Click and drag the `mysql-deployment` design from the left panel and drop it onto the design canvas of the `wordpress-deployment`.

<br />

<a href="wp5.png"><img src="wp5.png" width="100%" align="center" /></a>

_Figure: drag and drop design_

2. This action will open a merge modal asking if you want to merge the design, Click on `Merge`.

<br />
<a href="wp6.png"><img src="wp6.png" width="100%" align="center" /></a>

_Figure: merge modal_

3. Click on `Save As` and enter `wordpress-mysql-deployment` as the new file name.

<br />
<a href="wp7.png"><img src="wp7.png" width="100%" align="center" /></a>

_Figure: save design_
{{< /chapter-style >}}
