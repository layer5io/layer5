import meshery from "../../../assets/images/meshery/icon-only/meshery-logo-light.svg";
import five from "../../../assets/images/layer5/5 icon/svg/light/5-light-bg.svg";
import gnh from "../../../assets/images/nighthawk/icon-only/SVG/nighthawk-logo.svg";
import smp from "../../../assets/images/service-mesh-performance/icon/smp-dark.svg";
import imagehub from "../../../assets/images/image-hub/layer5-image-hub.svg";
import MesheryOperator from "../../../assets/images/meshery-operator/meshery-operator.svg";
import MeshSync from "../../../assets/images/meshsync/meshsync.svg";
import patterns from "../../../assets/images/service-mesh-patterns/service-mesh-pattern.svg";
import github from "../../../assets/images/socialIcons/github.svg";
import istioLogo from "../../../assets/images/service-mesh-icons/istio.svg";
import linkerdLogo from "../../../assets/images/service-mesh-icons/linkerd.svg";
import consulLogo from "../../../assets/images/service-mesh-icons/consul.svg";
import kumaLogo from "../../../assets/images/service-mesh-icons/kuma.svg";
import nsmLogo from "../../../assets/images/service-mesh-icons/nsm.svg";
import nginxLogo from "../../../assets/images/service-mesh-icons/nginx-service-mesh.svg";
import traefikLogo from "../../../assets/images/service-mesh-icons/traefik.svg";
import smiLogo from "../../../assets/images/service-mesh-icons/service-mesh-interface/icon/color/servicemeshinterface-icon-color.svg";
import appmeshLogo from "../../../assets/images/service-mesh-icons/aws-app-mesh.svg";
import ciliumLogo from "../../../assets/images/service-mesh-icons/cilium.svg";
import wasm from "../../../assets/images/webassembly/webssembly_icon.svg";
import recognitionLogo from "../../../assets/images/recognition-program/recognition-program.webp";
import kanvasLogo from "../../../assets/images/kanvas/icon-only/kanvas-icon-color.svg";
import sistent from "../../../assets/images/sistent/icon-only/sistent-icon-color.svg";
import blowhorn from "../../../assets/images/blowhorn/blowhorn-icon.svg";

export const repo_data = [
  {
    category: "Frontend",
    subdata: [
      {
        project: "Layer5.io",
        image: five,
        site: "https://layer5.io/",
        language: "Gatsby",
        maintainers_name: ["Saurabh Raghuvanshi", "Rian Cteulp"],
        link: [
          "https://layer5.io/community/members/saurabh-raghuvanshi",
          "https://layer5.io/community/members/rian-cteulp",
        ],
        repository: "https://github.com/layer5io/layer5",
      },
      {
        project: "Meshery.io",
        image: meshery,
        site: "https://meshery.io",
        language: "Jekyll",
        maintainers_name: ["Pontus Ringblom"],
        link: ["https://layer5.io/community/members/pontus-ringblom"],
        repository: "https://github.com/meshery/meshery.io",
      },
      {
        project: "Meshery Documentation",
        image: meshery,
        site: "http://docs.meshery.io",
        language: "Hugo",
        maintainers_name: ["Michelle Jameson"],
        link: ["https://layer5.io/community/members/michelle-jameson"],
        repository: "https://github.com/meshery/meshery/tree/master/docs",
      },
      {
        project: "Meshery UI",
        image: meshery,
        site: "https://github.com/meshery/meshery/tree/master/ui",
        language: "NextJS, React.js, MaterialUI and Billboard.js",
        maintainers_name: [
          "Antonette Caldwell",
          "Aabid Sofi",
          "Ian Whitney",
          "Aisha Rahman",
        ],
        link: [
          "https://layer5.io/community/members/antonette-caldwell",
          "https://layer5.io/community/members/aabid-sofi",
          "https://layer5.io/community/members/ian-whitney",
          "https://layer5.io/community/members/aisha-rahman",
        ],
        repository: "https://github.com/meshery/meshery/tree/master/ui",
      },
      {
        project: "Service Mesh Performance",
        image: smp,
        site: "https://smp-spec.io",
        language: "Jekyll",
        maintainers_name: ["Carlos Silva"],
        link: ["https://layer5.io/community/members/carlos-silva"],
        repository:
          "https://github.com/service-mesh-performance/service-mesh-performance",
      },
      {
        project: "Nighthawk",
        image: gnh,
        site: "https://getnighthawk.dev",
        language: "Jekyll",
        maintainers_name: ["James Horton"],
        link: ["https://layer5.io/community/members/james-horton"],
        repository: "https://github.com/layer5io/getnighthawk",
      },
      {
        project: "Kanvas",
        image: kanvasLogo,
        site: "/cloud-native-management/kanvas",
        language: "React.js, Cytoscape.js",
        maintainers_name: ["Aabid Sofi", "Yi Nuo"],
        link: [
          "https://layer5.io/community/members/aabid-sofi",
          "https://layer5.io/community/members/yi-nuo",
        ],
        description:
          "A collaborative, visual topology to design and operate cloud native infrastructure.",
        repository: "https://github.com/layer5labs/meshery-extensions",
        accessRequired: "*program participation required",
      },
      {
        project: "Discussion Forum",
        image: five,
        site: "https://discuss.meshery.io",
        language: "Discourse",
        maintainers_name: ["Aisha Rahman"],
        link: ["https://layer5.io/community/members/aisha-rahman"],
        repository: " https://discuss.meshery.io",
      },
      {
        project: "Cloud Native Patterns",
        image: patterns,
        site: "https://service-mesh-patterns.github.io/service-mesh-patterns/",
        language: "Gatsby",
        maintainers_name: ["Nic Jackson", "Marcus Blom"],
        link: [
          "https://layer5.io/community/members/nic-jackson",
          "https://layer5.io/community/members/marcus-blom",
        ],
        repository:
          "https://github.com/service-mesh-patterns/service-mesh-patterns",
      },
      {
        project: "Cloud Native Playground",
        image: meshery,
        site: "https://play.meshery.io",
        language: "React.js",
        maintainers_name: ["Sangram Rath", "Saraj Krishna Singh"],
        link: ["#", "https://layer5.io/community/members/saraj-krishna-singh"],
        repository: "https://github.com/meshery/play",
      },
      {
        project: "Layer5 Cloud",
        image: meshery,
        site: "https://cloud.layer5.io/",
        language: "React.js",
        maintainers_name: ["Michael Vance"],
        link: ["https://layer5.io/community/members/michael-vance"],
        repository: "https://github.com/layer5io/meshery-cloud",
        accessRequired: "*program participation required",
      },
      {
        project: "Recognition Program",
        image: recognitionLogo,
        site: "https://badges.layer5.io/",
        language: "Gatsby",
        maintainers_name: ["Kate Suttons"],
        link: ["https://layer5.io/community/members/kate-suttons"],
        repository: "https://github.com/layer5io/recognition",
      },
      {
        project: "Sistent Design System",
        image: sistent,
        site: "https://github.com/layer5io/sistent",
        language: "React.js, Typescript",
        maintainers_name: [
          "Antonette Caldwell",
          "Aabid Sofi",
          "Mericio Salazar",
        ],
        link: [
          "https://layer5.io/community/members/antonette-caldwell",
          "https://layer5.io/community/members/aabid-sofi",
          "https://layer5.io/community/members/mericio-salazar",
        ],
        repository: "https://github.com/layer5io/sistent",
      },
      {
        project: "Layer5 Documentation",
        image: five,
        site: "https://docs.layer5.io/",
        language: "Hugo",
        maintainers_name: ["Rian Cteulp"],
        link: ["https://layer5.io/community/members/rian-cteulp"],
        repository: "https://github.com/layer5io/docs",
      },
      {
        project: "Academy Theme",
        image: five,
        site: "https://github.com/layer5io/academy-theme",
        language: "Hugo",
        maintainers_name: ["Aabid Sofi", "Marcus Blom"],
        link: [
          "https://layer5.io/community/members/aabid-sofi",
          "https://layer5.io/community/members/marcus-blom",
        ],
        repository: "https://github.com/layer5io/academy-theme",
      },
      {
        project: "Academy Build",
        image: five,
        site: "https://github.com/layer5io/academy-build",
        language: "Hugo build / GitHub Action",
        maintainers_name: ["Aabid Sofi", "Mericio Salazar"],
        link: [
          "https://layer5.io/community/members/aabid-sofi",
          "https://layer5.io/community/members/mericio-salazar",
        ],
        repository: "https://github.com/layer5io/academy-build",
      },
      {
        project: "Academy Example",
        image: five,
        site: "https://github.com/layer5io/academy-example",
        language: "Hugo",
        maintainers_name: ["Carlos Silva"],
        link: ["https://layer5.io/community/members/carlos-silva"],
        repository: "https://github.com/layer5io/academy-example",
      },
      {
        project: "Exoscale Academy",
        image: five,
        site: "https://github.com/layer5io/exoscale-academy",
        language: "Hugo",
        maintainers_name: ["Kate Suttons"],
        link: ["https://layer5.io/community/members/kate-suttons"],
        repository: "https://github.com/layer5io/exoscale-academy",
      },
      {
        project: "Layer5 Academy",
        image: five,
        site: "https://github.com/layer5io/layer5-academy",
        language: "Hugo",
        maintainers_name: ["Marcus Blom"],
        link: ["https://layer5.io/community/members/marcus-blom"],
        repository: "https://github.com/layer5io/layer5-academy",
      },
      {
        project: "kanvas.new",
        image: kanvasLogo,
        site: "https://www.kanvas.new/",
        language: "Hugo",
        maintainers_name: ["Sheikh Mohammad"],
        link: ["https://layer5.io/community/members/sheikh-mohammad"],
        repository: "https://github.com/meshery-extensions/kanvas-site",
      },
      {
        project: "Blowhorn.ai",
        image: blowhorn,
        site: "https://blowhorn.ai/",
        language: "Hugo and Docsy",
        maintainers_name: ["Lee Calcote", "Yi Nuo"],
        link: [
          "https://layer5.io/community/members/lee-calcote",
          "https://layer5.io/community/members/yi-nuo",
        ],
        repository: "https://github.com/blowhorn-ai/blowhorn-site",
      },
      {
        project: "Tells",
        image: blowhorn,
        site: "https://tells.blowhorn.ai/",
        language: "JavaScript, Vite and Cloudflare Workers",
        maintainers_name: ["Lee Calcote", "Yi Nuo"],
        link: [
          "https://layer5.io/community/members/lee-calcote",
          "https://layer5.io/community/members/yi-nuo",
        ],
        repository: "https://github.com/blowhorn-ai/tells",
      },
    ],
  },

  {
    category: "Cloud Native Learning Paths",
    subdata: [
      {
        project: "Cloud Native Labs",
        image: five,
        language: "yaml",
        maintainers_name: ["Mia Grenell"],
        link: ["https://layer5.io/community/members/mia-grenell"],
        description:
          "A variety of interactive labs spanning different cloud native infrastructure. See https://layer5.io/learn/kanvas-labs.",
        repository: "https://github.com/layer5io/service-mesh-labs",
      },
      {
        project: "Istio Service Mesh Workshop",
        image: istioLogo,
        language: "Meshery",
        maintainers_name: ["Sheikh Mohammad"],
        link: ["https://layer5.io/community/members/sheikh-mohammad"],
        description:
          "A workshop that teaches about modern infrastructure through the lens of Istio.",
        repository: "https://github.com/layer5io/istio-service-mesh-workshop",
      },
      {
        project: "Advanced Istio Service Mesh Workshop",
        image: istioLogo,
        language: "Meshery",
        maintainers_name: ["Alex Quinn"],
        link: ["https://layer5.io/community/members/alex-quinn"],
        description:
          "An advanced workshop that teaches about modern infrastructure   through the lens of Istio.",
        repository:
          "https://github.com/layer5io/advanced-istio-service-mesh-workshop",
      },
      {
        project: "Linkerd Service Mesh Workshop",
        image: linkerdLogo,
        language: "Meshery",
        maintainers_name: ["Yi Nuo"],
        link: ["https://layer5.io/community/members/yi-nuo"],
        description:
          "A workshop that teaches about modern infrastructure through the lens of Linkerd.",
        repository: "https://github.com/layer5io/linkerd-service-mesh-workshop",
      },
      {
        project: "Containers 101 Workshop",
        image: five,
        language: "Docker",
        maintainers_name: ["Cooper Fitzgerald"],
        link: ["https://layer5.io/community/members/cooper-fitzgerald"],
        description:
          "A workshop that introduces Linux containers through concepts in slides and hands-on labs.",
        repository: "https://github.com/layer5io/containers-101-workshop",
      },
      {
        project: "Cloud Native Playground",
        image: meshery,
        language: "Meshery",
        maintainers_name: ["Saraj Krishna Singh"],
        link: ["https://layer5.io/community/members/saraj-krishna-singh"],
        description: "Cloud Native Playground for Kubernetes and CNCF projects",
        repository: "https://github.com/meshery/play",
      },
    ],
  },

  {
    category: "Cloud Native Management Repos",
    subdata: [
      {
        project: "Meshery",
        image: meshery,
        language: "Golang, gRPC",
        maintainers_name: ["Antonette Caldwell", "Mericio Salazar"],
        link: [
          "https://layer5.io/community/members/antonette-caldwell",
          "https://layer5.io/community/members/mericio-salazar",
        ],
        description:
          "the cloud native management plane to provide governance and backend system integration. Golang, gRPC, NATS, CloudEvents",
        repository: "https://github.com/meshery/meshery",
      },
      {
        project: "SMI Conformance",
        image: smiLogo,
        language: "GitHub Action",
        maintainers_name: ["Michelle Jameson"],
        link: ["https://layer5.io/community/members/michelle-jameson"],
        description:
          "A utility for validating the conformance of service mesh implementations and their adherence to the Service Mesh Interface specifications.",
        repository:
          "https://github.com/layer5io/meshery-smi-conformance-action",
        accessRequired: "*archived",
      },
      {
        project: "Meshery Operator",
        image: MesheryOperator,
        language: "Golang, Kubernetes Operator",
        maintainers_name: ["Aisuko Li", "Cooper Fitzgerald"],
        link: [
          "https://layer5.io/community/members/aisuko-li",
          "https://layer5.io/community/members/cooper-fitzgerald",
        ],
        description:
          "Meshery Operator is the multi-cloud native operator and implementation of MeshSync.",
        repository: "https://github.com/meshery/meshery-operator",
      },
      {
        project: "MeshSync",
        image: MeshSync,
        language: "Golang and NATS",
        maintainers_name: ["James Horton"],
        link: ["https://layer5.io/community/members/james-horton"],
        description:
          "MeshSync is a multi-cluster resource discovery application which is also a custom Kubernetes controller.",
        repository: "https://github.com/meshery/meshsync",
      },
      {
        project: "Learn-Layer5",
        image: five,
        language: "Golang, Kuttl",
        maintainers_name: ["Arjun Mehta"],
        link: ["https://layer5.io/community/members/arjun-mehta"],
        description:
          "A utility for validating the conformance of cloud native implementations and their adherence to the Cloud Native Interface specifications.",
        repository:
          "https://github.com/layer5io/meshery-smi-conformance-action",
      },
      {
        project: "Layer5 Cloud",
        image: meshery,
        language: "Golang",
        maintainers_name: ["Pontus Ringblom"],
        link: ["https://layer5.io/community/members/pontus-ringblom"],
        description: "A Meshery Remote Provider.",
        repository: "https://github.com/layer5io/meshery-cloud",
        accessRequired: "*program participation required",
      },
      // {
      //   project: "MeshMonkey",
      //   language: "Golang",
      //   repository: "https://github.com/layer5io/meshmonkey",
      // },
      {
        project: "Kanvas Snapshot",
        image: kanvasLogo,
        site: "https://layer5.io/solutions/gitops/snapshot",
        language: "GitHub Actions",
        maintainers_name: ["Michael Vance"],
        link: ["https://layer5.io/community/members/michael-vance"],
        description:
          "Generates visual snapshots of infrastructure as code (e.g., Kubernetes manifests, Helm charts) and delivers them to pull requests for automated review.",
        repository: "https://github.com/layer5labs/kanvas-snapshot",
      },
      {
        project: "Helm Kanvas Snapshot",
        image: kanvasLogo,
        language: "Golang",
        maintainers_name: ["Carlos Silva"],
        link: ["https://layer5.io/community/members/carlos-silva"],
        description:
          "The Kanvas Snapshot Helm Plugin allows users to generate a visual snapshot of their Helm charts directly from the command line.",
        repository: "https://github.com/meshery/helm-kanvas-snapshot",
      },
      {
        project: "Kubectl Kanvas Snapshot",
        image: kanvasLogo,
        language: "Golang",
        maintainers_name: ["Carlos Silva"],
        link: ["https://layer5.io/community/members/carlos-silva"],
        description:
          "A Kubectl Kanvas Snapshot is a native kubectl plugin designed to conveniently create a visual snapshot of the combination of multiple Kubernetes manifest files.",
        repository: "https://github.com/meshery/kubectl-kanvas-snapshot",
      },
      {
        project: "mesheryctl-axi",
        image: meshery,
        language: "TypeScript",
        maintainers_name: ["Yi Nuo", "Shiekh Mohammad"],
        link: ["", ""],
        description:
          "Agent-ergonomic AXI wrapper around mesheryctl with token-efficient TOON output.",
        repository: "https://github.com/meshery-extensions/mesheryctl-axi",
      },
    ],
  },

  {
    category: "WebAssembly Repos",
    subdata: [
      {
        project: "Image Hub",
        image: imagehub,
        language: "Vuejs",
        maintainers_name: ["Rian Cteulp"],
        link: ["https://layer5.io/community/members/rian-cteulp"],
        description:
          "A sample application written to run on Istio or Consul for exploring WebAssembly modules used as Envoy filters.",
        repository: "https://github.com/layer5io/image-hub",
      },
      {
        project: "WASM Filters",
        image: wasm,
        language: "C, C++, Rust",
        maintainers_name: ["Aisha Rahman"],
        link: ["https://layer5.io/community/members/aisha-rahman"],
        description:
          "A collection of WebAssemby filters for Envoy proxy written in C, C++, and Rust for exercising different features provided by envoy-wasm.",
        repository: "https://github.com/layer5io/wasm-filters",
      },
    ],
  },

  {
    category: "Cloud Native Performance Repos ",
    subdata: [
      {
        project: "Cloud Native Performance",
        image: smp,
        language: "Protobuf",
        maintainers_name: [
          "Lee Calcote",
          "Nic Jackson",
          "Otto Van Der Schaaf",
          "Xin Huang",
          "Aaditya Narayan Subedy",
          "Saraj Krishna Singh",
        ],
        link: [
          "https://layer5.io/community/members/lee-calcote",
          "https://layer5.io/community/members/nic-jackson",
          "https://layer5.io/community/members/otto-van-der-schaaf",
          "https://layer5.io/community/members/xin-huang",
          "https://layer5.io/community/members/aaditya-narayan-subedy",
          "https://layer5.io/community/members/saraj-krishna-singh",
        ],
        description:
          "a common format for capturing and describing cloud native infrastucture performance and services.",
        repository:
          "https://github.com/layer5io/service-mesh-performance-specification",
      },
      {
        project: "Wrk2",
        image: meshery,
        language: "C",
        maintainers_name: ["Otto Van Der Schaaf", "Kate Suttons"],
        link: [
          "https://layer5.io/community/members/otto-van-der-schaaf",
          "https://layer5.io/community/members/kate-suttons",
        ],
        description:
          "a C-based load generator. A fork of wrk2, which includes the concept of coordinated omission.",
        repository: "https://github.com/giltene/wrk2",
      },
      {
        project: "Gowrk2",
        image: meshery,
        language: "Golang",
        maintainers_name: ["Mia Grenell"],
        link: ["https://layer5.io/community/members/mia-grenell"],
        description:
          "Augmentation of wrk2 to produce output compatible with Meshery’s visualization of performance test results.",
        repository: "https://github.com/layer5io/gowrk2",
      },
      {
        project: "Nighthawk",
        image: gnh,
        language: "Golang, gRPC",
        maintainers_name: ["James Horton"],
        link: ["https://layer5.io/community/members/james-horton"],
        description:
          "Augmentation of Envoy Nighthawk to produce output compatible with Meshery’s visualization of performance test results",
        repository: "https://github.com/layer5io/nighthawk-go",
      },
      {
        project: "SMP Action",
        image: github,
        language: "shell",
        maintainers_name: ["Sheikh Mohammad"],
        link: ["https://layer5.io/community/members/sheikh-mohammad"],
        description:
          "GitHub Action to run SMP Performance Benchmarks on CI/CD pipelines.",
        repository: "https://github.com/layer5io/meshery-smp-action",
      },
      {
        project: "Meshery Nighthawk",
        image: meshery,
        language: "Golang",
        maintainers_name: ["Xin Huang", "Arjun Mehta"],
        link: [
          "https://layer5.io/community/members/xin-huang",
          "https://layer5.io/community/members/arjun-mehta",
        ],
        description:
          "meshery-perf is a Meshery component used to run performance tests",
        repository: "https://github.com/meshery/meshery-perf",
      },
    ],
  },

  {
    category: "Cloud Native Pattern Repos",
    subdata: [
      {
        project: "Cloud Native Patterns",
        image: patterns,
        language: "Yaml",
        maintainers_name: ["Lee Calcote", "Nic Jackson", "Alex Quinn"],
        link: [
          "https://layer5.io/community/members/lee-calcote",
          "https://layer5.io/community/members/nic-jackson",
          "https://layer5.io/community/members/alex-quinn",
        ],
        description:
          "A collection of functional examples to be used as patterns for operationalizing cloud native infrastruture and application deployments and applying best practices.",
        repository:
          "https://github.com/service-mesh-patterns/service-mesh-patterns",
      },
      {
        project: "Cloud Native Patterns Action",
        image: patterns,
        language: "shell",
        maintainers_name: ["Yi Nuo"],
        link: ["https://layer5.io/community/members/yi-nuo"],
        description:
          "GitHub Action to deploy Cloud Native Patterns on CI/CD pipelines.",
        repository:
          "https://github.com/layer5io/meshery-cloud-native-patterns-action",
      },
    ],
  },
  {
    category: "Blowhorn Repos",
    subdata: [
      {
        project: "Blowhorn MCP Server",
        image: blowhorn,
        language: "JavaScript, MCP",
        maintainers_name: ["Lee Calcote", "Yi Nuo"],
        link: [
          "https://layer5.io/community/members/lee-calcote",
          "https://layer5.io/community/members/yi-nuo",
        ],
        description:
          "Connects AI assistants and MCP clients to Blowhorn's hosted MCP server, with OAuth sign-in, so agents can review and queue content and manage schedules. Also ships the Blowhorn plugin and skill for Claude Code.",
        repository: "https://github.com/blowhorn-ai/blowhorn-mcp",
      },
      {
        project: "Blowhorn Homebrew Tap",
        image: blowhorn,
        language: "Ruby, Homebrew",
        maintainers_name: ["Lee Calcote", "Yi Nuo"],
        link: [
          "https://layer5.io/community/members/lee-calcote",
          "https://layer5.io/community/members/yi-nuo",
        ],
        description:
          "Homebrew formulae for the Tells CLI and the Blowhorn CLI, with a workflow that keeps the Tells formula current with npm releases.",
        repository: "https://github.com/blowhorn-ai/homebrew-tap",
      },
    ],
  },

  {
    category: "Meshery Adapter Repos",
    subdata: [
      {
        project: "Meshery Adapter for Istio",
        image: istioLogo,
        language: "Golang, gRPC",
        maintainers_name: ["Aisuko Li", "Cooper Fitzgerald"],
        link: [
          "https://layer5.io/community/members/aisuko-li",
          "https://layer5.io/community/members/cooper-fitzgerald",
        ],
        description: "Meshery adapter for management of Istio.",
        repository: "https://github.com/layer5io/meshery-istio",
      },
      {
        project: "Meshery Adapter for Linkerd",
        image: linkerdLogo,
        language: "Golang, gRPC",
        maintainers_name: ["Hussaina Begum", "James Horton"],
        link: [
          "https://layer5.io/community/members/hussaina-begum",
          "https://layer5.io/community/members/james-horton",
        ],
        description: "Meshery adapter for management of Linkerd.",
        repository: "https://github.com/layer5io/meshery-linkerd",
      },
      {
        project: "Meshery Adapter for NSM",
        image: nsmLogo,
        language: "Golang, gRPC",
        maintainers_name: ["Michael Gfeller", "Michelle Jameson"],
        link: [
          "https://layer5.io/community/members/michael-gfeller",
          "https://layer5.io/community/members/michelle-jameson",
        ],
        description: "Meshery adapter for management of Network Service Mesh.",
        repository: "https://github.com/layer5io/meshery-nsm",
      },
      {
        project: "Meshery Adapter for Traefik Mesh",
        image: traefikLogo,
        language: "Golang, gRPC",
        maintainers_name: ["Antonette Caldwell", "Arjun Mehta"],
        link: [
          "https://layer5.io/community/members/antonette-caldwell",
          "https://layer5.io/community/members/arjun-mehta",
        ],
        description: "Meshery adapter for management of Traefik Mesh.",
        repository: "https://github.com/layer5io/meshery-traefik-mesh",
      },
      {
        project: "Meshery Adapter for Kuma",
        image: kumaLogo,
        language: "Golang, gRPC",
        maintainers_name: ["Michael Gfeller", "Michael Vance"],
        link: [
          "https://layer5.io/community/members/michael-gfeller",
          "https://layer5.io/community/members/michael-vance",
        ],
        description: "Meshery adapter for management of Kuma.",
        repository: "https://github.com/layer5io/meshery-kuma",
      },
      {
        project: "Meshery Adapter for Consul",
        image: consulLogo,
        language: "Golang, gRPC",
        maintainers_name: ["Hussaina Begum", "Alex Quinn"],
        link: [
          "https://layer5.io/community/members/hussaina-begum",
          "https://layer5.io/community/members/alex-quinn",
        ],
        description: "Meshery adapter for management of Consul",
        repository: "https://github.com/layer5io/meshery-consul",
      },
      {
        project: "Meshery Adapter for CPX",
        image: meshery,
        language: "Golang, gRPC",
        maintainers_name: ["Saraj Krishna Singh"],
        link: ["https://layer5.io/community/members/saraj-krishna-singh"],
        description: "Meshery adapter for management of Citrix CPX",
        repository: "https://github.com/layer5io/meshery-cpx",
        accessRequired: "*archived",
      },
      {
        project: "Meshery Adapter for App Mesh",
        image: appmeshLogo,
        language: "Golang, gRPC",
        maintainers_name: ["Antonette Caldwell", "Rian Cteulp"],
        link: [
          "https://layer5.io/community/members/antonette-caldwell",
          "https://layer5.io/community/members/rian-cteulp",
        ],
        description: "Meshery adapter for management of AWS App Mesh",
        repository: "https://github.com/layer5io/meshery-app-mesh",
        accessRequired: "*archived",
      },
      {
        project: "Meshery Adapter for Tanzu Service Mesh",
        image: meshery,
        language: "Golang, gRPC",
        maintainers_name: ["Hussaina Begum", "Aisha Rahman"],
        link: [
          "https://layer5.io/community/members/hussaina-begum",
          "https://layer5.io/community/members/aisha-rahman",
        ],
        description:
          "Meshery adapter for management of VMware Tanzu Service Mesh",
        repository: "https://github.com/layer5io/meshery-tanzu-sm",
        accessRequired: "*archived",
      },
      {
        project: "Meshery Adapter for NGINX Service Mesh",
        image: nginxLogo,
        language: "Golang, gRPC",
        maintainers_name: ["Hussaina Begum", "Pontus Ringblom"],
        link: [
          "https://layer5.io/community/members/hussaina-begum",
          "https://layer5.io/community/members/pontus-ringblom",
        ],
        description: "Meshery adapter for management of NGINX Service Mesh",
        repository: "https://github.com/layer5io/meshery-nginx-sm",
        accessRequired: "*archived",
      },
      {
        project: "Meshery Adapter for Cilium Service Mesh",
        image: ciliumLogo,
        language: "Golang, gRPC",
        maintainers_name: ["Marcus Blom"],
        link: ["https://layer5.io/community/members/marcus-blom"],
        description: "Meshery adapter for management of Cilium Service Mesh.",
        repository: "https://github.com/meshery/meshery-cilium",
      },
      {
        project: "MeshKit",
        image: meshery,
        language: "Golang,Cuelang",
        maintainers_name: ["Aisuko Li", "Mia Grenell"],
        link: [
          "https://layer5.io/community/members/aisuko-li",
          "https://layer5.io/community/members/mia-grenell",
        ],
        description: "Toolkit for Layer5's microservices.",
        repository: "https://github.com/layer5io/meshkit",
      },
      {
        project: "Meshery Adapter Library",
        image: meshery,
        language: "Golang, gRPC",
        maintainers_name: ["Michael Gfeller", "Mericio Salazar"],
        link: [
          "https://layer5.io/community/members/michael-gfeller",
          "https://layer5.io/community/members/mericio-salazar",
        ],
        description:
          "A common and consistent set of functionality for Meshery Adapters.",
        repository: "https://github.com/layer5io/meshery-adapter-library",
      },
      {
        project: "Meshery Adapter Template",
        image: meshery,
        language: "Golang, gRPC",
        maintainers_name: ["Kate Suttons"],
        link: ["https://layer5.io/community/members/kate-suttons"],
        description:
          "A GitHub repo used as a template for new Meshery Adapters.",
        repository: "https://github.com/layer5io/meshery-adapter-template",
      },
    ],
  },
];
