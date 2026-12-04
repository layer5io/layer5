---
title: "Docker Build Check Failures"
subtitle: "Linting Dockerfiles to ensure best practices and avoid image build failures"
date: 2024-10-09 09:00:00 -0000
author: Lee Calcote
thumbnail: docker-extension-meshery-logo.webp
darkthumbnail: docker-extension-meshery-logo.webp
description: "Linting Dockerfiles. Docker build fails with warning: FromAsCasing: ‘as’ and ‘FROM’ keywords’ casing do not match. Learn how to fix this and other build check warnings."
content_type: Blog
category: Docker
tags:
  - Docker
featured: false
resource: true
slug: 10-09-docker-build-warning
url: /blog/docker/docker-build-check-failures/
categories: ["Docker"]
---

While building a Docker image for one of [Layer5's open source projects](/projects), I ran into a build warning in one of the multi-stage Dockerfiles. Up to this point, while creating container images, I hadn't paid attention to a particular feature of `docker build`: <i><a href="https://docs.docker.com/reference/build-checks/">build checks</a></i>. I had otherwise overlooked warnings and informational notices that were lost among the fray of docker build log lines. I've stopped ignoring them, however. In this post, I'll touch upon a handful of the more common build warnings, delve into the importance of these checks, and explore how and why to address each. But, first...

{{< blockquote-alt person="Lee Calcote" quote="Build checks are your Dockerfile linter." >}}

###  Why Use Docker Build Checks?

Now, of course we're aware that `docker build` is a bread and butter command (very commonplace), however, if you're like me, you might have overlooked the `--check` flag. Think of build checks as a linter for your Dockerfile, and as it turns out, build checks are a valuable tool for validating your Dockerfile and build options (flags) against established best practices. Build checks help you identify potential issues early on, too, which I've come to appreciate. In fact, whereas am occassionally annoyed by overzealous linting rules, in general, I've turned the corner with lint checks as when you're maintaining large codebases with a couple thousand contributors, it becomes essential to enforce some uniformity and idiomatic coding. 

They analyze your build configuration and provide feedback on potential problems, such as:

* **Inefficiencies:**  Checks can identify unnecessary layers or overly large images, helping you optimize for size and performance.
* **Security risks:**  They can flag potential security vulnerabilities, like using outdated base images or insecure commands.
* **Maintainability issues:** Checks can highlight inconsistencies and deviations from best practices, improving the readability and maintainability of your Dockerfiles.

### Under the Hood of Build Checks

Introduced in Dockerfile 1.8, build checks are integrated into the build process itself. When you invoke a build with the `--check` flag, Docker analyzes your Dockerfile and build options *before* executing any build steps. This pre-emptive analysis allows for early detection of potential issues, saving you time and resources.

Docker employs a rule-based system to perform these checks. Each rule targets a specific aspect of your Dockerfile, such as image size, security practices, or Dockerfile syntax. These rules are continuously updated to reflect evolving best practices and address new vulnerabilities.

As you familiarize yourself with build checks, you'll notice that they are categorized into three levels, which are pretty self-evident, but worth noting, so that you can prioritize your remediation efforts. These levels are:

* **Errors:**  These are critical issues that prevent the build from completing successfully. Errors must be resolved before you can proceed with the build.
* **Warnings:**  Warnings indicate potential problems that don't halt the build but should be addressed to ensure best practices.
* **Info:**  Informational messages provide additional context or suggestions for improving your Dockerfile. While not critical, acting on these messages can enhance your Dockerfile's quality.

## Common Warnings and Remediation

Before we dive into some common warnings and how to address them, let's review how to run build checks on a Dockerfile.
#### Running Build Checks

To run build checks, simply use the `--check` flag with your `docker build` command:

```bash
docker build --check .
```

Yes, quite straightforward. This command triggers build checks for the Dockerfile in the current directory. If any issues are detected, Docker will display the corresponding warnings or errors.

Now, we're ready to explore some frequently encountered warnings and how to address them. Here are some of the warnings that I've run into, what they mean, and how to fix them:

### 1. FromAsCasing

- **Warning:** `WARN: FromAsCasing: 'as' and 'FROM' keywords' casing do not match`
- **Explanation:** This warning occurs when the `FROM` and `AS` keywords in a multi-stage build have different casing (e.g., `FROM` and `as`). While Docker allows both uppercase and lowercase, mixing casing can hinder readability. Consistency in casing enhances readability and maintainability, making your Dockerfile easier to understand for both yourself and collaborators.
- **Remediation:**  Ensure consistent casing for `FROM` and `AS` keywords throughout your Dockerfile.

```docker
# Incorrect
FROM ubuntu:latest as builder

# Correct
FROM ubuntu:latest AS builder
```

### 2. LatestType

* **Warning:** `WARN: LatestType: 'latest' tag used for base image`
* **Explanation:** Using the `latest` tag can lead to unpredictable builds since the base image may change unexpectedly. Pinning to specific tags ensures reproducible builds, preventing unexpected behavior due to changes in the base image. This is crucial for production environments where stability is paramount.
* **Remediation:**  Specify a specific tag for your base image to ensure consistency and reproducibility.

```dockerfile
# Incorrect
FROM ubuntu:latest

# Correct
FROM ubuntu:22.04
```

### 3. AptGetNoInstallRecommends

* **Warning:** `WARN: AptGetNoInstallRecommends: 'apt-get install' with no ' --no-install-recommends' flag`
* **Explanation:**  Installing recommended packages can increase image size and potentially introduce unnecessary dependencies. Recommended packages often include extra dependencies that bloat your image size. This can lead to increased storage costs, slower downloads, and potentially longer build times.
* **Remediation:**  Use the `--no-install-recommends` flag with `apt-get install` to avoid installing recommended packages.

```dockerfile
# Incorrect
RUN apt-get update && apt-get install -y package-name

# Correct
RUN apt-get update && apt-get install -y --no-install-recommends package-name
```

### 4. RunCommandWithNoExecForm

* **Warning:** `WARN: RunCommandWithNoExecForm: 'RUN' command with no 'exec' form`
* **Explanation:** Using the exec form (`RUN ["executable", "param1", "param2"]`) for RUN commands is generally more efficient and avoids potential issues with shell interpretation. The exec form provides better performance and avoids potential shell injection vulnerabilities by directly executing the command without shell processing.
* **Remediation:** Use the exec form for `RUN` commands whenever possible.

```dockerfile
# Incorrect
RUN apt-get update && apt-get install -y package-name

# Correct
RUN ["apt-get", "update"]
RUN ["apt-get", "install", "-y", "--no-install-recommends", "package-name"]
```

### 5. RedunantAptUpdate

* **Warning:** `WARN: RedundantAptUpdate: 'apt-get update' found in multiple RUN instructions`
* **Explanation:** Running `apt-get update` multiple times within a Dockerfile is inefficient. Each `apt-get update` fetches package information from repositories. Repeating this unnecessarily consumes bandwidth and increases build time.
* **Remediation:**  Combine `apt-get update` with the subsequent `apt-get install` command in a single `RUN` instruction.

```dockerfile
# Incorrect
RUN apt-get update
RUN apt-get install -y package-name

# Correct
RUN apt-get update && apt-get install -y package-name
```

These are just the checks that I ran into. See the full list of available checks by running `docker build --help` or visiting the [official documentation](https://docs.docker.com/reference/build-checks/).

## Beyond the Build Check Basics

Now, that you've gotten started with Dockerfile optimatization, you can further customize build checks to suit your needs. Know that you're not limited to just enabling or disabling all checks, but that Docker offers granular control, allowing you to:

* **Skip specific checks:**  If a particular check isn't relevant to your use case, you can skip it using the `--check=rule1,rule2,!rule3` syntax. This enables `rule1` and `rule2` while skipping `rule3`.
* **Fail on warnings:** By default, warnings don't halt the build process. However, you can enforce stricter compliance by using the `--fail-on=warn` flag, ensuring any warning triggers a build failure.
* **Explore experimental checks:**  Push the boundaries with experimental checks by using the `--check=experimental` flag. These checks offer a glimpse into future best practices and can help you stay ahead of the curve.

Build checks are not just about fixing warnings; they are about proactively adopting best practices. Up your Dockerfile game with these additional tips:

* **Embrace multi-stage builds:**  Leverage multi-stage builds to create smaller, more efficient images by separating build-time dependencies from runtime essentials.
* **Utilize a `.dockerignore` file:** Exclude unnecessary files from your build context to reduce image size and speed up builds.
* **Order your instructions strategically:** Place frequently changing instructions towards the end of your Dockerfile to take advantage of Docker's layer caching.

By understanding the mechanics of build checks and actively addressing the warnings, you can unlock the full potential of Docker and build robust, efficient, and secure containerized applications.
