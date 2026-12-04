---
title: Modal Guidance
description: This guide provides comprehensive information on when and how to use different types of modals effectively in your applications
url: /migration/sistent-spike/guidance/
sistent_entry: modal
weight: 2
---
<!-- P1-11 spike: port of src/collections/sistent/components/modal/guidance.mdx (live: /projects/sistent/components/modal/guidance/). -->

[Overview](/migration/sistent-spike/) · **Guidance** · [Code](/migration/sistent-spike/code/)

## Basic Modal {#basic-modal}

Use for simple information display or read-only content. Keep content concise and provide clear dismiss options.

{{< sistent-demo name="BasicModalGuidance" />}}

## Confirmation Modal {#confirmation-modal}

Essential for destructive actions. Always use warning icons, specific button labels, and clearly explain consequences.

{{< sistent-demo name="ConfirmationModalGuidance" />}}

## Action Modal {#action-modal}

Perfect for task completion with forms. Use contextual icons and provide clear primary/secondary actions.

{{< sistent-demo name="ActionModalGuidance" />}}

## Informational Modal {#informational-modal}

Use for help content and contextual information. Structure content clearly and keep it scannable.

{{< sistent-demo name="InformationalModalGuidance" />}}

## Warning Modal {#warning-modal}

Alert users to potential issues before proceeding. Use warning colors and provide helpful context.

{{< sistent-demo name="WarningModalGuidance" />}}

## Success Modal {#success-modal}

Celebrate user achievements and provide positive feedback. Include relevant metrics when helpful.

{{< sistent-demo name="SuccessModalGuidance" />}}

## Error Modal {#error-modal}

Communicate failures clearly with friendly language. Provide specific solutions and avoid technical jargon.

{{< sistent-demo name="ErrorModalGuidance" />}}

## Nested Modal {#nested-modal}

Use sparingly for multi-step workflows. Maintain clear navigation and ensure users understand the hierarchy.

{{< sistent-demo name="NestedModalGuidance" />}}

## When to Use Modals {#usage-guidelines}

- Requiring immediate user attention for critical information or decisions
- Collecting user input without navigating away from the current context
- Confirming destructive or irreversible actions before execution
- Displaying detailed information that doesn't warrant a separate page
- Presenting workflows that need to maintain the underlying page state
