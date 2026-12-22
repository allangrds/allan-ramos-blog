---
name: web-design-guidelines
description: Review UI code for Web Interface Guidelines compliance. Use when asked to "review my UI", "check accessibility", "audit design", "review UX", or "check my site against best practices".
metadata:
  author: vercel
  version: "1.0.0"
  argument-hint: <file-or-pattern>
---

# Web Interface Guidelines

Review files for compliance with Web Interface Guidelines.

## How It Works

1. Read the guidelines in [guidelines.md](guidelines.md)
2. Read the specified files (or prompt user for files/pattern)
3. Check against all rules in the guidelines
4. Output findings in the terse `file:line` format

## Guidelines Source

The rules and the output format live in [guidelines.md](guidelines.md): a pinned, reviewed copy of `command.md` from vercel-labs/web-interface-guidelines at commit `434b7f91364665f2f733b310ec54809bf8f37937`.

Do not fetch the guidelines from the network during a review. To update them, a person downloads the new `command.md`, reviews it, and replaces `guidelines.md` with the new commit noted at the top.

## Usage

When a user provides a file or pattern argument:
1. Read [guidelines.md](guidelines.md)
2. Read the specified files
3. Apply all rules from the guidelines
4. Output findings using the format specified in the guidelines

If no files specified, ask the user which files to review.
