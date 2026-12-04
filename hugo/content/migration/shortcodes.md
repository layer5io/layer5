---
title: Shortcode gallery
description: Every content shortcode that replaces a React component in the Gatsby MDX, with the params the converter emits.
---
Each section names the React component it replaces. Compare against the live page listed under it, in light and dark mode, on desktop and mobile.

## Blockquote

Replaces `<Blockquote>`. Params: `quote`, `person`, `title`, `style` (inline CSS). Live example: any "Meet the Maintainer" blog post.

{{< blockquote quote="Meshery gave our platform teams a shared surface for infrastructure." person="Pontus Ringblom" title="User Champion, Infor" >}}

Quote only:

{{< blockquote quote="Open source is a team sport." >}}

## Blockquote alt

Replaces `<BlockquoteAlt>`. Same params as `blockquote`.

{{< blockquote-alt quote="The Layer5 team has been amazing." person="Yogi Porla" title="Engineering Manager, HPE" >}}

## Inline quotes

Replaces `<InlineQuotes>`. Params: `quote`, `person`, `title`, `image` (a page resource, or a site path). With image, person and title:

{{< inline-quotes quote="Our project wouldn’t have been successful without Meshery." person="Yogi Porla" title="Engineering Manager, HPE" image="/images/chrome/meshery-icon.svg" >}}

Quote only:

{{< inline-quotes quote="Collaboration is the heart of cloud native." >}}

## Callout

Replaces `<Callout>`. `type` is `note` (default) or `tip`; `title` is optional; the body is Markdown.

{{< callout type="note" >}}A non-interactive, non-login shell sources only `~/.zshenv`.{{< /callout >}}

{{< callout type="note" title="Quick diagnosis" >}}Run `zsh -c 'which gh'`. If this fails but `which gh` works, your PATH is only set in `~/.zshrc`.{{< /callout >}}

{{< callout type="tip" title="No cluster required" >}}
The [Meshery Playground](https://play.meshery.io/) runs entirely in your browser.

- Import a cluster
- Drag components onto a design
{{< /callout >}}

## Button

Replaces the non-Sistent `<Button>`. `style` is one of `primary` (default), `secondary`, `default`, `ghost`, `outline`, `invert`; the converter maps `$primary` / `$secondary` to it.

{{< button url="/community/" text="Primary" >}}
{{< button url="https://meshery.io" text="Learn More About Meshery" style="secondary" >}}
{{< button url="/projects/" text="Default" style="default" >}}
{{< button url="/projects/" text="Outline" style="outline" >}}

Internal links open in the same tab; `https://` links open in a new tab.

## CTA full width

Replaces `<CTA_FullWidth>`. Default image and texts:

{{< cta-fullwidth >}}

With every live prop:

{{< cta-fullwidth image="callout/callout.webp" heading="Where DevOps Collaborates" alt="Meshery is a self-service engineering platform." content="As a self-service engineering platform, Meshery enables collaborative design and operation of cloud and cloud native infrastructure." button_text="See Meshery" url="/cloud-native-management/meshery" external_link="false" >}}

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
