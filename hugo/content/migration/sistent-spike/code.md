---
title: Modal Code
description: Here are code examples for different variations and use cases of the Modal component. Each example shows the implementation with a live preview and copyable code.
url: /migration/sistent-spike/code/
sistent_entry: modal
weight: 3
---
<!-- P1-11 spike: port of src/collections/sistent/components/modal/code.mdx (live: /projects/sistent/components/modal/code/). -->

[Overview](/migration/sistent-spike/) · [Guidance](/migration/sistent-spike/guidance/) · **Code**

## Basic Modal {#basic-modal}

A simple modal with basic content and standard dismiss functionality.

{{< sistent-demo name="BasicModalCode" />}}

```jsx
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalButtonSecondary
} from "@sistent/sistent";

function BasicModal() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="contained"
        onClick={() => setOpen(true)}
      >
        Open Modal
      </Button>
      <Modal
        open={open}
        closeModal={() => setOpen(false)}
        title="Basic Modal"
      >
        <ModalBody>
          <Typography>
            This is a basic modal with simple content.
          </Typography>
        </ModalBody>
        <ModalFooter variant="filled">
          <ModalButtonSecondary
            onClick={() => setOpen(false)}
          >
            Close
          </ModalButtonSecondary>
        </ModalFooter>
      </Modal>
    </>
  );
}
```

## Confirmation Modal {#confirmation-modal}

Confirmation modals for destructive or important actions requiring user consent.

{{< sistent-demo name="ConfirmationModalCode" />}}

```jsx
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalButtonSecondary,
  ModalButtonDanger,
  Box,
  Typography
} from "@sistent/sistent";
import WarningIcon from "@mui/icons-material/Warning";

function ConfirmationModal() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="contained"
        color="error"
        onClick={() => setOpen(true)}
      >
        Delete Item
      </Button>
      <Modal
        open={open}
        closeModal={() => setOpen(false)}
        title="Confirm Deletion"
      >
        <ModalBody>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <WarningIcon color="warning" />
            <Typography>
              This action is irreversible! Are you sure?
            </Typography>
          </Box>
        </ModalBody>
        <ModalFooter variant="filled">
          <ModalButtonSecondary
            onClick={() => setOpen(false)}
          >
            Cancel
          </ModalButtonSecondary>
          <ModalButtonDanger
            onClick={() => setOpen(false)}
          >
            Delete
          </ModalButtonDanger>
        </ModalFooter>
      </Modal>
    </>
  );
}
```

## Action Modal {#action-modal}

Action modals for task completion with forms and interactive elements.

{{< sistent-demo name="ActionModalCode" />}}

```jsx
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalButtonSecondary,
  ModalButtonPrimary,
  TextField,
  Box,
  Typography
} from "@sistent/sistent";
import PersonAddIcon from "@mui/icons-material/PersonAdd";

function ActionModal() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="contained"
        onClick={() => setOpen(true)}
      >
        Add New User
      </Button>
      <Modal
        open={open}
        closeModal={() => setOpen(false)}
        title="Add New User"
      >
        <ModalBody>
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            mb: 3
          }}>
            <PersonAddIcon color="primary" />
            <Typography>Create a new user account:</Typography>
          </Box>
          <TextField
            label="Full Name"
            fullWidth
            margin="normal"
          />
          <TextField
            label="Email"
            fullWidth
            margin="normal"
          />
          <TextField
            label="Role"
            fullWidth
            margin="normal"
          />
        </ModalBody>
        <ModalFooter variant="filled">
          <ModalButtonSecondary
            onClick={() => setOpen(false)}
          >
            Cancel
          </ModalButtonSecondary>
          <ModalButtonPrimary
            onClick={() => setOpen(false)}
          >
            Create User
          </ModalButtonPrimary>
        </ModalFooter>
      </Modal>
    </>
  );
}
```

## Informational Modal {#informational-modal}

Informational modals for displaying help content and contextual information.

{{< sistent-demo name="InformationalModalCode" />}}

```jsx
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalButtonSecondary,
  Box,
  Typography
} from "@sistent/sistent";
import InfoIcon from "@mui/icons-material/Info";

function InformationalModal() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="outlined"
        onClick={() => setOpen(true)}
      >
        View Information
      </Button>
      <Modal
        open={open}
        closeModal={() => setOpen(false)}
        title="System Information"
      >
        <ModalBody>
          <Box sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 2
          }}>
            <InfoIcon color="info" />
            <Box>
              <Typography variant="h6" gutterBottom>
                About This Feature
              </Typography>
              <Typography variant="body1" paragraph>
                This feature helps you manage workflow efficiently.
              </Typography>
              <Typography variant="body2">
                Last updated: January 2025 • Version 2.1.0
              </Typography>
            </Box>
          </Box>
        </ModalBody>
        <ModalFooter variant="filled">
          <ModalButtonSecondary
            onClick={() => setOpen(false)}
          >
            Got it
          </ModalButtonSecondary>
        </ModalFooter>
      </Modal>
    </>
  );
}
```

## Warning Modal {#warning-modal}

Warning modals to alert users about potential issues before proceeding.

{{< sistent-demo name="WarningModalCode" />}}

```jsx
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalButtonSecondary,
  ModalButtonPrimary,
  Box,
  Typography
} from "@sistent/sistent";
import WarningIcon from "@mui/icons-material/Warning";

function WarningModal() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="contained"
        sx={{ backgroundColor: "warning.main", color: "white" }}
        onClick={() => setOpen(true)}
      >
        Proceed with Caution
      </Button>
      <Modal
        open={open}
        closeModal={() => setOpen(false)}
        title="Warning"
      >
        <ModalBody>
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}>
            <WarningIcon sx={{
              color: "warning.main",
              fontSize: 32
            }} />
            <Box>
              <Typography variant="body1" paragraph>
                This action may affect system performance.
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Consider performing this during off-peak hours.
              </Typography>
            </Box>
          </Box>
        </ModalBody>
        <ModalFooter variant="filled">
          <ModalButtonSecondary
            onClick={() => setOpen(false)}
          >
            Cancel
          </ModalButtonSecondary>
          <ModalButtonPrimary
            onClick={() => setOpen(false)}
          >
            Continue Anyway
          </ModalButtonPrimary>
        </ModalFooter>
      </Modal>
    </>
  );
}
```

## Success Modal {#success-modal}

Success modals to provide positive feedback and confirm task completion.

{{< sistent-demo name="SuccessModalCode" />}}

```jsx
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalButtonPrimary,
  Box,
  Typography
} from "@sistent/sistent";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

function SuccessModal() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="contained"
        color="success"
        onClick={() => setOpen(true)}
      >
        Complete Action
      </Button>
      <Modal
        open={open}
        closeModal={() => setOpen(false)}
        title="Success!"
      >
        <ModalBody>
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}>
            <CheckCircleIcon color="success" sx={{ fontSize: 48 }} />
            <Box>
              <Typography variant="h6" gutterBottom>
                Operation Completed Successfully
              </Typography>
              <Typography variant="body1">
                Your changes have been saved and are now active.
              </Typography>
            </Box>
          </Box>
        </ModalBody>
        <ModalFooter variant="filled">
          <ModalButtonPrimary
            onClick={() => setOpen(false)}
          >
            Continue
          </ModalButtonPrimary>
        </ModalFooter>
      </Modal>
    </>
  );
}
```

## Error Modal {#error-modal}

Error modals to communicate failures and provide actionable solutions.

{{< sistent-demo name="ErrorModalCode" />}}

```jsx
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalButtonSecondary,
  ModalButtonPrimary,
  Box,
  Typography
} from "@sistent/sistent";
import ErrorIcon from "@mui/icons-material/Error";

function ErrorModal() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="contained"
        color="error"
        onClick={() => setOpen(true)}
      >
        Trigger Error
      </Button>
      <Modal
        open={open}
        closeModal={() => setOpen(false)}
        title="Upload Failed"
      >
        <ModalBody>
          <Box sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 2
          }}>
            <ErrorIcon color="error" sx={{ fontSize: 32 }} />
            <Box>
              <Typography variant="h6" gutterBottom>
                File Upload Failed
              </Typography>
              <Typography variant="body1" paragraph>
                The file could not be uploaded due to network issue.
              </Typography>
              <Typography variant="body2" color="textSecondary">
                <strong>What you can do:</strong>
                 Check connection and try again.
              </Typography>
            </Box>
          </Box>
        </ModalBody>
        <ModalFooter variant="filled">
          <ModalButtonSecondary
            onClick={() => setOpen(false)}
          >
            Cancel
          </ModalButtonSecondary>
          <ModalButtonPrimary
            onClick={() => setOpen(false)}
          >
            Try Again
          </ModalButtonPrimary>
        </ModalFooter>
      </Modal>
    </>
  );
}
```

## Nested Modal {#nested-modal}

Nested modals for multi-step workflows and complex interactions.

{{< sistent-demo name="NestedModalCode" />}}

```jsx
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalButtonSecondary,
  Typography
} from "@sistent/sistent";

function NestedModalExample() {
  const [parentOpen, setParentOpen] = useState(false);
  const [childOpen, setChildOpen] = useState(false);

  const handleParentClose = () => {
    setParentOpen(false);
    setChildOpen(false);
  };

  return (
    <>
      <Button
        variant="contained"
        onClick={() => setParentOpen(true)}
      >
        Open Parent Modal
      </Button>

      <Modal
        open={parentOpen}
        closeModal={handleParentClose}
        title="Parent Modal"
      >
        <ModalBody>
          <Typography paragraph>
            This is the parent modal. Click to open nested modal.
          </Typography>
          <Button
            variant="outlined"
            onClick={() => setChildOpen(true)}
          >
            Open Nested Modal
          </Button>
        </ModalBody>
        <ModalFooter variant="filled">
          <ModalButtonSecondary onClick={handleParentClose}>
            Close Parent
          </ModalButtonSecondary>
        </ModalFooter>
      </Modal>

      <Modal
        open={childOpen}
        closeModal={() => setChildOpen(false)}
        title="Nested Modal"
      >
        <ModalBody>
          <Typography>
            This nested modal appears on top of the parent.
          </Typography>
        </ModalBody>
        <ModalFooter variant="filled">
          <ModalButtonSecondary
            onClick={() => setChildOpen(false)}
          >
            Close Nested
          </ModalButtonSecondary>
        </ModalFooter>
      </Modal>
    </>
  );
}
```
