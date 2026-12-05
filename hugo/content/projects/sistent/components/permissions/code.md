---
title: Permissions Code
component: permissions
description: Implementation examples, props specifications, hooks, and integration code for PermissionShield, PermissionProvider, PermissionSessionContext, and useAccessibleOrgs.
slug: code
url: /projects/sistent/components/permissions/code/
componentName: permissions
pageType: code
type: sistent
sistent:
  group: components
  component: permissions
  heading: "Permissions"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/permissions/
  demos: permissions
  baseline: true
---

The **Permissions** module in Sistent provides declarative authorization abstractions that integrate directly with `@meshery/schemas/permissions` and host ability evaluators.

<a id="PermissionProvider-Setup">
  <h2>1. Mounting PermissionProvider</h2>
</a>

Mount `PermissionProvider` at the root of your application. Supply the authorization check function (`userHasPermission`) and the user's active session metadata (`userContext`).

<div class="showcase">
{{< sistent-demo name="InlineCode1" />}}
<div class="show-code"><input type="checkbox" id="toggle-permission-provider-setup"><label for="toggle-permission-provider-setup">Show Code</label>

```jsx
import { PermissionProvider } from "@sistent/sistent";
import { canKey } from "@/utils/can";

export const App = ({ children, activeUser, currentOrg }) => {
  const userContext = {
    userName: activeUser.firstName + " " + activeUser.lastName,
    orgName: currentOrg?.name,
    roleNames: activeUser.assignedRoles // Assigned roles, not catalog
  };

  return (
    <PermissionProvider userHasPermission={canKey} userContext={userContext}>
      {children}
    </PermissionProvider>
  );
};
```

</div>
</div>

<a id="Native-Button-Gating">
  <h2>2. Native Gating: Button & IconButton</h2>
</a>

Pass `permissionKey` and `permissionAction` directly to `Button` or `IconButton`. When unauthorized, `permissionAction="showShield"` automatically wraps the button in `PermissionShield`, while `permissionAction="hide"` renders `null`.

<div class="showcase">
{{< sistent-demo name="InlineCode2" />}}
<div class="show-code"><input type="checkbox" id="toggle-native-button-gating"><label for="toggle-native-button-gating">Show Code</label>

```jsx
import { Button, IconButton } from "@sistent/sistent";
import DeleteIcon from "@mui/icons-material/Delete";
import { Keys } from "@meshery/schemas/permissions";

export const ActionToolbar = () => (
  <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
    {/* Button with showShield (inline shield on deny) */}
    <Button
      variant="contained"
      color="primary"
      permissionKey={Keys.WorkspaceManagementCreateWorkspace}
      permissionAction="showShield"
    >
      Create Workspace
    </Button>

    {/* IconButton with showShield (badge shield on deny) */}
    <IconButton
      color="error"
      aria-label="Delete Workspace"
      permissionKey={Keys.WorkspaceManagementDeleteWorkspace}
      permissionAction="showShield"
    >
      <DeleteIcon />
    </IconButton>

    {/* Button with hide (renders null on deny) */}
    <Button
      variant="outlined"
      permissionKey={Keys.IdentityAccessManagementEditOrganization}
      permissionAction="hide"
    >
      Org Settings
    </Button>
  </div>
);
```

</div>
</div>

<a id="Native-Menu-List-Gating">
  <h2>3. Native Gating: MenuItem, ListItem, and ListItemButton</h2>
</a>

`MenuItem`, `ListItem`, and `ListItemButton` natively evaluate permissions and attach inline shield tooltips or hide themselves cleanly when unauthorized.

<div class="showcase">
{{< sistent-demo name="InlineCode3" />}}
<div class="show-code"><input type="checkbox" id="toggle-native-menu-list-gating"><label for="toggle-native-menu-list-gating">Show Code</label>

```jsx
import { MenuItem, ListItem, ListItemButton, ListItemText, Menu } from "@sistent/sistent";
import { Keys } from "@meshery/schemas/permissions";

export const UserActionsMenu = ({ anchorEl, open, onClose }) => (
  <Menu anchorEl={anchorEl} open={open} onClose={onClose}>
    {/* Allowed item */}
    <MenuItem onClick={() => handleViewProfile()}>
      View Public Profile
    </MenuItem>

    {/* MenuItem automatically shows shield tooltip if unauthorized */}
    <MenuItem
      permissionKey={Keys.IdentityAccessManagementAssignUserRoles}
      permissionAction="showShield"
      onClick={() => handleAssignRoles()}
    >
      Assign Roles
    </MenuItem>

    {/* MenuItem hidden completely if unauthorized */}
    <MenuItem
      permissionKey={Keys.IdentityAccessManagementDeleteUser}
      permissionAction="hide"
      onClick={() => handleDeleteUser()}
    >
      Delete User
    </MenuItem>
  </Menu>
);
```

</div>
</div>

<a id="Custom-Element-Shield">
  <h2>4. Wrapping Custom Elements with PermissionShield</h2>
</a>

For custom cards, containers, or non-base components, wrap the element with `<PermissionShield>`.

<div class="showcase">
{{< sistent-demo name="InlineCode4" />}}
<div class="show-code"><input type="checkbox" id="toggle-custom-element-shield"><label for="toggle-custom-element-shield">Show Code</label>

```jsx
import { PermissionShield } from "@sistent/sistent";
import { Keys } from "@meshery/schemas/permissions";

export const CustomExportCard = () => (
  <PermissionShield permissionKey={Keys.CatalogManagementPublishDesign} variant="inline">
    <div className="custom-export-card">
      <h4>Publish Design to Catalog</h4>
      <p>Share this pattern with the community catalog.</p>
    </div>
  </PermissionShield>
);
```

</div>
</div>

<a id="Composite-Keys">
  <h2>5. Composite Keys (anyOf / allOf)</h2>
</a>

Affordances requiring either multiple alternative keys or all of several keys can pass a `PermissionKeySet`.

<div class="showcase">
{{< sistent-demo name="InlineCode5" />}}
<div class="show-code"><input type="checkbox" id="toggle-composite-keys-example"><label for="toggle-composite-keys-example">Show Code</label>

```jsx
import { Button } from "@sistent/sistent";
import { Keys } from "@meshery/schemas/permissions";

// Permitted if user holds AT LEAST ONE key
const viewOrgsGate = {
  anyOf: [
    Keys.IdentityAccessManagementViewAllOrganizations,
    Keys.IdentityAccessManagementViewOrg
  ]
};

// Permitted if user holds ALL keys
const adminGate = {
  allOf: [
    Keys.IdentityAccessManagementEditOrganization,
    Keys.IdentityAccessManagementAssignUserRoles
  ]
};

export const OrgManagementAction = () => (
  <Button
    variant="outlined"
    permissionKey={viewOrgsGate}
    permissionAction="showShield"
  >
    Manage Organizations
  </Button>
);
```

</div>
</div>

<a id="PermissionSessionContext">
  <h2>6. PermissionSessionContext (403 Pages)</h2>
</a>

Render `PermissionSessionContext` with `variant="card"` inside access-denied boundaries. It self-resolves the unmet keys and renders full user context.

<div class="showcase">
{{< sistent-demo name="InlineCode6" />}}
<div class="show-code"><input type="checkbox" id="toggle-session-context-card"><label for="toggle-session-context-card">Show Code</label>

```jsx
import { PermissionSessionContext, Box, Typography } from "@sistent/sistent";
import { Keys } from "@meshery/schemas/permissions";

export const AccessDeniedPage = () => (
  <Box sx={{ p: 4, maxWidth: 600, mx: "auto" }}>
    <Typography variant="h4" gutterBottom>
      403 - Access Denied
    </Typography>
    <PermissionSessionContext
      variant="card"
      permissionKey={Keys.AccountManagementViewSubcription}
    />
  </Box>
);
```

</div>
</div>

<a id="useAccessibleOrgs">
  <h2>7. Multi-Tenant Hook: useAccessibleOrgs</h2>
</a>

Use `useAccessibleOrgs` to query the user's alternative organizations in parallel and populate an organization switcher on 403 error pages.

<div class="showcase">
{{< sistent-demo name="InlineCode7" />}}
<div class="show-code"><input type="checkbox" id="toggle-use-accessible-orgs-hook"><label for="toggle-use-accessible-orgs-hook">Show Code</label>

```jsx
import { useAccessibleOrgs } from "@sistent/sistent";
import { useGetActiveOrgs, useLazyGetUserKeysQuery } from "@/api/identity";
import { useSelector } from "react-redux";

export const OrgSwitcher = ({ permissionKey }) => {
  const { data: allOrgs, isSuccess: orgsLoaded } = useGetActiveOrgs();
  const currentOrg = useSelector((state) => state.organization.currentOrg);
  const [triggerGetKeys] = useLazyGetUserKeysQuery();

  const { accessibleOrgs, isLoading, hasNoAccessibleOrgs } = useAccessibleOrgs({
    allOrgs: allOrgs ?? [],
    currentOrgId: currentOrg?.id,
    orgsLoaded,
    permissionKey,
    triggerGetKeys
  });

  if (isLoading) return <div>Checking accessible organizations...</div>;
  if (hasNoAccessibleOrgs) return <div>No other organization grants this permission.</div>;

  return (
    <select onChange={(e) => switchOrg(e.target.value)}>
      {accessibleOrgs.map((org) => (
        <option key={org.id} value={org.id}>{org.name}</option>
      ))}
    </select>
  );
};
```

</div>
</div>

<a id="Props">
  <h2>Component API & Props</h2>
</a>

<h3>Base Component Permission Props</h3>

<p>
  Components including <code>Button</code>, <code>IconButton</code>, <code>MenuItem</code>, <code>ListItem</code>, and <code>ListItemButton</code> accept the following props:
</p>

<div class="table-container">
<table class="props-table">
<thead>
<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
</thead>
<tbody>
<tr>
<td><code>permissionKey</code></td>
<td><code>PermissionKeySpec</code></td>
<td><code>undefined</code></td>
<td>Permission key or key set. When omitted, the component renders normally without gating.</td>
</tr>
<tr>
<td><code>permissionAction</code></td>
<td><code>'showShield' | 'hide'</code></td>
<td><code>'showShield'</code></td>
<td>When unauthorized,<code>'showShield'</code>attaches<code>PermissionShield</code>and<code>'hide'</code>renders<code>null</code>.</td>
</tr>
</tbody>
</table>
</div>

<h3>PermissionShieldProps</h3>

<div class="table-container">
<table class="props-table">
<thead>
<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
</thead>
<tbody>
<tr>
<td><code>permissionKey</code></td>
<td><code>PermissionKeySpec</code></td>
<td><em>required</em></td>
<td>Single<code>Key</code>or composite<code>anyOf</code>/<code>allOf</code>key set.</td>
</tr>
<tr>
<td><code>children</code></td>
<td><code>React.ReactNode</code></td>
<td><em>required</em></td>
<td>The affordance or child component to guard.</td>
</tr>
<tr>
<td><code>variant</code></td>
<td><code>'inline' | 'badge'</code></td>
<td><code>'inline'</code></td>
<td>Visual placement of the shield trigger icon overlay.</td>
</tr>
</tbody>
</table>
</div>

<h3>PermissionSessionContextProps</h3>

<div class="table-container">
<table class="props-table">
<thead>
<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
</thead>
<tbody>
<tr>
<td><code>variant</code></td>
<td><code>'tooltip' | 'card'</code></td>
<td><code>'tooltip'</code></td>
<td>Visual theme and sizing variant (compact tooltip vs. full-page 403 card).</td>
</tr>
<tr>
<td><code>permissionKey</code></td>
<td><code>PermissionKeySpec</code></td>
<td><code>undefined</code></td>
<td>Self-resolving key or key set. Resolves missing keys from nearest<code>PermissionProvider</code>.</td>
</tr>
<tr>
<td><code>displayedKeys</code></td>
<td><code>Key[]</code></td>
<td><code>undefined</code></td>
<td>Pre-resolved array of permission keys to display.</td>
</tr>
<tr>
<td><code>subtitle</code></td>
<td><code>string</code></td>
<td><code>undefined</code></td>
<td>Custom requirement subtitle (e.g. "Needs any of: ...").</td>
</tr>
<tr>
<td><code>categories</code></td>
<td><code>string[]</code></td>
<td><code>undefined</code></td>
<td>Category chip labels.</td>
</tr>
<tr>
<td><code>subcategories</code></td>
<td><code>string[]</code></td>
<td><code>undefined</code></td>
<td>Subcategory chip labels.</td>
</tr>
</tbody>
</table>
</div>

<h3>PermissionProviderProps</h3>

<div class="table-container">
<table class="props-table">
<thead>
<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
</thead>
<tbody>
<tr>
<td><code>userHasPermission</code></td>
<td><code>(key: Key) => boolean</code></td>
<td><em>required</em></td>
<td>Authorization evaluator function provided by the host application (e.g., CASL<code>canKey</code>).</td>
</tr>
<tr>
<td><code>userContext</code></td>
<td><code>PermissionUserContext</code></td>
<td><code>undefined</code></td>
<td>Active session metadata containing<code>userName</code>,<code>orgName</code>, and<code>roleNames</code>.</td>
</tr>
<tr>
<td><code>children</code></td>
<td><code>React.ReactNode</code></td>
<td><em>required</em></td>
<td>Root application sub-tree.</td>
</tr>
</tbody>
</table>
</div>
