// Posts the comment configured in .github/label-commenter-config.yml when a
// label is applied. The workflow passes in the config already parsed to JSON.

/**
 * Find the config entry for the label and event kind.
 * @returns {{ body: string, action?: string } | undefined}
 */
function findLabeledConfig(config, labelName, kind) {
  const entry = (config.labels || []).find((l) => l.name === labelName);
  return entry?.labeled?.[kind];
}

function buildBody(config, body) {
  const header = config.comment?.header ? `${config.comment.header}\n\n` : "";
  const footer = config.comment?.footer ? `\n\n${config.comment.footer}` : "";
  return `${header}${String(body).trim()}${footer}`;
}

async function run({ github, context, core, config }) {
  const labelName = context.payload.label?.name;
  if (!labelName) {
    core.info("No label in event payload; nothing to do.");
    return;
  }

  // `issues` events carry payload.issue; `pull_request_target` carries payload.pull_request.
  const isPr = Boolean(context.payload.pull_request);
  const kind = isPr ? "pr" : "issue";
  const item = isPr ? context.payload.pull_request : context.payload.issue;

  const labeled = findLabeledConfig(config, labelName, kind);
  if (!labeled || !labeled.body) {
    core.info(`No ${kind} comment configured for label "${labelName}".`);
    return;
  }

  const { owner, repo } = context.repo;
  const issue_number = item.number;

  await github.rest.issues.createComment({
    owner,
    repo,
    issue_number,
    body: buildBody(config, labeled.body),
  });
  core.info(`Commented on ${kind} #${issue_number} for label "${labelName}".`);

  if (labeled.action === "open" && item.state === "closed") {
    await github.rest.issues.update({ owner, repo, issue_number, state: "open" });
    core.info(`Reopened ${kind} #${issue_number}.`);
  }
}

module.exports = run;
module.exports.findLabeledConfig = findLabeledConfig;
module.exports.buildBody = buildBody;
