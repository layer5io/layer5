---
doctype: "Chapter"
chapterTitle: "Getting Started"
description: "Meshery, collaborative Kubernetes manager"
videos: 6
lectures: 8
order: 1
slug: getting-started
title: "Getting Started"
url: /learn/learning-paths/mastering-service-meshes-for-developers/introduction-to-service-meshes/linkerd/getting-started/
learnpath: mastering-service-meshes-for-developers
course: introduction-to-service-meshes
section: linkerd
chapter: getting-started
pageType: chapter
---

{{< chapter-style >}}
<h2 class="chapter-sub-heading">Setup Linkerd</h2>

Now that we have a Kubernetes cluster and Meshery, we are ready to download and deploy Linkerd resources.

<h2 class="chapter-sub-heading">Steps</h2>

1. [Install Linkerd](#1)
1. [Verify install](#2)
1. [Confirm add-ons](#3)

<h3 class="chapter-sub-heading">
  <a name="1">Install Linkerd</a>
</h3>

Using Meshery, select `Linkerd` from the `Management` menu.

<a href="linkerd-adapter.webp"><img src="linkerd-adapter.webp" /></a>

In the Linkerd management page:

1. Type `linkerd` into the namespace field.
1. Click the (+) icon on the `Install` card and select `Latest Linkerd` to install the latest version of Linkerd.

   <a href="install-linkerd.webp"><img src="install-linkerd.webp" align="center" /></a> 

<h3>Alternative: Manual Installation</h3>

Perform the below steps if the above steps doesn't work for you.

<h4 class="chapter-alt-heading">Download `linkerd` CLI</h4>

On a \*nix system, you can setup linkerd by doing the following:

The above command will get the latest Linkerd package and untar it in the same folder.

Change into the Linkerd package directory and add the linkerd client to your PATH environment variable.

```sh
curl -sL https://run.linkerd.io/install | sh
export PATH=$PATH:$HOME/.linkerd2/bin
```

Alternatively, on MacOS you can sue `HomeBrew` to install `linkerd`

```sh
brew install linkerd
```

To verify `linkerd` is setup lets try to print out the command help

```sh
linkerd version
```

We can use a new feature in linkerd to check if the cluster is ready for install:

```sh
linkerd check --pre
```

<h4 class="chapter-alt-heading">Install Linkerd:</h4>

Deploy Linkerd custom resources:

```sh
linkerd install | kubectl apply -f -
```

<h3 class="chapter-sub-heading">
  <a name="2">Verify install</a>
</h3>

Linkerd is deployed in the `linkerd` Kubernetes namespace. Verify that Linkerd and its components are deployed, execute the command:

```sh
linkerd check
```

<h3 class="chapter-sub-heading">
  <a>Enforce mTLS strict mode</a>
</h3>

By establishing mutually-authenticated connections between Linkerd proxies , Linkerd automatically enables mutual Transport Layer Security (mTLS) by default for most HTTP-based communication between services.

<h3 class="chapter-sub-heading">
  <a name="3">Confirming Add-ons</a>
</h3>

Linkerd, as part of this workshop, is installed with several optional addons like:

1. Prometheus <a href="https://prometheus.io/">(site)</a>
2. Grafana <a href="https://grafana.com/">(site)</a>
3. Jaeger <a href="https://www.jaegertracing.io/">(site)</a>
4. Dashboard <a href="https://linkerd.io/2.10/reference/architecture/#dashboard">(site)</a>

You will use Meshery for collecting and viewing metrics, and Jaeger for viewing distributed traces.
{{< /chapter-style >}}
