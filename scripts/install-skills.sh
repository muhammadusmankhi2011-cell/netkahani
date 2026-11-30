#!/usr/bin/env bash
# NetKahani: install every agent skill listed in SKILLS.md, for Claude Code and Codex.
# Run from the project root:   bash scripts/install-skills.sh
# Options:  --interactive  don't pass agent/yes flags, answer the installer's questions yourself
#           (--later and --with-taste are still accepted but do nothing: everything installs by default now)
# Keep this file in sync with the "Installed skills" table in SKILLS.md: one add line per row.
# Skills are third-party instructions. Review what each one adds (git diff) before committing.
set -u
INTERACTIVE=0
for a in "$@"; do case "$a" in
  --interactive) INTERACTIVE=1;;
esac; done

FLAGS="-a claude-code -a codex -y"
[ "$INTERACTIVE" = 1 ] && FLAGS=""
FAILED=()

add() {  # add <source> [--skill name]
  echo; echo ">>> npx skills add $*"
  if ! npx --yes skills add "$@" $FLAGS; then
    echo "!! failed with flags; retrying interactively"
    npx --yes skills add "$@" || FAILED+=("$*")
  fi
}

# Design (who does what: see CLAUDE.md section 3)
add https://github.com/anthropics/skills --skill frontend-design
add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"
add pbakaus/impeccable --skill impeccable

# UI review and testing
add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines
add https://github.com/raphaelsalaja/userinterface-wiki --skill userinterface-wiki
add https://github.com/anthropics/skills --skill webapp-testing

# React and component architecture
# (Next.js API guidance is not a skill any more: Vercel retired next-best-practices, and
#  Next.js ships version-matched docs in node_modules/next/dist/docs/ instead.)
add https://github.com/vercel-labs/agent-skills --skill vercel-react-best-practices
add https://github.com/vercel-labs/agent-skills --skill vercel-composition-patterns

# Milestone 4: accounts and My List
add supabase/agent-skills --skill supabase
add supabase/agent-skills --skill supabase-postgres-best-practices

# Milestone 5: polish and ship (one repo, six skills)
add addyosmani/web-quality-skills

echo; echo "=== Done. Installed skills: ==="
npx --yes skills list 2>/dev/null || ls .claude/skills .agents/skills 2>/dev/null
if [ ${#FAILED[@]} -gt 0 ]; then echo; echo "These failed, tell the agent:"; printf ' - %s\n' "${FAILED[@]}"; exit 1; fi
