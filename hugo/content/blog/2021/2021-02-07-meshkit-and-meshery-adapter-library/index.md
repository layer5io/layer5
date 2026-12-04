---
title: "Introducing Meshkit and the Meshery Adapter Library"
subtitle: "Making the DX of cloud native infrastructure management easy."
date: 2021-02-07 12:12:12 +0002
author: Michael Gfeller
thumbnail: meshery-adapter-library-overview.webp
darkthumbnail: meshery-adapter-library-overview.webp
category: Meshery
tags:
  - Announcements
  - Meshery
content_type: Blog
technology: API
product: Meshery
resource: true
slug: 2021-02-07-meshkit-and-meshery-adapter-library
url: /blog/meshery/introducing-meshkit-and-the-meshery-adapter-library/
categories: ["Meshery"]
---

{{< meshkit-meshery-adapter-lib >}}
<div class="intro">The Meshery v0.5.0 release includes two new libraries: <span>MeshKit</span> and <span>Meshery Adapter Library</span>.</div>

These two libraries improve contributor experience and development speed by reducing the burden of sustaining the plethora of Meshery adapters, allowing contributors to focus on exposing any given infrastructure component's differentiated value,
instead of having to redundantly implement plumbing for managing cloud native infrastructure.

## MeshKit

MeshKit was formerly named `gokit` and was renamed recently to align with the other Meshery components' names (and avoid confusion with the `go-kit` project). MeshKit can be considered a derivative of `go-kit` with specific focus on cloud native management.

In the Meshery v0.5.0 release, MeshKit has been enhanced and expanded substantially. Considering that the MeshKit library provides broadly useful functionality, it is used in a growing number of Meshery components. It is intended to be one of the top level libraries in the Meshery ecosystem. <div class="fact">Meshkit provides functionality useful across all Meshery components.</div>

MeshKit is a toolkit for Layer5’s microservices, and is positioned to become Layer5’s middleware component for Layer5’s microservices, leveraging other libraries like `go-kit/kit`. In complement to functionality provided by any given cloud native infrastructure component, its purpose is to provide implementations for common cross-cutting concerns like error handling, logging, and tracing. Uniform error handling and logging across all Meshery components helps to implement efficient tooling for observability, monitoring and troubleshooting. The library provides some common data models for Meshery and Meshery's <a href="https://meshery.io/extensions">ecosystem of extensions</a>.

Another central component in Meshkit is the `utils` package.

This package provides a Kubernetes and a Helm client that implements functionality based on the Go libraries of these tools. The API exposed by these libraries is quite low-level, and the higher-level functions of the `utils` package simplifies usage of Kubernetes and Helm clients significantly.
Another advantage MeshKit that it is not necessary to use the command line versions of these tools, providing a more tailored experience for developers,
and better logging and error handling integration.

<a href="https://github.com/layer5io/meshkit" target="_blank" rel="noreferrer">MeshKit</a> is simple and straight
forward to use, as the following code example illustrates.{" "}

```go
package main

import (
	"os"

	meshkitlogger "github.com/layer5io/meshkit/logger"
	meshkitkubernetes "github.com/layer5io/meshkit/utils/kubernetes"
	"k8s.io/client-go/kubernetes"
)

func main() {
	// nginx contains the deployment manifest for nginx.
	nginx := `apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
spec:
  selector:
    matchLabels:
      app: nginx
  replicas: 2 # tells deployment to run 2 pods matching the template
  template:
    metadata:
      labels:
        app: nginx
    spec:
      containers:
      - name: nginx
        image: nginx:1.14.2
        ports:
        - containerPort: 80
`

	// Create an instance of the meshkit logger handler.
	log, err := meshkitlogger.New("ExampleApp",
		meshkitlogger.Options{Format: meshkitlogger.JsonLogFormat, DebugLevel: false})
	if err != nil {
		os.Exit(1)
	}
	log.Info("successfully instantiated meshkit logger")

	// Detect kubeconfig on the local system.
	config, err := meshkitkubernetes.DetectKubeConfig()
	if err != nil {
		log.Error(err)
		os.Exit(1)
	}
	log.Info(config.Host)

	// Create Kubernetes client set for the detected kubeconfig using the Kubernetes Go client library.
	clientset, err := kubernetes.NewForConfig(config)
	if err != nil {
		log.Error(err)
		os.Exit(1)
	}

	// Create an instance of the meshkit Kubernetes client ...
	client, err := meshkitkubernetes.New(clientset, *config)
	if err != nil {
		log.Error(err)
		os.Exit(1)
	}

	// ... and use it to deploy nginx to the cluster.
	err2 := client.ApplyManifest([]byte(nginx), meshkitkubernetes.ApplyOptions{
		Namespace: "default",
		Update:    true,
		Delete:    false,
	})
	if err2 != nil {
		log.Error(err2)
		os.Exit(1)
	}
	log.Info("successfully applied the manifest")
}
```

## Meshery Adapters

Meshery adapters are management plane components and manage the lifecycle of cloud native infra. This includes installation and deletion, configuration, and verification that an installation follows recommended practices. As example use of Meshery adapters is for purposes of compliance verification, actively attesting whether whether infrastructure complies to an open standard, like that of [Service Mesh Interface](/blog/announcements/a-standard-interface-for-service-meshes). Meshery adapters support management of multiple versions of their respective capabilites and also come bundled with sample applications that can be deployed for easy and quick exploration of infrastructure (or other) capabilities. <div class="fact">Meshery adapters extend Meshery's core functionality housed within Meshery Server, often deepening Meshery's ability to manage the lifecycle infratructure, but not limited to those use cases. Adapters have been known to act as engineering workflow facilititors, providing gate reviews, sending emails, and so on.</div>

A Meshery adapter is a gRPC server that exposes the `MeshServiceServer` interface:

```go
// MeshServiceServer is the server API for MeshService service.
type MeshServiceServer interface {
	CreateMeshInstance(context.Context, *CreateMeshInstanceRequest) (*CreateMeshInstanceResponse, error)
	MeshName(context.Context, *MeshNameRequest) (*MeshNameResponse, error)
	ApplyOperation(context.Context, *ApplyRuleRequest) (*ApplyRuleResponse, error)
	SupportedOperations(context.Context, *SupportedOperationsRequest) (*SupportedOperationsResponse, error)
	StreamEvents(*EventsRequest, MeshService_StreamEventsServer) error
}
```

- `CreateInstance` sets up the Kubernetes client. It does not, as the name might imply, create an instance of an infrastructure component.
- `Name` returns the name of the infrastructure component, configured in the adapter.
- `SupportedOperations` returns all supported operations, configured in the adapter. An operation is e.g. the installation of any given cloud native infrastructure component or service.
- `ApplyOperation` executes the operation specified in the request. It is one of the supported operations.
- `StreamEvents` allows sending events from the server to the client.

This API is one of the extension points of Meshery, making it easy to add support for new cloud native technologies to Meshery. Meshery adapters abstract away differences in installation and configuration of the various technologies. Various cloud native technologies are installed and configured in their own way. For instance, some projects have their own installer, like `istioctl` for Istio, while others use Helm charts, like Consul. One of the purposes of Meshery adapters is to abstract these differences away. <div class="fact">It's important to note, however, that Meshery Adapters allow Meshery to interface with each managed system uniquely, and not treat those systems uniformly by only offering the lowest common denominator of functionality, but instead by exposing that system's differentiated value to users.</div>

## Meshery Adapter Library

As can be expected, adapters for the various meshes have a lot of code in common. Initially, this common code was copied from one adapter implementation to the next. The question arose whether common code should be factored out to one or several libraries. After some discussion, the community decided to move some of the more general code to Meshkit, and adapter specific code to a new library.

Thus, the Meshery Adapter Library was born.

It reduces the amount of boilerplate code in the adapters substantially, making adapter code easier to follow. This is especially valuable in an open source community where typically many developers contribute, for varying amounts of time. For the same reasons, it is important such libraries are easily understandable.

Also, it means new adapters can be implemented quickly, as only configuration and operations that differ between services meshes need to be implemented.

<div class="fact">
  The Meshery Adapter Library provides a common and consistent set of
  functionality that Meshery adapters use for managing the lifecycle of
  cloud infrastructure and their workloads.
</div>

The initial commit was submitted on October 6th, 2020 based on a refactoring effort in the adapter for the Kuma service mesh. Within a few months, several adapters have been refactored or implemented from scratch based on the Meshery Adapter Library.

The main purpose of the Meshery Adapter Library is to:

- provide a set of interfaces, some with default implementations, to be used and extended by adapters.
- implement cross-cutting concerns like logging, error handling, and tracing.
- provide a mini framework implementing the gRPC server that allows plugging in the mesh specific configuration and operations implemented in the adapters.

The core interface in the library is the adapter `Handler` interface:

```go
// Interface Handler is extended by adapters, and used in package api/grpc that implements the MeshServiceServer.
type Handler interface {
	// GetName returns the name of the adapter.
	GetName() string
	// CreateInstance instantiates clients used in deploying and managing mesh instances, e.g. Kubernetes clients.
	CreateInstance([]byte, string, *chan interface{}) error
	// ApplyOperation applies an adapter operation. This is adapter specific and needs to be implemented by each adapter.
	ApplyOperation(context.Context, OperationRequest) error
	// ListOperations list all operations an adapter supports.
	ListOperations() (Operations, error)

	// Need not implement this method and can be reused
	StreamErr(*Event, error) // Streams an error event, e.g. to a channel
	StreamInfo(*Event)       // Streams an informational event, e.g. to a channel
}
```

It corresponds closely to the gRPC API discussed above, and indeed these methods are called in the implementation of the `MeshServiceServer` interface. This implementation is also part of the Meshery Adapter Library.

Using `struct` embedding, an adapter extends the default implementation `Adapter` of the interface `Handler` from the library.
Usually, it is sufficient that this adapter handler overrides only the `ApplyOperation` function from the default implementation.
(There, it is a no-op implementation.)

The figure below illustrates this and the usage of the library in an adapter.

<img src="./meshery-adapter-library.svg" class="image-center" alt="meshery adapter library" />

In the `main` package of the adapter, the default configuration provider `Viper` from the library is instantiated, and reads the adapter specific configuration. This includes a specification of all available operations. As configuration providers are implementations of an interface, you can choose any of the providers from the library, or implement your own.

Next, an instance of the adapter handler is created. Other components, for instance a logger, may be created depending on needs and requirements, which is symbolize by the three dots in the figure.

The `service` is a struct that holds all the parameters that specify an adapter service, like the port the gRPC server is running on, and the instance of the adapter handler created in a previous step. This struct is passed to the `Start` function from the library. This `Start` function wraps the gRPC server, wiring up all necessary components, and starts the service. The developer does not need to touch any gRPC code.

### Conclusion

Extracting common code from adapters to the two new libraries has proven to be a worthwhile investment. It led to cleaner code as well as cleaner application architecture, shortened implementation time for new adapters considerably, and upleveled the quality of Meshery's adapters through consistency of implementation.

<div class="intro">P.S. If these topics excite you and you want to explore the beautiful realm of cloud native infrastructure, come and say "Hi" on the community <a href="http://slack.layer5.io" target="_blank" rel="noreferrer">Slack</a> and you are sure to be warmly welcomed. <span>😀</span></div>
{{< /meshkit-meshery-adapter-lib >}}
