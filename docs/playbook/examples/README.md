# Examples

## managed-settings.json

`managed-settings.json` is an example of managed settings for this repo.
It is modelled on the article's worked example, "Managed settings for a regulated enterprise".
It is tailored to this repo: one builder, no regulated data, and one live artifact.

It is an example. Nothing applies it.
Managed settings are set by an admin, outside the repo: a `managed-settings.json` file in a system folder, an MDM profile, or server-managed settings in the claude.ai admin console.
A file in the repo cannot be managed settings, because the builder could change it.
The settings that apply in this repo are in `.claude/settings.json`, and `npm run check:settings` checks them.

The spec gives managed settings for this repo the status "Not applicable" (`docs/specs/ai-native-sdlc.md`, S-05.5).
Keep this file as the starting point if the kit ever gets a second builder, an admin, or data that must be protected.

## What each line buys

- `permissions.deny`: the file tools cannot read `.env`, `.env.*`, `*.pem` or `*.key` files in any folder. A shell command is not bound by these rules; the sandbox's credential rules and the gate's ask before a shell read of a `.env` file cover part of that gap. The repo's own settings deny the same reads; in managed settings no project file can remove them.
- `permissions.disableBypassPermissionsMode`: no flag or settings file can start a session that skips the permission prompts. The hooks and the deny list then always apply.
- `sandbox.enabled`: each shell command runs in a sandbox at the level of the operating system. A deny rule on a tool does not stop a shell command; the sandbox does.
- `sandbox.failIfUnavailable`: Claude Code does not start when the sandbox cannot start. The sandbox is a gate, not a wish.
- `sandbox.allowUnsandboxedCommands`: a command that fails in the sandbox is not run again outside it.
- `sandbox.network.allowedDomains`: shell commands reach only the hosts this repo needs. `github.com` is for git fetch and push, `registry.npmjs.org` is for `npm ci`, and `claude.ai` is for the artifact. Add `api.github.com` if the builder uses the `gh` command.
- `sandbox.network.allowManagedDomainsOnly`: no project or user file can add a host to that list.
- `sandbox.credentials`: a sandboxed command cannot read `~/.ssh`, and does not see `ANTHROPIC_API_KEY`. The deny list covers the file tools; this covers the shell.
- `hooks`: the same hooks as `.claude/settings.json`: the output guard, the secret scan, the gate (edits to `tests/`, a release start, a push to `main`, a publish to the live artifact) and the lint of `apps/kit/src/`.
- `allowManagedHooksOnly`: only the hooks in managed settings run. A project file cannot turn a gate off. This is why the `hooks` block above must list every hook: with this key set, the hooks in `.claude/settings.json` do not run.
- `requiredMinimumVersion`: Claude Code does not start below the version the admin has tested. `X.Y.Z` is a placeholder; put a real version there before use.

The article's example also sets `allowManagedPermissionRulesOnly`, `allowManagedMcpServersOnly`, `disableSideloadFlags` and `strictKnownMarketplaces`.
This example leaves them out.
One builder sets the project's rules and connectors, so locking them to an admin would only add a step.
Add them when a second person works in the repo.

## Before use

Confirm each key against the settings reference before an admin deploys this file: https://code.claude.com/docs/en/settings.
The keys `permissions.deny`, `permissions.disableBypassPermissionsMode`, `sandbox.enabled`, `sandbox.failIfUnavailable`, `sandbox.allowUnsandboxedCommands`, `sandbox.network.allowedDomains`, `sandbox.network.allowManagedDomainsOnly` and `requiredMinimumVersion` match the docs' managed settings example (read 261025).
The docs list `allowManagedHooksOnly` and `sandbox.credentials` as keys, but the shape of `sandbox.credentials.files` and `sandbox.credentials.envVars` here comes from the article. Confirm both before use.
The hook commands run from the project folder. Check that they still find `tools/` when Claude Code starts in a subfolder or a worktree.
