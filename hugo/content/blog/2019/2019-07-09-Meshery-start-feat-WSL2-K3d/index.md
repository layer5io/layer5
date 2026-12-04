---
title: "Getting started with Meshery, WSL2 and k3d"
subtitle: ""
date: 2019-07-09 12:00:00 +0000
author: Nuno do Carmo
thumbnail: cnab-logo.webp
darkthumbnail: cnab-logo.webp
category: Meshery
tags:
 - Community
 - Meshery
 - mesheryctl
content_type: Blog
technology: Docker
product: Meshery
resource: true
aliases:
  - /blog/2019-07-09-getting-started-with-Meshery-WSL2-k3d/
slug: 2019-07-09-Meshery-start-feat-WSL2-K3d
url: /blog/meshery/getting-started-with-meshery-wsl2-and-k3d/
categories: ["Meshery"]
---

During KubeCon EU 2019, I had the chance to discover two new softwares that simply amazed me:
1. [Meshery](https://layer5.io/cloud-native-management/meshery), which is the multi-cluster Kubernetes management plane.
2. [k3d](https://github.com/rancher/k3d), which is used to create a dockerized [k3s](https://k3s.io) server.

And, what really appealed to me about both of them is that everything from the installation to the usage was just *simple!*
And cream on the top, both softwares are used with or inside containers, making each ideal for a create/try/delete workflow.

<h4>Environment Setup</h4>

Before we start having *real* fun with Meshery, I will quickly list the different components I used for this blog post and ensure I define what could be optional for your own setup:
1. [Meshery](https://layer5.io/cloud-native-management/meshery)
2. [Docker](https://docs.docker.com/install/)
  - Docker is of course mandatory and as Meshery is based on a Compose file, which means that [docker-compose](https://docs.docker.com/compose/install/) is also mandatory.
3. [k3d](https://github.com/rancher/k3d)
  - k3d or any k3s/K8s cluster that you might have already configured.
4. [WSL2](https://devblogs.microsoft.com/commandline/wsl-2-is-now-available-in-windows-insiders/)
  - For the (few) ones who know me, my "OS base" is WSL2, which means that without much/any change, it should run fine for any Linux/MacOS setup.
5. [Grafana](https://grafana.com/) *(optional)*
  - Grafana is not mandatory however is strongly recommend. We will setup a dockerized instance, but feel free to plug Meshery with your existing instance.

<h4> Nothing is taken for granted </h4>

For the sake of making the blog post around Meshery, I won't explain how to install each component and will focus only on getting k3d and Meshery working.

That said, I do not take anything for granted and as Scott Hanselman once taught me: there is no "just have to ..." or "by simply doing ...".

If you face any issue with your setup (hopefully WSL2), just let me know on [Twitter](https://twitter.com/nunixtech) or on the [Layer5 Slack channel](http://slack.layer5.io).

<h4>Meshery Installation</h4>

For the following steps, I will use the Ubuntu 18.04 WSL2 distro:

- Start docker and confirm it's running:

```bash
sudo service docker start
docker version
```

- Using Docker, install Meshery on your local machine by running the following:

```bash
curl -L https://meshery.io/install | PLATFORM=kubernetes bash -
```
<a href="./wsl-docker-start.webp">
<img src="./wsl-docker-start.webp" class="thumbnail" alt="wsl-docker-start" />
</a>

- Create a new k3d cluster with the <code> WSL2 IP </code>

```bash
export mainIP=`hostname -I | awk '{ print $1 }'`
k3d list
k3d create --workers 3 --api-port ${mainIP}:6443
export KUBECONFIG="$(k3d get-kubeconfig --name='k3s-default')"
kubectl cluster-info
```

<a href="./wsl-k3d-start.webp">
<img src="./wsl-k3d-start.webp" class="thumbnail" alt="wslk3dstart" />
</a>
<br/>
- Start Meshery on the newly created cluster

```bash
mesheryctl system start
```

<a href="./wsl-meshery-start.webp">
<img src="./wsl-meshery-start.webp" class="thumbnail" alt="wslmesherystart" />
</a>
- Once Meshery is fully started, login in your preferred browser using the <code>WSL2 IP</code> instead of <code>localhost</code>

```bash
export BROWSER=/mnt/c/Firefox/firefox.exe
$BROWSER $mainIP:9081 &
```

<a href="./wsl-meshery-login.webp">
<img src="./wsl-meshery-login.webp" alt="wslmesherylogin" />
</a>
<a href="./wsl-meshery-login-success.webp">
<img src="./wsl-meshery-login-success.webp" alt="wslmesheryloginsuccess" />
</a>

#### [Optional] More analytics with Grafana
As stated above, Meshery can leverage the analytics provided by Grafana. For this blog post, as everything is built from scratch. Here is the setup for a new Grafana dockerized instance.

Start a new Grafana on docker instance

```bash
docker run \
-d \
-p 3000:3000 \
--name=grafana \
-e "GF_SERVER_ROOT_URL=http://$mainIP" \
-e "GF_SECURITY_ADMIN_PASSWORD=MesheryInstance" \
grafana/grafana
```

<a href="./wsl-grafana-start.webp">
<img src="./wsl-grafana-start.webp" class="thumbnail" alt="wslgrafanastart" />
</a>

- Access the new instance with the admin password that you set in the docker environment variable
```bash
$BROWSER $mainIP:3000 &
```

<a href="./wsl-grafana-login.webp">
<img src="./wsl-grafana-login.webp" class="thumbnail" alt="wslgrafanalogin" />
</a>
<br />
<a href="./wsl-grafana-login-success.webp">
<img src="./wsl-grafana-login-success.webp" class="thumbnail" alt="wslgrafanaloginsuccess" />
</a>

### An inside look
While everything should run fine, it's always good to have a look at what has been deployed.

In this case, we are almost exclusively working with Docker and the "inside look" should look something like this:

<a href="./wsl-meshery-complete.webp">
<img src="./wsl-meshery-complete.webp" class="thumbnail" alt="wslmesherycomplete" />
</a>

#### Conclusion
As [Lee Calcote](https://twitter.com/lcalcote) put it, this is a lot of buzz words: Meshery > k3s (deployed via k3d) > Docker > WSL2 > Windows 10. And he's totally right, still the "beauty" here, is that it "simply works".

Since the begin of the Docker era, new tooling has appeard for simplifying complex workflows.
Even Kubernetes (K8s) as a much lighter version with k3s by Rancher.

And of course, Meshery which integrates and simplifies the installation and benchmarking of different Kubernetes configurations. Hope you had fun assembling all these pieces and stay tunned for the "Bonuses", more fun to come!

<span> > > > <i>Nunix out</i></span>
