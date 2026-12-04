---
title: "Getting started with mesheryctl"
subtitle: "No easier way to get started with a Cloud Native"
date: 2020-05-21 08:00:05 -0530
author: Layer5 Team
thumbnail: mesheryctl.webp
darkthumbnail: mesheryctl.webp
category: Meshery
tags:
 - Meshery
 - mesheryctl
content_type: Blog
product: Meshery
resource: true
aliases:
  - /blog/getting-started-with-mesheryctl/
slug: 2020-05-21-getting-started-with-mesheryctl
url: /blog/meshery/getting-started-with-mesheryctl/
categories: ["Meshery"]
---

### Introduction to Meshery

For all those who are unaware of <a href="/meshery">Meshery</a>, Meshery is a cloud native management plane which provides users with operational best practices, lifecycle and configuration management, but also interoperates between various infrastructure, while enabling you with the tools and knowledge to glean the most of out your infrastructure performance, while keeping your overhead to a minimum.

Meshery's vision is to make the operating of any cloud infrastructure simplified. Meshery is created by the [Layer5](/community).

Layer5 is a community-first, Cloud Native company which has technology [partnerships](/partners) with various tech giants like Microsoft, CNCF, RedHat and many more to enlist. The community consists of open source leaders like maintainers of trending open-source projects, Google SoCers, Docker Captains, Cloud Native Ambassadors and many more (<a href="http://slack.layer5.io">join in!</a>).

### What is mesheryctl?

Meshery provides you with a clean, robust, streamlined command-line interface to manage and benchmark your infrastructure, `mesheryctl`. With `mesheryctl`, not only you can manage your adapters & containers but you can also benchmark your mesh using the command line. `mesheryctl` provides support to a number of platforms so that we never miss out users. `mesheryctl` can be installed with a single bash command by simply executing:

```bash
$ curl -L https://meshery.io/install | PLATFORM=kubernetes bash -
````

in your terminal. You will see Meshery getting installed & fired up on port: 9081.
You will see the output as

```
Extracting mesheryctl-v0.3.14...
Archive:  /Users/user/meshery.zip
  inflating: LICENSE
  inflating: README.md
  inflating: mesheryctl

Installing mesheryctl in /usr/local/bin.
mesheryctl installed.
permissions moved to user
Removing installation files and opening Meshery...Updating Meshery now...
Pulling meshery          ... download complete
Pulling meshery-istio    ... done
Pulling meshery-linkerd  ... done
Pulling meshery-consul   ... done
Pulling meshery-octarine ... done
Pulling meshery-nsm      ... done
Pulling meshery-cpx      ... done
Pulling watchtower       ... done
```

and you will be able to see the Meshery UI on `https://localhost:9081`.

If you are wondering if bash is only way to get `mesheryctl`, then here is the list of platforms which you can get `mesheryctl` describing all the different ways to get it.

<table class="table-1" align="center">
<thead>
<tr>
<th align="left">Platform</th>
<th >Supported?</th>
</tr>
</thead>
<tbody>
<tr>
<td ><a href="https://docs.meshery.io/installation/platforms/docker">Docker</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td> - <a href="https://docs.meshery.io/installation/platforms/docker">Docker - Docker App</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td><a href="https://docs.meshery.io/installation/platforms/kubernetes">Kubernetes</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td> - <a href="https://docs.meshery.io/installation/platforms/aks">Kubernetes - AKS</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td> - <a href="https://docs.meshery.io/installation/quick-start">Kubernetes - Docker Desktop</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td> - <a href="https://docs.meshery.io/installation/platforms/eks">Kubernetes - EKS</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td> - <a href="https://docs.meshery.io/installation/platforms/gke">Kubernetes - GKE</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td> - <a href="https://docs.meshery.io/installation/platforms/kubernetes#helm">Kubernetes - Helm</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td> - <a href="https://docs.meshery.io/installation/platforms/minikube">Kubernetes - Minikube</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td> - Kubernetes - OpenShift</td>
<td class="text-centre">In Progress</td>
</tr>
<tr>
<td><a href="https://docs.meshery.io/installation/quick-start">Linux</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td><a href="https://docs.meshery.io/installation/quick-start">Mac</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td> - <a href="https://docs.meshery.io/installation/mesheryctl#homebrew">Mac - Homebrew</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td><a href="https://docs.meshery.io/installation/platforms/windows">Windows</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td> - <a href="https://docs.meshery.io/installation/mesheryctl#scoop">Scoop</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td> - <a href="https://docs.meshery.io/installation/platforms/windows#wsl">WSL2</a></td>
<td class="text-centre">✔️</td>
</tr>
<tr>
<td>Raspberry Pi</td>
<td class="text-centre">In Progress</td>
</tr>
</tbody>
</table>

<br/>
We believe we have not missed any of the popular platforms for what it’s worth, we will be rolling out support for RaspberryPi and OpenShift soon 🎉🎉🎉.

If you are thinking about the requirements you would have to run `mesheryctl`, so to your surprise, to successfully run `mesheryctl` you will only need :

<table style="text-align: center" class="table-box"><tbody><tr><td class="text-centre">a running Docker daemon</td></tr></tbody></table>

### Into the MesheryCTL

Once you have successfully installed, you will be having the power of a new CLI Command MesheryCTL. As you type `mesheryctl` into your terminal, you will be shown with the various sub-commands and flags `mesheryctl` can support.

```
Meshery is the cloud native management plane, providing lifecycle, performance, and configuration management of cloud infrastructure and their workloads.

Usage:
  mesheryctl [command]

Available Commands:
  help        Help about any command
  perf        Performance Management
  system      Meshery Lifecyle Management
  version     Print mesheryctl version

Flags:
      --config string    config file (default location is: $HOME/.meshery//meshery.yaml)
  -h, --help            help for mesheryctl
  -v, --version         Version of mesheryctl

Use "mesheryctl [command] --help" for more information about a command.
```

Once you do `mesheryctl system start`, Meshery will pull its adapters and latest docker images. Meshery will also detect your Kubernetes configuration and will let you know if Kubernetes is running. Meshery will run it’s web-based user interface on localhost port `9081` and will let you select your choice of <a href="https://docs.meshery.io/extensibility#providers">Provider</a> before you can start managing your infrastructure with this powerful utility.

<table style="text-align: center" class="table-box"><tbody><tr><td class="text-centre">One of the most interesting sub-commands of <code>mesheryctl</code> is <strong><code>perf</code></strong>.</td></tr></tbody></table>

The `perf` subcommand enables you to being managing the performance of your cloud native deployment and your workloads running atop of them. It lets you benchmark your infrastructure without using the Meshery UI from the command line interface itself. Once you type `mesheryctl perf`, it will present you with all the powerful flags you can control with CLI, including providing it with a `--file` flag that points to any of a number of performance test profiles that you may have saved.

```
Performance Management and Benchmarking using Meshery CLI.

Usage:
  mesheryctl perf --[flags]

Available Flags for Performance Command:
  name[string]                  (optional) A short descriptor to serve as reference for this test. If not provided, a random name will be generate.
  url[string]                   (required) URL endpoint to send requests.
  duration[string]              (required) Length of time to perform test (e.g 30s, 15m, 1hr). See standard notation https://golang.org/pkg/time/#ParseDuration
  load-generator[string]        (optional) Name of load generator to be used to perform test (default: "fortio")
  provider[string]              (required) Choice of Provider (default: "Meshery")
  concurrent-requests[string]   (optional) Number of parallel requests to be sent (default: "1")
  qps[string]                   (required) Queries per second (default: "0")
  file[string]                  (optional) file containing SMPS-compatible test configuration. 
  help                          Help for perf subcommand

url, duration, concurrent-requests, and qps can be considered optional flags if specified through an SMPS compatible yaml file using --file
```

An example usage of `mesheryctl perf --[flags]` can be

```bash
 mesheryctl perf --name "a quick stress test" --url http://192.168.1.15/productpage --qps 300 --concurrent-requests 2 --duration 30s --token "provider=Meshery"
```

You can also provide a SMPS Configuration file with `perf` subcommand, with this file provided you will not have to specify url, duration, concurrent-requests & qps. However, if specified the value provided through file will be over-rided by value through CLI. For more info about file configuration, see [here](https://github.com/service-mesh-performance/service-mesh-performance/blob/master/docs/assets/spec/readme/service%20mesh%20performance%20specification%20result.yaml).

```bash
 mesheryctl perf --name "a quick stress test" --file {path}/smps.yaml --token "provider=Meshery"
```

### What's next?

Meshery is an ever-growing community with attracting contributors from across the globe. We always have a role for everyone whether to be a code-writer, a community manager or a marketer. Layer5 community is always open to welcome you warmly.

If this makes you excited, [join the Layer5 community](http://slack.layer5.io) with just a click & someone will be there to make sure you do not get missed.
