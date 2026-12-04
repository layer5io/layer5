---
title: Shortcode gallery
description: Every content shortcode that replaces a React component in the Gatsby MDX, with every variant used on live pages (P2-05).
---
Each section names the React component it replaces. Compare against the live page listed under it, in light and dark mode, on desktop and mobile.

## Blockquote

Replaces `<Blockquote>` (66 uses). Live example: any "Meet the Maintainer" blog post.

{{< blockquote quote="Meshery gave our platform teams a shared surface for infrastructure." person="Pontus Ringblom" title="User Champion, Infor" />}}

The quote can also be the body, with Markdown:

{{< blockquote person="Lee Calcote" title="Founder, Layer5" >}}Expect **more** from your infrastructure.{{< /blockquote >}}

### Floated (`class="pull-right"`)

{{< blockquote class="pull-right" quote="Open source is a team sport." person="Layer5 community" />}}

Blog posts float short quotes beside the text with `className="pull-left"` or `"pull-right"`. The quote sits to the right of this paragraph on wide screens and stacks above it on phones. This paragraph is long enough to show text wrapping around the floated quote, the way it does in long-form posts on the live site.

## Blockquote, variant="alt"

Replaces `<BlockquoteAlt>` (23 uses).

{{< blockquote variant="alt" quote="The Layer5 team has been amazing." person="Yogi Porla" title="Engineering Manager, HPE" />}}

## Blockquote, variant="inline"

Replaces `<InlineQuotes>`. With image, person and title:

{{< blockquote variant="inline" quote="Our project wouldn’t have been successful without Meshery." person="Yogi Porla" title="Engineering Manager, HPE" image="meshery/icon-only/meshery-logo.webp" />}}

Person and title only:

{{< blockquote variant="inline" quote="We didn't wait on a vendor roadmap. We built it upstream." person="Pontus Ringblom" title="User Champion, Infor — Meshery Extensions Maintainer" />}}

Quote only:

{{< blockquote variant="inline" quote="Collaboration is the heart of cloud native." />}}

## Callout

Replaces `<Callout>` (14 uses). One per `type`, with and without `title`:

{{< callout type="note" >}}A non-interactive, non-login shell sources only `~/.zshenv`.{{< /callout >}}

{{< callout type="note" title="Quick diagnosis" >}}Run `zsh -c 'which gh'`. If this fails but `which gh` works, your PATH is only set in `~/.zshrc`.{{< /callout >}}

{{< callout type="tip" title="No cluster required" >}}
The [Meshery Playground](https://play.meshery.io/) runs entirely in your browser.

- Import a cluster
- Drag components onto a design
{{< /callout >}}

{{< callout type="warning" >}}Back up your kubeconfig before switching contexts.{{< /callout >}}

{{< callout type="caution" title="Breaking change" >}}The `v1alpha1` API is removed in this release.{{< /callout >}}

{{< callout type="important" >}}Rotate credentials that were committed by mistake.{{< /callout >}}

## Button

Replaces the non-Sistent `<Button>` (22 files). Variants: default, `primary` (`$primary`), `secondary` (`$secondary`), `outlined` (`$outlined`).

{{< button url="/community/" text="Default" >}}
{{< button url="/cloud-native-management/meshery/" text="Primary" variant="primary" >}}
{{< button url="https://meshery.io" text="Learn More About Meshery" secondary="true" external="true" >}}
{{< button url="/projects/" text="Outlined" variant="outlined" >}}

Internal links open in the same tab; `https://` links (or `external="true"`) open in a new tab.

## CTA full width

Replaces `<CTA_FullWidth>` (10 uses). Default image and texts:

{{< cta-fullwidth >}}

With every live prop:

{{< cta-fullwidth image="meshery/icon-only/meshery-logo.webp" heading="Where DevOps Collaborates" alt="Meshery is a self-service engineering platform." content="As a self-service engineering platform, Meshery enables collaborative design and operation of cloud and cloud native infrastructure." button_text="See Meshery" url="/cloud-native-management/meshery" external_link="false" >}}

With a secondary button:

{{< cta-fullwidth heading="Get Started with Meshery" content="Meshery is the open source, cloud native manager." button_text="Get Meshery" url="/cloud-native-management/meshery" secondary_button_text="Read the docs" secondary_button_url="https://docs.meshery.io" >}}

Category preset:

{{< cta-fullwidth category="Community" >}}

## Playground CTA

Replaces `<PlaygroundCTA>`.

{{< playground-cta >}}

## Docker Extension CTA

Replaces `<DockerExtensionCTA>`.

{{< docker-extension-cta >}}

## Meet the Maintainer

Replaces the `<MeetTheMaintainer>` wrapper.

{{< meet-the-maintainer >}}
<div class="interviewer">

<span>Ruth:</span> How did you come across the Layer5 community?

</div>

<div class="interviewee">

<span>Jash:</span> I jumped onto my first community call, and I never looked back.

</div>
{{< /meet-the-maintainer >}}

## Code block

Replaces `<CodeBlock>` / `<Code>` (251 uses). Fenced code keeps syntax highlighting (Night Owl, as on the live site). Hover to show **Copy**; it strips a leading `$ ` from each line.

```bash
$ mesheryctl system start
$ mesheryctl system check
```

```yaml
apiVersion: v1
kind: Service
metadata:
  name: meshery # comment
spec:
  ports:
    - port: 9081
```

```go
func main() {
	fmt.Println("hello, Meshery", 42, true)
}
```

Plain fenced block without a language:

```
make site
```
