---
docType: "Chapter"
id: "configuring-meshery"
chapterTitle: "Configuring Meshery"
description: "This chapter covers the steps for configuring meshery, including the process of creating teams, workspaces, environments, and connections. It also explains how they associate with each other."
videos: 0
lectures: 4
order: 3
slug: configuring-meshery
title: "Configuring Meshery"
url: /learn/learning-paths/mastering-meshery/introduction-to-meshery/meshery/configuring-meshery/
learnpath: mastering-meshery
course: introduction-to-meshery
section: meshery
chapter: configuring-meshery
pageType: chapter
---

{{< chapter-style >}}
<h2 class="chapter-sub-heading">Introduction</h2>

Configuring Meshery is foundational to effectively managing and deploying your infrastructure. By understanding what `Teams`, `Workspaces`,`Connections` and `Environments` are and how to set them up, you can effectively manage and monitor your cloud-native infrastructure, as well as collaborate with your team by sharing and organizing your resources.

**Prerequisite**

1. Access to Meshery ([Self-Hosted](https://docs.meshery.io/installation) or [Meshery Playground](https://docs.meshery.io/installation/playground)).

To start configuring Meshery:

1. Navigate to the left sidebar of Meshery.
1. Click on the **Lifecycle** dropdown and you will see all the menu items we need in this chapter.

    <a href="lifecycle.png">
      <img src="lifecycle.png" width="100%" align="center" />
    </a>

<h2 class="chapter-sub-heading">Creating Teams</h2>

Creating a [Team](https://docs.layer5.io/cloud/identity/teams/) is the first step in configuring Meshery. In Meshery, a team is a user group that manages and shares access to resources such as Workspaces, Designs, and Environments. Teams enable efficient collaboration and permission management, facilitating organized operations within an organization. Teams offer control access to workspaces and to workspace resources such as Environments and Connections.

Follow the steps below to create a team:

1. Teams are visible when you visit the [**Identity**](https://meshery.layer5.io/identity/teams) page in Layer5 Cloud.
1. Select **Add Team**, enter a name for your team, add Team Members, and **Create Team**.

    <a href="create-team.png">
      <img src="create-team.png" width="100%" align="center" />
    </a>

<h2 class="chapter-sub-heading">Creating Workspaces</h2>

Creating a [Workspace](https://docs.layer5.io/cloud/spaces/workspaces/) is an important step in configuring Meshery. A workspace in Meshery is a logical grouping of resources that helps organize and manage your infrastructure more effectively. It is used to separate different projects or environments within your team, enabling better collaboration and resource management. Every user is assigned a default workspace, which can be customized as needed.

To create a workspace:

1. Navigate to **Workspaces** under the **Lifecycle** dropdown.

1. Click **Create**.

1. Enter a name for your workspace and **Save**.

     <a href="create-workspace.png">
      <img src="create-workspace.png" width="100%" align="center" />
     </a>

1. Once saved, the new Workspace will be created and displayed on the screen.

    <a href="confirm-workspace.png">
      <img src="confirm-workspace.png" width="100%" align="center" />
    </a>

In the subsequent sections, we will discuss `Environments` and `Designs` shown in the image above.

<h2 class="chapter-sub-heading">Creating Environments and Associating Connections</h2>

[Environments](https://docs.layer5.io/cloud/spaces/environments/) and [Connections](https://docs.meshery.io/concepts/logical/connections) are essential for efficient resource management in Workspaces. Environments logically group related Connections and Credentials, simplifying management and sharing. Connections within Environments become immediately available for use in any assigned Workspaces.

<h3 class="chapter-sub-heading">Creating an Environment</h3>

To create an environment:  

1. Navigate to **Environments** under the **Lifecycle** dropdown.

1. Click **Create**.

1. Enter the name of the environment and **Save**.

    <a href="create-environment.png">
      <img src="create-environment.png" width="100%" align="center" />
    </a>

1. Once saved, the new Environment will be created and displayed on the screen.

    <a href="confirm-environment.png">
      <img src="confirm-environment.png" width="100%" align="center" />
    </a>

Next We’ll learn how to assign Connections to Environments.

<h3 class="chapter-sub-heading">Associating Connections with an Environment</h3>

Examples of connections managed by Meshery include GitHub integrations, Prometheus connections, Kubernetes clusters, and more. It's essential to assign these connections to an environment and link that environment to your selected workspace.

To add a connection to an environment: 

1. Click on the **arrows** icon, and a modal displaying your available connections will appear.

    <a href="env-arrow.png">
      <img src="env-arrow.png" width="100%" align="center" />
    </a>

1. **Available Connections** shows a list of Kubernetes clusters that are currently managed by Meshery.

1. Select the connection(s) you want to assign.

1. Use the appropriate arrow icons to manage your selections:
      * The first arrow assigns all connections.
      * The second arrow assigns only the selected connections.
      * The third arrow removes the selected connection.
      * The fourth arrow removes all connections.

1. Click **Save** to confirm your changes.

    <a href="env-connect.png">
      <img src="env-connect.png" width="100%" align="center" />
    </a>

1. The Connections have now been assigned to the Environment.

    <a href="meshery-env.png">
      <img src="meshery-env.png" width="100%" align="center" />
    </a>

<h3 class="chapter-sub-heading">Navigating the Connections Page</h3>

The `Connections` page serves as a central hub for managing the clusters you are connected to. This page provides valuable information and functionality to help you understand and interact with all your connections.

To access the Connections page, click on **Connections** under the **Lifecycle** dropdown.

<h4 class="chapter-sub-heading">Adding Cluster Connection</h4>

On the Connections page, you can easily add a Kubernetes cluster connection. To do this:

1. Click the **Add Cluster** button to get started.

    <a href="add-cluster.png">
      <img src="add-cluster.png" width="100%" align="center" />
    </a>

1. When the modal appears,navigate to the location of your kubeconfig file and upload it to add your cluster as a connection.

    <a href="upload-kubeconfig.png">
      <img src="upload-kubeconfig.png" width="100%" align="center" />
    </a>

1. After uploading the kubeconfig file, the modal should indicate that your cluster has been successfully added as a connection.

    If you uploaded an invalid kubeconfig file, you might see an error message statement like the one below. Please ensure you are uploading the correct file with the proper configuration and try again.

    <a href="invalid-kubeconfig.png">
      <img src="invalid-kubeconfig.png" width="100%" align="center" />
    </a>

<h4 class="chapter-sub-heading">Viewing Cluster Connection Details</h4>

Each connection has key details associated with it such as:

1. **Environment**: This displays the environments associated with the connection. Click on the drop-down to add your connection to your Environment and see which Environments the connection is linked to.
2. **Status**: Indicates the currently assigned state and information about what state the connection may or may not transition to. You can learn about [Connection Status](https://docs.meshery.io/concepts/logical/connections#states-and-the-lifecycle-of-connections)
3. If [MeshSync](https://docs.meshery.io/concepts/architecture/meshsync) is actively running in your cluster, clicking the "Flush MeshSync" button will update MeshSync with the latest data, ensuring it matches the current state of your cluster.
This ensures that MeshSync’s data is refreshed and accurately reflects the current state of your cluster’s infrastructure and resources.

    <a href="connection-list.png">
      <img src="connection-list.png" width="100%" align="center" />
    </a>

<h2 class="chapter-sub-heading">Integrating Workspaces with Environments and Designs</h2>

You can assign your created Environments to Workspaces, enabling effective collaboration and resource utilization across your team. This feature allows you to organize your Environments based on specific projects, teams, or use cases, making it easier to manage and share resources within your organization.

Integrating designs with Workspaces enables effective collaboration and sharing of infrastructure configurations across your team. When you assign an Environment containing your designs to a Workspace, team members with access to that Workspace can view, manage, and build upon the shared designs and share feedback.

<h3 class="chapter-sub-heading">Assigning Environments and Designs to Workspaces</h3>

1. Navigate to **Workspaces** under **Lifecycle**.

1. In the image below, there are two **arrows** for associating `Environments` and `Designs` to Workspaces, respectively.

    <a href="environments-designs.png">
      <img src="environments-designs.png" width="100%" align="center" />
    </a>

1. Click the appropriate arrow to assign the selected Environments(or Designs) and **Save**.

    <a href="associate-with-workspace.png">
      <img src="associate-with-workspace.png" width="100%" align="center" />
    </a>

<h4 class="chapter-sub-heading">Confirm Workspace Association</h4>

Now, the environment and design are associated with the workspace. You get standardized resource deployment and cross-team collaboration. This enables efficient resource management and tracking, and makes team members more productive.

    <a href="confirm-associated-workspace.png">
      <img src="confirm-associated-workspace.png" width="100%" align="center" />
    </a>

<h2 class="true">Conclusion</h2>

In this chapter, you learned how to effectively configure Meshery, laying the groundwork for managing your infrastructure and optimizing workload within Kubernetes environments. Starting with the creation of workspaces, you established collaborative environments where teams can organize and deploy resources efficiently.

You explored the setup of environments, which serve as logical groupings for managing Kubernetes connections and other resources. By adding cluster connections and associating them with environments, you ensured seamless integration and management of your infrastructure components.

Throughout the configuration process, you encountered various steps to integrate workspaces with environments and designs. This integration not only streamlined resource management but also facilitated standardized deployments across Kubernetes clusters associated with your workspace.
{{< /chapter-style >}}
