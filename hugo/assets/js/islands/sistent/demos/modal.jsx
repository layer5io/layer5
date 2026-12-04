// Modal demos, copied verbatim from the `export const` blocks of
// src/collections/sistent/components/modal/{index,code,guidance}.mdx (P1-11 spike).
// Only the imports differ: ThemeWrapper / ActionBox / useStyledDarkMode come from the island runtime.
import React, { useState } from "react";
import { Box, Button, Modal, ModalBody, ModalButtonDanger, ModalButtonPrimary, ModalButtonSecondary, ModalFooter, TextField, Typography } from "@sistent/sistent";
import WarningIcon from "@mui/icons-material/Warning";
import InfoIcon from "@mui/icons-material/Info";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { ActionBox, ThemeWrapper, useStyledDarkMode } from "../runtime.jsx";

// --- index.mdx ---
export const BasicModalDemo = () => {
  const { isDark } = useStyledDarkMode();
  const [open, setOpen] = useState(false);
  return (
    <ThemeWrapper>
      <Button variant="contained" onClick={() => setOpen(true)}>
        Open Basic Modal
      </Button>
      <Modal open={open} closeModal={() => setOpen(false)} title="Basic Modal">
        <ModalBody>
          <Typography>
            This is a basic modal with simple content. It can contain text, images, or other basic elements to convey information to users.
          </Typography>
        </ModalBody>
        <ModalFooter variant="filled">
          <ActionBox>
            <ModalButtonSecondary onClick={() => setOpen(false)}>
              Close
            </ModalButtonSecondary>
          </ActionBox>
        </ModalFooter>
      </Modal>
    </ThemeWrapper>
  );
};


// --- code.mdx ---
export const BasicModalCode = () => {
  const [open, setOpen] = useState(false);
  return (
    <ThemeWrapper>
      <Button variant="contained" onClick={() => setOpen(true)}>Open Basic Modal</Button>
      <Modal open={open} closeModal={() => setOpen(false)} title="Basic Modal">
        <ModalBody><Typography>This is a basic modal with simple content for displaying information.</Typography></ModalBody>
        <ModalFooter variant="filled"><ActionBox><ModalButtonSecondary onClick={() => setOpen(false)}>Close</ModalButtonSecondary></ActionBox></ModalFooter>
      </Modal>
    </ThemeWrapper>
  );
};

export const ConfirmationModalCode = () => {
  const [open, setOpen] = useState(false);
  return (
    <ThemeWrapper>
      <Button variant="contained" color="error" onClick={() => setOpen(true)}>Delete Item</Button>
      <Modal open={open} closeModal={() => setOpen(false)} title="Confirm Deletion">
        <ModalBody>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <WarningIcon color="warning" />
            <Typography>This action is irreversible! Are you sure you want to delete this item?</Typography>
          </Box>
        </ModalBody>
        <ModalFooter variant="filled">
          <ActionBox>
            <ModalButtonSecondary onClick={() => setOpen(false)}>Cancel</ModalButtonSecondary>
            <ModalButtonDanger onClick={() => setOpen(false)}>Delete</ModalButtonDanger>
          </ActionBox>
        </ModalFooter>
      </Modal>
    </ThemeWrapper>
  );
};

export const ActionModalCode = () => {
  const [open, setOpen] = useState(false);
  const CustomInput = ({ inputLabel, placeholder }) => (
    <Box sx={{ mb: 2 }}>
      <Typography variant="subtitle1" gutterBottom>{inputLabel}</Typography>
      <TextField label={placeholder} variant="outlined" fullWidth />
    </Box>
  );
  return (
    <ThemeWrapper>
      <Button variant="contained" onClick={() => setOpen(true)}>Add New User</Button>
      <Modal open={open} closeModal={() => setOpen(false)} title="Add New User">
        <ModalBody>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
            <PersonAddIcon color="primary" />
            <Typography variant="body1">Create a new user account with the following details:</Typography>
          </Box>
          <CustomInput inputLabel="Full Name" placeholder="Enter user's full name" />
          <CustomInput inputLabel="Email Address" placeholder="Enter email address" />
          <CustomInput inputLabel="Role" placeholder="Select user role" />
        </ModalBody>
        <ModalFooter variant="filled">
          <ActionBox>
            <ModalButtonSecondary onClick={() => setOpen(false)}>Cancel</ModalButtonSecondary>
            <ModalButtonPrimary onClick={() => setOpen(false)}>Create User</ModalButtonPrimary>
          </ActionBox>
        </ModalFooter>
      </Modal>
    </ThemeWrapper>
  );
};

export const InformationalModalCode = () => {
  const [open, setOpen] = useState(false);
  return (
    <ThemeWrapper>
      <Button variant="contained" onClick={() => setOpen(true)}>View Information</Button>
      <Modal open={open} closeModal={() => setOpen(false)} title="System Information">
        <ModalBody>
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
            <InfoIcon color="info" />
            <Box>
              <Typography variant="h6" gutterBottom>About This Feature</Typography>
              <Typography variant="body1" paragraph>This feature helps you manage your workflow efficiently with automated tools.</Typography>
              <Typography variant="body2">Last updated: January 2025 • Version 2.1.0</Typography>
            </Box>
          </Box>
        </ModalBody>
        <ModalFooter variant="filled"><ActionBox><ModalButtonSecondary onClick={() => setOpen(false)}>Got it</ModalButtonSecondary></ActionBox></ModalFooter>
      </Modal>
    </ThemeWrapper>
  );
};

export const WarningModalCode = () => {
  const [open, setOpen] = useState(false);
  return (
    <ThemeWrapper>
      <Button variant="contained" sx={{ backgroundColor: "warning.main", color: "white" }} onClick={() => setOpen(true)}>Proceed with Caution</Button>
      <Modal open={open} closeModal={() => setOpen(false)} title="Warning">
        <ModalBody>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <WarningIcon sx={{ color: "warning.main", fontSize: 32 }} />
            <Box>
              <Typography variant="body1" paragraph>This action may affect system performance and could take several minutes.</Typography>
              <Typography variant="body2" color="textSecondary">Consider performing this during off-peak hours.</Typography>
            </Box>
          </Box>
        </ModalBody>
        <ModalFooter variant="filled">
          <ActionBox>
            <ModalButtonSecondary onClick={() => setOpen(false)}>Cancel</ModalButtonSecondary>
            <ModalButtonPrimary onClick={() => setOpen(false)}>Continue Anyway</ModalButtonPrimary>
          </ActionBox>
        </ModalFooter>
      </Modal>
    </ThemeWrapper>
  );
};

export const SuccessModalCode = () => {
  const [open, setOpen] = useState(false);
  return (
    <ThemeWrapper>
      <Button variant="contained" color="success" onClick={() => setOpen(true)}>Complete Action</Button>
      <Modal open={open} closeModal={() => setOpen(false)} title="Success!">
        <ModalBody>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, textAlign: "center" }}>
            <CheckCircleIcon color="success" sx={{ fontSize: 48 }} />
            <Box>
              <Typography variant="h6" gutterBottom>Operation Completed Successfully</Typography>
              <Typography variant="body1">Your changes have been saved and are now active.</Typography>
            </Box>
          </Box>
        </ModalBody>
        <ModalFooter variant="filled"><ActionBox><ModalButtonPrimary onClick={() => setOpen(false)}>Continue</ModalButtonPrimary></ActionBox></ModalFooter>
      </Modal>
    </ThemeWrapper>
  );
};

export const ErrorModalCode = () => {
  const [open, setOpen] = useState(false);
  return (
    <ThemeWrapper>
      <Button variant="contained" color="error" onClick={() => setOpen(true)}>Trigger Error</Button>
      <Modal open={open} closeModal={() => setOpen(false)} title="Upload Failed">
        <ModalBody>
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
            <ErrorIcon color="error" sx={{ fontSize: 32 }} />
            <Box>
              <Typography variant="h6" gutterBottom>File Upload Failed</Typography>
              <Typography variant="body1" paragraph>The file could not be uploaded due to a network connectivity issue.</Typography>
              <Typography variant="body2" color="textSecondary"><strong>What you can do:</strong> Check your internet connection and try again.</Typography>
            </Box>
          </Box>
        </ModalBody>
        <ModalFooter variant="filled">
          <ActionBox>
            <ModalButtonSecondary onClick={() => setOpen(false)}>Cancel</ModalButtonSecondary>
            <ModalButtonPrimary onClick={() => setOpen(false)}>Try Again</ModalButtonPrimary>
          </ActionBox>
        </ModalFooter>
      </Modal>
    </ThemeWrapper>
  );
};

export const NestedModalCode = () => {
  const [open, setOpen] = useState(false);
  const [nestedOpen, setNestedOpen] = useState(false);
  return (
    <ThemeWrapper>
      <Button variant="contained" onClick={() => setOpen(true)}>Open Parent Modal</Button>
      <Modal open={open} closeModal={() => setOpen(false)} title="Parent Modal">
        <ModalBody>
          <Typography paragraph>This is the parent modal. You can open a nested modal from here.</Typography>
          <Button variant="outlined" onClick={() => setNestedOpen(true)}>Open Nested Modal</Button>
        </ModalBody>
        <ModalFooter variant="filled"><ActionBox><ModalButtonSecondary onClick={() => setOpen(false)}>Close</ModalButtonSecondary></ActionBox></ModalFooter>
      </Modal>
      <Modal open={nestedOpen} closeModal={() => setNestedOpen(false)} title="Nested Modal">
        <ModalBody><Typography>This is a nested modal that appears on top of the parent modal.</Typography></ModalBody>
        <ModalFooter variant="filled"><ActionBox><ModalButtonSecondary onClick={() => setNestedOpen(false)}>Close Nested</ModalButtonSecondary></ActionBox></ModalFooter>
      </Modal>
    </ThemeWrapper>
  );
};


// --- guidance.mdx ---
export const BasicModalGuidance = () => {
  const [open, setOpen] = useState(false);
  return (
    <ThemeWrapper>
      <div className="showcase">
        <div className="items" style={{ display: "flex", justifyContent: "center", width: "100%" }}>
          <Button variant="contained" onClick={() => setOpen(true)}>Open Basic Modal</Button>
          <Modal open={open} closeModal={() => setOpen(false)} title="Basic Modal">
            <ModalBody><Typography>This is a basic modal with simple content for displaying information.</Typography></ModalBody>
            <ModalFooter variant="filled"><ActionBox><ModalButtonSecondary onClick={() => setOpen(false)}>Close</ModalButtonSecondary></ActionBox></ModalFooter>
          </Modal>
        </div>
      </div>
    </ThemeWrapper>
  );
};

export const ConfirmationModalGuidance = () => {
  const [open, setOpen] = useState(false);
  return (
    <ThemeWrapper>
      <div className="showcase">
        <div className="items" style={{ display: "flex", justifyContent: "center", width: "100%" }}>
          <Button variant="contained" color="error" onClick={() => setOpen(true)}>Delete Account</Button>
          <Modal open={open} closeModal={() => setOpen(false)} title="Confirm Account Deletion">
            <ModalBody>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <WarningIcon sx={{ color: "warning.main", fontSize: 32 }} />
                <Box>
                  <Typography variant="body1" paragraph>
                    <strong>This action cannot be undone.</strong> Deleting your account will permanently remove all your data.
                  </Typography>
                </Box>
              </Box>
            </ModalBody>
            <ModalFooter variant="filled">
              <ActionBox>
                <ModalButtonSecondary onClick={() => setOpen(false)}>Keep Account</ModalButtonSecondary>
                <ModalButtonDanger onClick={() => setOpen(false)}>Delete Account</ModalButtonDanger>
              </ActionBox>
            </ModalFooter>
          </Modal>
        </div>
      </div>
    </ThemeWrapper>
  );
};

export const ActionModalGuidance = () => {
  const [open, setOpen] = useState(false);
  const CustomInput = ({ inputLabel, placeholder }) => (
    <Box sx={{ mb: 2 }}>
      <Typography variant="subtitle1" gutterBottom>{inputLabel}</Typography>
      <TextField label={placeholder} variant="outlined" fullWidth />
    </Box>
  );
  return (
    <ThemeWrapper>
      <div className="showcase">
        <div className="items" style={{ display: "flex", justifyContent: "center", width: "100%" }}>
          <Button variant="contained" onClick={() => setOpen(true)}>Add New User</Button>
          <Modal open={open} closeModal={() => setOpen(false)} title="Add New User">
            <ModalBody>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
                <PersonAddIcon color="primary" />
                <Typography variant="body1">Create a new user account:</Typography>
              </Box>
              <CustomInput inputLabel="Full Name" placeholder="Enter user's full name" />
              <CustomInput inputLabel="Email Address" placeholder="Enter email address" />
              <CustomInput inputLabel="Role" placeholder="Select user role" />
            </ModalBody>
            <ModalFooter variant="filled">
              <ActionBox>
                <ModalButtonSecondary onClick={() => setOpen(false)}>Cancel</ModalButtonSecondary>
                <ModalButtonPrimary onClick={() => setOpen(false)}>Create User</ModalButtonPrimary>
              </ActionBox>
            </ModalFooter>
          </Modal>
        </div>
      </div>
    </ThemeWrapper>
  );
};

export const InformationalModalGuidance = () => {
  const [open, setOpen] = useState(false);
  return (
    <ThemeWrapper>
      <div className="showcase">
        <div className="items" style={{ display: "flex", justifyContent: "center", width: "100%" }}>
          <Button variant="contained" onClick={() => setOpen(true)}>View Information</Button>
          <Modal open={open} closeModal={() => setOpen(false)} title="System Information">
            <ModalBody>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                <InfoIcon color="info" />
                <Box>
                  <Typography variant="h6" gutterBottom>About This Feature</Typography>
                  <Typography variant="body1" paragraph>This feature helps you manage your workflow efficiently with automated tools.</Typography>
                  <Typography variant="body2">Last updated: January 2025 • Version 2.1.0</Typography>
                </Box>
              </Box>
            </ModalBody>
            <ModalFooter variant="filled"><ActionBox><ModalButtonSecondary onClick={() => setOpen(false)}>Got it</ModalButtonSecondary></ActionBox></ModalFooter>
          </Modal>
        </div>
      </div>
    </ThemeWrapper>
  );
};

export const WarningModalGuidance = () => {
  const [open, setOpen] = useState(false);
  return (
    <ThemeWrapper>
      <div className="showcase">
        <div className="items" style={{ display: "flex", justifyContent: "center", width: "100%" }}>
          <Button variant="contained" sx={{ backgroundColor: "warning.main", color: "white" }} onClick={() => setOpen(true)}>Proceed with Caution</Button>
          <Modal open={open} closeModal={() => setOpen(false)} title="Warning">
            <ModalBody>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <WarningIcon sx={{ color: "warning.main", fontSize: 32 }} />
                <Box>
                  <Typography variant="body1" paragraph>This action may affect system performance and could take several minutes.</Typography>
                  <Typography variant="body2" color="textSecondary">Consider performing this during off-peak hours.</Typography>
                </Box>
              </Box>
            </ModalBody>
            <ModalFooter variant="filled">
              <ActionBox>
                <ModalButtonSecondary onClick={() => setOpen(false)}>Cancel</ModalButtonSecondary>
                <ModalButtonPrimary onClick={() => setOpen(false)}>Continue Anyway</ModalButtonPrimary>
              </ActionBox>
            </ModalFooter>
          </Modal>
        </div>
      </div>
    </ThemeWrapper>
  );
};

export const SuccessModalGuidance = () => {
  const [open, setOpen] = useState(false);
  return (
    <ThemeWrapper>
      <div className="showcase">
        <div className="items" style={{ display: "flex", justifyContent: "center", width: "100%" }}>
          <Button variant="contained" color="success" onClick={() => setOpen(true)}>Complete Action</Button>
          <Modal open={open} closeModal={() => setOpen(false)} title="Success!">
            <ModalBody>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2, textAlign: "center" }}>
                <CheckCircleIcon color="success" sx={{ fontSize: 48 }} />
                <Box>
                  <Typography variant="h6" gutterBottom>Operation Completed Successfully</Typography>
                  <Typography variant="body1">Your changes have been saved and are now active.</Typography>
                </Box>
              </Box>
            </ModalBody>
            <ModalFooter variant="filled"><ActionBox><ModalButtonPrimary onClick={() => setOpen(false)}>Continue</ModalButtonPrimary></ActionBox></ModalFooter>
          </Modal>
        </div>
      </div>
    </ThemeWrapper>
  );
};

export const ErrorModalGuidance = () => {
  const [open, setOpen] = useState(false);
  return (
    <ThemeWrapper>
      <div className="showcase">
        <div className="items" style={{ display: "flex", justifyContent: "center", width: "100%" }}>
          <Button variant="contained" color="error" onClick={() => setOpen(true)}>Trigger Error</Button>
          <Modal open={open} closeModal={() => setOpen(false)} title="Upload Failed">
            <ModalBody>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                <ErrorIcon color="error" sx={{ fontSize: 32 }} />
                <Box>
                  <Typography variant="h6" gutterBottom>File Upload Failed</Typography>
                  <Typography variant="body1" paragraph>The file could not be uploaded due to a network connectivity issue.</Typography>
                  <Typography variant="body2" color="textSecondary"><strong>What you can do:</strong> Check your internet connection and try again.</Typography>
                </Box>
              </Box>
            </ModalBody>
            <ModalFooter variant="filled">
              <ActionBox>
                <ModalButtonSecondary onClick={() => setOpen(false)}>Cancel</ModalButtonSecondary>
                <ModalButtonPrimary onClick={() => setOpen(false)}>Try Again</ModalButtonPrimary>
              </ActionBox>
            </ModalFooter>
          </Modal>
        </div>
      </div>
    </ThemeWrapper>
  );
};

export const NestedModalGuidance = () => {
  const [open, setOpen] = useState(false);
  const [nestedOpen, setNestedOpen] = useState(false);
  return (
    <ThemeWrapper>
      <div className="showcase">
        <div className="items" style={{ display: "flex", justifyContent: "center", width: "100%" }}>
          <Button variant="contained" onClick={() => setOpen(true)}>Open Parent Modal</Button>
          <Modal open={open} closeModal={() => setOpen(false)} title="Parent Modal">
            <ModalBody>
              <Typography paragraph>This is the parent modal. You can open a nested modal from here.</Typography>
              <Button variant="outlined" onClick={() => setNestedOpen(true)}>Open Nested Modal</Button>
            </ModalBody>
            <ModalFooter variant="filled"><ActionBox><ModalButtonSecondary onClick={() => setOpen(false)}>Close</ModalButtonSecondary></ActionBox></ModalFooter>
          </Modal>
          <Modal open={nestedOpen} closeModal={() => setNestedOpen(false)} title="Nested Modal">
            <ModalBody><Typography>This is a nested modal that appears on top of the parent modal.</Typography></ModalBody>
            <ModalFooter variant="filled"><ActionBox><ModalButtonSecondary onClick={() => setNestedOpen(false)}>Close Nested</ModalButtonSecondary></ActionBox></ModalFooter>
          </Modal>
        </div>
      </div>
    </ThemeWrapper>
  );
};

