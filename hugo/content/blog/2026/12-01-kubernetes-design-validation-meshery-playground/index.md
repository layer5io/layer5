---
title: "Design and Validate Kubernetes Apps in Meshery Playground"
subtitle: "Catch schema, selector, and admission errors visually before touching production clusters"
date: 2026-12-01 11:30:00 +0530
author: Layer5 Team
thumbnail: hero-image.png
darkthumbnail: hero-image.png
description: "Build multi-tier Kubernetes designs visually in Meshery Playground, catch schema, selector, and dry-run errors early, and export clean YAML manifests."
content_type: Blog
category: Meshery
tags:
  - Meshery
  - Kubernetes
  - Kanvas
  - Platform Engineering
  - Engineering
featured: false
resource: true
product: Meshery
slug: 12-01-kubernetes-design-validation-meshery-playground
url: /blog/meshery/design-and-validate-kubernetes-apps-in-meshery-playground/
categories: ["Meshery"]
---

<div class="intro">
  <p>
  Hand-authoring multi-resource Kubernetes YAML files often pushes subtle wiring bugs all the way to deployment time. A string where an integer belongs, a Service selector that misses a pod template label by two characters, or a cluster-scoped resource rejected by RBAC can stall a rollout in staging. With the [Meshery Playground](/cloud-native-management/playground) and [Kanvas Designer](/cloud-native-management/kanvas/design), you can assemble multi-tier architectures visually, inspect how different validation layers verify your design, and export clean manifests before running <code>kubectl apply</code> on your own clusters.
  </p>
</div>

## Why One Validation Check Is Not Enough

Not every Kubernetes configuration bug fails at the same layer. A YAML parser only checks syntax, JSON Schema checks individual fields, and Kubernetes server-side dry-run validates API compliance per resource rather than whether a Service actually matches any pods.

| Check Layer | Where It Runs in Meshery | What It Catches | What It Does Not Catch |
| --- | --- | --- | --- |
| **Schema Validation** (`Actions > Validate`) | Client RJSF forms and server `Validator` stage | Invalid field types, missing required properties, malformed component config | Cross-resource selector drift or cluster admission rules |
| **Relationship & Policy Evaluation** | Meshery policy engine (`js/wasm` and Meshery Server) | Missing edges or unlinked components when selectors, labels, or namespaces drift | Live pod startup failures or cluster API quota limits |
| **Server-Side Dry Run** (`Actions > Dry Run`) | Connected Kubernetes API server via `?dryRun=All` | RBAC prohibitions, missing CRDs, invalid `apiVersion` fields, webhook rejections | Empty Service `Endpoints` from a mismatched selector or missing `ConfigMap` keys |
| **Live Deployment** (`Actions > Deploy`) | Target Kubernetes cluster in a Playground or local Environment | Runtime probe failures, `CreateContainerConfigError`, real Ingress traffic routing | Runs real workloads and requires a target cluster |

{{< callout type="note" title="How Dry Run Works Without Your Own Cluster" >}}
<p>
  Server-side dry-run still requires a Kubernetes API server. <a href="https://playground.meshery.io/" target="_blank" rel="noopener noreferrer">Meshery Playground</a> provides pre-connected, ephemeral Kubernetes sandbox clusters (reset daily) so you can run <strong>Validate</strong> and <strong>Dry Run</strong> directly in your browser without provisioning local infrastructure. Your saved designs persist in your account across cluster resets.
  </p>
{{< /callout >}}

## Target Architecture: A Two-Tier Storefront App

To keep the walkthrough realistic, we will model a two-tier web application inside the `playground-sandbox` namespace using all four core Kubernetes primitives:

- **ConfigMap (`storefront-config`):** Supplies shared `APP_ENV`, `API_BASE_URL`, and `LOG_LEVEL` settings via `envFrom`.
- **Deployments (`web-frontend` and `catalog-api`):** Run two replicas each, exposing ports `80` and `8080` and labeling pods with `app: web-frontend` and `app: catalog-api`.
- **Services (`web-frontend-svc` and `catalog-api-svc`):** Route `ClusterIP` traffic to matching pod labels.
- **Ingress (`storefront-ingress`):** Routes `/` to `web-frontend-svc:80` and `/api` to `catalog-api-svc:8080`.

Download both sample manifests to follow along in Meshery Playground:

- <a href="/blog/2026/kubernetes-design-validation-meshery-playground/multi-tier-app-starter.yaml" download="multi-tier-app-starter.yaml">Starter manifest with intentional schema and selector errors (`multi-tier-app-starter.yaml`)</a>
- <a href="/blog/2026/kubernetes-design-validation-meshery-playground/multi-tier-app-validated.yaml" download="multi-tier-app-validated.yaml">Fixed and validated manifest (`multi-tier-app-validated.yaml`)</a>

{{< callout type="warning" title="Playground Sandbox Namespace Scoping" >}}
<p>
  In Meshery Playground, the connected cluster runs under the sandbox service account (`system:serviceaccount:playground-sandbox:playground-user`), which is namespace-scoped. Keep your demo resources in `playground-sandbox` and avoid adding a cluster-scoped `Namespace` resource to the design - dry-running `kind: Namespace` on Playground returns a `403 Forbidden` RBAC error at cluster scope.
  </p>
{{< /callout >}}

## Step 1: Assemble or Import the Design on the Canvas

Sign in to <a href="https://playground.meshery.io/" target="_blank" rel="noopener noreferrer">playground.meshery.io</a> and open [Kanvas](/cloud-native-management/kanvas/design) in **Design** mode. You can build the topology from the bottom Kubernetes dock (`File > New > Blank`) or upload `multi-tier-app-starter.yaml` using `File > Import...` (`Configuration > Designs > Import Design`):

1. Add `storefront-config` (`ConfigMap`), `catalog-api` (`Deployment`), `catalog-api-svc` (`Service`), `web-frontend` (`Deployment`), `web-frontend-svc` (`Service`), and `storefront-ingress` (`Ingress`) inside `playground-sandbox`.
2. Open any component's configuration form in the side panel to edit fields visually rather than counting YAML spaces.
3. Inspect the semantic edges Kanvas renders automatically upon import: a dotted `reference` edge from `storefront-config` to `catalog-api` and a `network` edge (`catalog-api-svc/8080`) from `storefront-ingress` to `catalog-api-svc`. Notice that `catalog-api-svc` does not connect to `catalog-api` yet because `multi-tier-app-starter.yaml` contains an intentional selector mismatch - the `8080/TCP` `network` edge appears once its selector is corrected to `catalog-api` in Step 3 (shown in the connected topology below).

<img src="./playground-canvas-storefront.png" class="image-center-shadow" alt="Meshery Playground Kanvas canvas showing the post-correction topology with ConfigMap reference edge and connected Service and Ingress network edges inside playground-sandbox" />

Explore how Kubernetes workloads, services, and relationships compose interactively in an embedded Meshery design below:

{{< meshery-embed embed_id="embedded-design-7b01cebf-b0f9-4c11-87e7-612d8fad10c8" embed_script_src="/embed-test/embedded-design-deployment-service.js" >}}

## Step 2: Catch Schema Errors With Validate

In `multi-tier-app-starter.yaml`, `catalog-api` intentionally sets `spec.replicas` to the string `"two"` instead of an integer:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: catalog-api
  namespace: playground-sandbox
spec:
  replicas: "two" # Invalid type: Kubernetes schema expects an integer
```

From the top-right toolbar, open **Actions &gt; Validate** (or click **Validate Design** on the card in **Configuration &gt; Designs**). Meshery evaluates each component against its registered Kubernetes JSON Schema (client-side via RJSF and server-side via the `Validator` stage) and flags the type mismatch on `catalog-api` before any cluster API call is made.

Change `spec.replicas` back to `2` in the configuration panel and re-run **Actions &gt; Validate**. When every field matches its component schema, the `Validate design` modal confirms `0 errors` and `No validation errors.`

<img src="./playground-validate-modal.png" class="image-center-shadow" alt="Validate design modal in Meshery Playground reporting 6 components, 0 annotations, and 0 validation errors" />

## Step 3: Catch Missing Selectors With Relationship Evaluation

Next, notice why `Dry Run` alone is never enough for Kubernetes wiring. In `multi-tier-app-starter.yaml`, `catalog-api-svc` selects `app: catalog-api-v1` while the `catalog-api` pods carry `app: catalog-api`:

```yaml
spec:
  selector:
    app: catalog-api-v1 # Does not match pod template label app: catalog-api
```

Both resources are syntactically valid Kubernetes objects, so `kubectl apply --dry-run=server` accepts both without error - yet live traffic to `/api` drops silently because the Service creates zero Endpoints.

On the Meshery Playground canvas, Meshery's relationship engine evaluates **matchLabels** (`sibling`) and **edge/network** policies continuously as you edit:

- When `Service.spec.selector` matches `Deployment.spec.template.metadata.labels`, Kanvas renders a dotted **network** edge (`8080/TCP`) and groups matching components visually.
- When `selector` drifts to `catalog-api-v1`, that visual edge disappears on the canvas so you spot the broken routing link before deploying.

<figure class="imgWithCaption fig-center">
  <img src="./label-selector-sibling.png" class="image-center-shadow" alt="Kanvas canvas grouping a Kubernetes Service and Deployment by shared selector labels" />
  <figcaption>
  Shared labels group matching Service and Deployment components visually via sibling matchLabels evaluation.
  </figcaption>
</figure>

Fix `catalog-api-svc` by updating `spec.selector.app` to `catalog-api` so the `network` edge (`8080/TCP`) appears between `catalog-api-svc` and `catalog-api`, matching the connected topology shown in Step 1.

{{< blockquote quote="Schema checks catch malformed fields, relationship evaluation catches broken wiring on the canvas, and server-side dry-run verifies what the target Kubernetes API server will actually accept." >}}

## Step 4: Run a Server-Side Dry Run

With schema errors and broken selectors resolved, run a server-side dry-run against Playground's connected Kubernetes environment (`playground-context`):

1. Make sure you are working inside your active Playground workspace (`My Workspace`) with a connected Kubernetes cluster badge in the top bar.
2. Open **Actions &gt; Dry Run**. Meshery sends each resource to the target API server with `?dryRun=All` without persisting objects to etcd.
3. Review the **Dryrun design** modal (**Cross-Cluster Compatibility Analysis**), toggling between **Compatibility Matrix** and **List View** to inspect per-cluster and per-resource status (`Succeeded`, `Warnings`, `Failed`, `Incomplete`).

<img src="./playground-dryrun-compatibility.png" class="image-center-shadow" alt="Dryrun design modal showing Cross-Cluster Compatibility Analysis with Compatibility Matrix and List View in Meshery Playground" />

If any cluster check fails - such as a `403 Forbidden` error from attempting to dry-run a cluster-scoped `Namespace` inside the `playground-sandbox` environment, or an admission error on an Ingress class - switch to **List View** to inspect the exact API server rejection message and jump back to the offending component.

## Step 5: Export Clean Kubernetes YAML Manifests

Once validation and dry-run checks are verified, open the top-left **File menu &gt; Export...** (or click **Download** from **Configuration &gt; Designs**). The **Export Design as...** modal exposes five formats:

- **Meshery Design (yaml):** Exports the lossless design (`designs.meshery.io` schema) including visual canvas positions, annotations, and relationships so teammates can re-import it or publish it to the [Kanvas Catalog](/cloud-native-management/catalog).
- **Meshery Design (OCI image):** Packages the design as an OCI artifact for container registries.
- **Kubernetes Manifest (yaml):** Strips Meshery canvas metadata and outputs plain multi-document Kubernetes YAML (`multi-tier-app-validated.yaml`) ready for `kubectl apply -f` or a GitOps repository.
- **Helm Chart (tar.gz):** Packages the design as a deployable Helm chart archive.
- **Embed Design:** Generates a self-contained embed bundle for blogs, docs, or internal developer portals.

<img src="./playground-export-modal.png" class="image-center-shadow" alt="Export Design as modal in Meshery Playground listing Meshery Design yaml, OCI image, Kubernetes Manifest yaml, Helm Chart, and Embed Design" />

You can also import or export designs from the command line with `mesheryctl`:

```bash
mesheryctl design import -f multi-tier-app-validated.yaml -n storefront-app
mesheryctl design export storefront-app --type current -o ./exports
```

For full Kubernetes manifest export or cluster-targeted dry-run and deploy wizards, use the Meshery UI.

{{< callout type="tip" title="Validate Exported YAML Before Committing to Git" >}}
<p>
  Compare your exported <code>multi-tier-app-validated.yaml</code> with client-side validation locally using <code>kubectl apply --dry-run=client -f multi-tier-app-validated.yaml</code>, then keep the lossless Meshery Design YAML in your catalog if your team collaborates visually in Kanvas.
  </p>
{{< /callout >}}

{{< cta-fullwidth image="./meshery-logo-shadow.webp" heading="Try Visual Validation in Meshery Playground" alt="Meshery - The cloud native manager" content="Import the starter storefront manifest, fix the schema and selector errors visually, and run a server-side dry-run in your browser." button_text="Explore Playground" url="/cloud-native-management/playground" external_link="false" >}}

<div class="outro">
  <p>
  Questions about Meshery designs, relationships, or Playground environments? Join the [Layer5 community](/community) in <a href="https://slack.layer5.io" target="_blank" rel="noopener noreferrer">Slack</a> (the `#meshery` or `#blog-kitchen` channels) and share your designs in the [Kanvas Catalog](/cloud-native-management/catalog).
  </p>
</div>
