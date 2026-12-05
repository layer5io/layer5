---
title: Stepper Code
component: stepper
description: Code examples for implementing the Stepper component.
slug: code
url: /projects/sistent/components/stepper/code/
componentName: stepper
pageType: code
type: sistent
sistent:
  group: components
  component: stepper
  heading: "Stepper"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/stepper/
  demos: stepper
  baseline: true
---

The Stepper component uses the `useStepper` hook for state management and the `CustomizedStepper` component for rendering.

<a id="stepper-with-navigation">
  <h2>Stepper with Navigation</h2>
</a>

<p>
  Code examples for implementing the Stepper component.
</p>

Enhanced stepper with navigation controls for user interaction.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-stepper-navigation"><label for="toggle-stepper-navigation">Show Code</label>

```jsx
import { CustomizedStepper, useStepper, Button, Box } from '@sistent/sistent';

const { 
  activeStep, 
  handleNext, 
  goBack, 
  stepLabels, 
  icons, 
  activeStepComponent: ActiveStepComponent 
} = useStepper({ steps: [
  { label: 'User Info', component: StepOne, icon: PersonIcon },
  { label: 'Settings', component: StepTwo, icon: SettingsIcon },
  { label: 'Complete', component: StepThree, icon: CheckCircleIcon }
] });

return (
  <div>
    <CustomizedStepper stepLabels={stepLabels} activeStep={activeStep} icons={icons}>
      <ActiveStepComponent />
    </CustomizedStepper>
    
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
      <Button onClick={goBack} disabled={activeStep === 0}>Back</Button>
      <Button onClick={handleNext}>Next</Button>
    </Box>
  </div>
);
```

</div>
</div>
