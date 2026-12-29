# Token-Efficient Development

## Context Management
- Read only files relevant to the current task.
- Use targeted searches instead of scanning the entire project.
- Avoid reading node_modules, dist, and generated files.
- Avoid repeatedly reading unchanged files.
- Load specialized skills only when necessary.

## Implementation
- Make minimal, targeted changes.
- Edit existing code instead of rewriting entire files.
- Reuse existing components and utilities.
- Do not refactor unrelated code.
- Preserve existing functionality.
- Avoid unnecessary dependencies.

## Communication
- Keep explanations concise.
- Do not repeat the user's requirements.
- Do not output entire files after editing them.
- Report modified files and important changes only.
- Ask questions only when necessary.

## Verification
- Run relevant checks after implementation.
- Avoid redundant testing and tool calls.
- Do not sacrifice correctness or security to save tokens.

## UI Skills
- Use UI/UX Pro Max for major design decisions.
- Do not load it for simple CSS fixes.
- Reuse the existing design system.
